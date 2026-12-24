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
NON_SUM_FILES = EXPECTED_FILES - {"SHA256SUMS.txt"}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def build_sums(entries: dict) -> bytes:
    lines = [
        f"{sha256_bytes(entries[k])}  {k}"
        for k in sorted(entries)
        if k != "SHA256SUMS.txt"
    ]
    return ("\n".join(lines) + "\n").encode("utf-8")


def write_zip_entries(path: pathlib.Path, entries: dict):
    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_STORED) as zout:
        for k in sorted(entries):
            zout.writestr(k, entries[k])


def read_zip_entries(path: pathlib.Path) -> dict:
    with zipfile.ZipFile(path, "r") as zin:
        return {item.filename: zin.read(item.filename) for item in zin.infolist()}


def verify_archive(zip_path: pathlib.Path, cfg: dict):
    with zipfile.ZipFile(zip_path, "r") as zf:
        raw_names = zf.namelist()
        names = set(raw_names)
        if len(raw_names) != len(names):
            return False, "DUPLICATE_ARCHIVE_ENTRIES"
        if names != EXPECTED_FILES:
            missing = sorted(EXPECTED_FILES - names)
            extra = sorted(names - EXPECTED_FILES)
            return False, f"FILE_LIST_MISMATCH missing={missing} extra={extra}"

        try:
            surum = json.loads(zf.read("SURUM.json").decode("utf-8"))
        except Exception as exc:
            return False, f"SURUM_JSON_INVALID: {exc}"
        for key in ("version", "sourceCommit", "sourceFiles", "packageReadmeSha256"):
            if surum.get(key) != cfg.get(key):
                return False, f"SURUM_METADATA_MISMATCH: {key}"

        for rel, expected_sha in cfg["sourceFiles"].items():
            if sha256_bytes(zf.read(rel)) != expected_sha:
                return False, f"SOURCE_HASH_MISMATCH: {rel}"

        if sha256_bytes(zf.read("README.md")) != cfg["packageReadmeSha256"]:
            return False, "README_HASH_MISMATCH"

        sums_text = zf.read("SHA256SUMS.txt").decode("utf-8").strip()
        seen = set()
        for line in sums_text.splitlines():
            if "  " not in line:
                return False, f"SUMS_FORMAT_INVALID: {line}"
            digest, name = line.split("  ", 1)
            if name in seen:
                return False, f"SUMS_DUPLICATE_ENTRY: {name}"
            seen.add(name)
            if name not in NON_SUM_FILES:
                return False, f"SUMS_UNEXPECTED_ENTRY: {name}"
            if sha256_bytes(zf.read(name)) != digest:
                return False, f"CHECKSUM_FAIL: {name}"
        if seen != NON_SUM_FILES:
            missing_sums = sorted(NON_SUM_FILES - seen)
            return False, f"SUMS_COVERAGE_MISMATCH missing={missing_sums}"

    return True, "OK"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--zip", default="ciktilar/karam-a.zip")
    parser.add_argument("--evidence", default="ciktilar/paket-sonuclari.json")
    args = parser.parse_args()

    src_zip = ROOT / args.zip
    cfg = json.loads((ROOT / "hafta08" / "config" / "surum-adayi.json").read_text(encoding="utf-8"))
    base = read_zip_entries(src_zip)
    results = []

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = pathlib.Path(tmp)

        cases = [("H8-P01-VALID", "ACCEPT", None)]

        p02 = dict(base)
        lines = p02["SHA256SUMS.txt"].decode("utf-8").splitlines()
        first = lines[0]
        lines[0] = ("0" if first[0] != "0" else "1") + first[1:]
        p02["SHA256SUMS.txt"] = ("\n".join(lines) + "\n").encode("utf-8")
        cases.append(("H8-P02-BAD-CHECKSUM", "REJECT", p02))

        p03 = dict(base)
        p03["extra-debug.txt"] = b"unexpected\n"
        cases.append(("H8-P03-EXTRA-FILE", "REJECT", p03))

        p04 = {k: v for k, v in base.items() if k != "src/rules.js"}
        cases.append(("H8-P04-MISSING-RULES", "REJECT", p04))

        p05 = dict(base)
        bad_surum = json.loads(p05["SURUM.json"].decode("utf-8"))
        bad_surum["sourceCommit"] = "0" * 40
        p05["SURUM.json"] = (json.dumps(bad_surum, indent=2) + "\n").encode("utf-8")
        p05["SHA256SUMS.txt"] = build_sums(p05)
        cases.append(("H8-P05-SURUM-TAMPER", "REJECT", p05))

        p06 = dict(base)
        p06["index.html"] += b"\n<!-- tampered -->\n"
        p06["SHA256SUMS.txt"] = build_sums(p06)
        cases.append(("H8-P06-TAMPERED-REHASHED", "REJECT", p06))

        p07 = dict(base)
        p07["README.md"] += b"\nTampered readme\n"
        p07["SHA256SUMS.txt"] = build_sums(p07)
        cases.append(("H8-P07-README-MISMATCH", "REJECT", p07))

        p08 = dict(base)
        lines8 = [l for l in p08["SHA256SUMS.txt"].decode("utf-8").splitlines() if not l.endswith("  LICENSE")]
        p08["SHA256SUMS.txt"] = ("\n".join(lines8) + "\n").encode("utf-8")
        cases.append(("H8-P08-SUMS-INCOMPLETE", "REJECT", p08))

        for cid, expected, entries in cases:
            if cid == "H8-P01-VALID":
                ok, msg = verify_archive(src_zip, cfg)
            else:
                zpath = tmp_dir / f"{cid}.zip"
                write_zip_entries(zpath, entries)
                ok, msg = verify_archive(zpath, cfg)
            results.append({
                "id": cid,
                "expected": expected,
                "actual": "ACCEPT" if ok else "REJECT",
                "detail": msg,
            })

    passed = all(r["expected"] == r["actual"] for r in results)
    out = {"passed": passed, "total": len(results), "checks": results}
    ev_path = ROOT / args.evidence
    ev_path.parent.mkdir(parents=True, exist_ok=True)
    ev_path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for r in results:
        print(f"{r['id']}: {r['actual']} ({r['detail']})")
    print(f"CHECK_CANDIDATE_OK={passed} ({len(results)}/8)")
    if not passed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
