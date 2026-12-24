import argparse
import hashlib
import json
import pathlib
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXPECTED_FILES = {
    "index.html",
    "src/demo-data.js",
    "src/repository.js",
    "src/rules.js",
    "src/ui.js",
    "LICENSE",
    "README.md",
    "SURUM.json",
    "SHA256SUMS.txt",
}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def verify_archive(zip_path: pathlib.Path, cfg: dict):
    with zipfile.ZipFile(zip_path, "r") as zf:
        names = set(zf.namelist())
        if names != EXPECTED_FILES:
            missing = sorted(EXPECTED_FILES - names)
            extra = sorted(names - EXPECTED_FILES)
            return False, f"FILE_LIST_MISMATCH missing={missing} extra={extra}"
        for rel, expected_sha in cfg["sourceFiles"].items():
            if sha256_bytes(zf.read(rel)) != expected_sha:
                return False, f"SOURCE_HASH_MISMATCH: {rel}"
        sums = zf.read("SHA256SUMS.txt").decode("utf-8").strip().splitlines()
        for line in sums:
            digest, name = line.split("  ", 1)
            if sha256_bytes(zf.read(name)) != digest:
                return False, f"CHECKSUM_FAIL: {name}"
    return True, "OK"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--zip", default="ciktilar/karam-a.zip")
    parser.add_argument("--evidence", default="ciktilar/paket-sonuclari.json")
    args = parser.parse_args()

    src_zip = ROOT / args.zip
    cfg = json.loads((ROOT / "hafta08" / "config" / "surum-adayi.json").read_text(encoding="utf-8"))
    results = []

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = pathlib.Path(tmp)

        # 1. Valid archive
        ok, msg = verify_archive(src_zip, cfg)
        results.append({"id": "H8-P01-VALID", "expected": "ACCEPT", "actual": "ACCEPT" if ok else "REJECT", "detail": msg})

        # 2. Missing src/rules.js (H8-P04)
        missing_zip = tmp_dir / "missing-rules.zip"
        with zipfile.ZipFile(src_zip, "r") as zin, zipfile.ZipFile(missing_zip, "w") as zout:
            for item in zin.infolist():
                if item.filename != "src/rules.js":
                    zout.writestr(item, zin.read(item.filename))
        ok, msg = verify_archive(missing_zip, cfg)
        results.append({"id": "H8-P04-MISSING-RULES", "expected": "REJECT", "actual": "ACCEPT" if ok else "REJECT", "detail": msg})

        # 3. Tampered index.html with rewritten SHA256SUMS.txt (H8-P06)
        tampered_zip = tmp_dir / "tampered-index.zip"
        with zipfile.ZipFile(src_zip, "r") as zin, zipfile.ZipFile(tampered_zip, "w") as zout:
            entries = {item.filename: zin.read(item.filename) for item in zin.infolist()}
            entries["index.html"] += b"\n<!-- tampered -->\n"
            lines = [f"{sha256_bytes(entries[k])}  {k}" for k in sorted(entries) if k != "SHA256SUMS.txt"]
            entries["SHA256SUMS.txt"] = ("\n".join(lines) + "\n").encode("utf-8")
            for k, v in entries.items():
                zout.writestr(k, v)
        ok, msg = verify_archive(tampered_zip, cfg)
        results.append({"id": "H8-P06-TAMPERED-REHASHED", "expected": "REJECT", "actual": "ACCEPT" if ok else "REJECT", "detail": msg})

    passed = all(r["expected"] == r["actual"] for r in results)
    out = {"passed": passed, "checks": results}
    ev_path = ROOT / args.evidence
    ev_path.parent.mkdir(parents=True, exist_ok=True)
    ev_path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for r in results:
        print(f"{r['id']}: {r['actual']} ({r['detail']})")
    print(f"CHECK_CANDIDATE_OK={passed}")
    if not passed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
