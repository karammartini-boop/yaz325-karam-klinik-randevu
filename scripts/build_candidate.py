import argparse
import hashlib
import json
import pathlib
import subprocess
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP_FILES = [
    "index.html",
    "src/demo-data.js",
    "src/repository.js",
    "src/rules.js",
    "src/ui.js",
    "LICENSE",
]
README_SRC = "hafta08/config/PAKET_README.md"
CONFIG_PATH = ROOT / "hafta08" / "config" / "surum-adayi.json"
FIXED_DATE = (1980, 1, 1, 0, 0, 0)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def write_config():
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    source_files = {rel: sha256_bytes((ROOT / rel).read_bytes()) for rel in APP_FILES}
    readme_sha = sha256_bytes((ROOT / README_SRC).read_bytes())
    cfg = {
        "version": "0.3.0-rc.1",
        "purpose": "YAZ325 H8 surum adayi paketi",
        "releaseStatus": "release-candidate",
        "sourceCommit": commit,
        "sourceFiles": source_files,
        "packageReadmeSha256": readme_sha,
    }
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
    print(f"CONFIG_WRITTEN commit={commit}")


def build_zip(output_path: str):
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    entries = {}
    for rel, expected in cfg["sourceFiles"].items():
        raw = (ROOT / rel).read_bytes()
        if sha256_bytes(raw) != expected:
            sys.exit(f"HASH_MISMATCH: {rel}")
        entries[rel] = raw

    readme_raw = (ROOT / README_SRC).read_bytes()
    if sha256_bytes(readme_raw) != cfg["packageReadmeSha256"]:
        sys.exit("HASH_MISMATCH: PAKET_README.md")
    entries["README.md"] = readme_raw

    surum_raw = (json.dumps(cfg, indent=2) + "\n").encode("utf-8")
    entries["SURUM.json"] = surum_raw

    sums_lines = [f"{sha256_bytes(entries[k])}  {k}" for k in sorted(entries.keys())]
    entries["SHA256SUMS.txt"] = ("\n".join(sums_lines) + "\n").encode("utf-8")

    out = pathlib.Path(output_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out, "w", compression=zipfile.ZIP_STORED) as zf:
        for name in sorted(entries.keys()):
            zi = zipfile.ZipInfo(filename=name, date_time=FIXED_DATE)
            zi.compress_type = zipfile.ZIP_STORED
            zi.external_attr = 0o100644 << 16
            zf.writestr(zi, entries[name])

    print(f"BUILT {out} sha256={sha256_bytes(out.read_bytes())} files={len(entries)}")


def verify_zip(zip_path: str):
    expected_set = set(APP_FILES) | {"README.md", "SURUM.json", "SHA256SUMS.txt"}
    with zipfile.ZipFile(zip_path, "r") as zf:
        names = set(zf.namelist())
        if names != expected_set:
            sys.exit(f"FILE_LIST_MISMATCH: {sorted(names)}")
        sums = zf.read("SHA256SUMS.txt").decode("utf-8").strip().splitlines()
        for line in sums:
            digest, name = line.split("  ", 1)
            actual = sha256_bytes(zf.read(name))
            if actual != digest:
                sys.exit(f"CHECKSUM_FAIL: {name}")
    print(f"VERIFY_OK {zip_path} ({len(names)} files)")


def extract_zip(zip_path: str, target_dir: str):
    target = pathlib.Path(target_dir)
    target.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path, "r") as zf:
        zf.extractall(target)
    print(f"EXTRACTED {zip_path} -> {target}")


def main():
    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("init-config")
    b = sub.add_parser("build")
    b.add_argument("--output", required=True)
    v = sub.add_parser("verify")
    v.add_argument("zip_path")
    e = sub.add_parser("extract")
    e.add_argument("zip_path")
    e.add_argument("--target", required=True)
    args = parser.parse_args()

    if args.cmd == "init-config":
        write_config()
    elif args.cmd == "build":
        build_zip(args.output)
    elif args.cmd == "verify":
        verify_zip(args.zip_path)
    elif args.cmd == "extract":
        extract_zip(args.zip_path, args.target)


if __name__ == "__main__":
    main()
