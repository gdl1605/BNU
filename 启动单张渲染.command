#!/bin/bash
set -eu
cd "$(dirname "$0")"
if [[ -f tools/render_service.py ]]; then
  service=tools/render_service.py
else
  service=private/render/render_service.py
fi
if curl --silent --fail --noproxy '*' "http://127.0.0.1:${BNU_RENDER_PORT:-8767}/status" | grep -q 'Blender Cycles'; then
  echo '本机渲染已就绪'
  exit 0
fi
exec python3 -u "$service" --root "$PWD"
