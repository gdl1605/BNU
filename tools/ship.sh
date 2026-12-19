#!/usr/bin/env bash
set -euo pipefail
if [[ -n ${BASH_SOURCE[0]:-} ]]; then
  cd "$(dirname "${BASH_SOURCE[0]}")/.."
else
  cd "$(git rev-parse --show-toplevel)"
fi
if [[ -x .venv/bin/python ]]; then
  python_cmd=.venv/bin/python
elif [[ -f .venv/Scripts/python.exe ]]; then
  python_cmd=.venv/Scripts/python.exe
else
  python_cmd=python3
fi
case "${1:-}" in
  --demo|--plan|-h|--help) exec "$python_cmd" -B -u tools/ship.py "$@" ;;
esac

previous=$(git rev-parse --verify -q refs/remotes/origin/main || true)
git fetch -q origin refs/heads/main:refs/remotes/origin/main
current=$(git rev-parse refs/remotes/origin/main)
if [[ "$previous" != "$current" ]]; then
  printf 'main 已同步至 %.7s\n' "$current"
fi

# Use the current main delivery driver with this checkout's project modules.
exec "$python_cmd" -B -u -c '
import subprocess
import sys
from pathlib import Path
ref = sys.argv.pop(1)
path = Path.cwd() / "tools" / "ship.py"
sys.path.insert(0, str(path.parent))
sys.argv[0] = str(path)
source = subprocess.check_output(["git", "show", f"{ref}:tools/ship.py"])
exec(compile(source, str(path), "exec"), {"__name__": "__main__", "__file__": str(path)})
' "$current" "$@"
