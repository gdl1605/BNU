#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -x .venv/bin/python ]]; then
  python_cmd=.venv/bin/python
elif [[ -f .venv/Scripts/python.exe ]]; then
  python_cmd=.venv/Scripts/python.exe
else
  python_cmd=python3
fi
exec "$python_cmd" -B -u tools/ship.py "$@"
