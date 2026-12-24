import pathlib
import subprocess
import sys

def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    proc = subprocess.run(
        ["node", "--test", "tests/h5-smoke.test.cjs", "tests/h6-regression.test.cjs", "tests/h6-decision.test.cjs"],
        cwd=root,
        text=True,
        capture_output=True,
    )
    print(proc.stdout)
    if proc.stderr:
        print(proc.stderr, file=sys.stderr)
    sys.exit(proc.returncode)

if __name__ == "__main__":
    main()
