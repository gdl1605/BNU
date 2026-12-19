"""Bundle Unity's WebGL build into a single load-on-demand ES module (WebPlayer.js.gz)
compatible with the BNU static host (deploy/receive.py)."""
from base64 import b64encode
from pathlib import Path
import gzip
import sys

build_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(r"D:\BNU游戏\Build\WebGL\Build")
out_file = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(r"D:\BNU游戏\Build\WebPlayer.js.gz")

def find_one(suffix):
    matches = sorted(build_dir.glob("*" + suffix))
    if not matches:
        raise FileNotFoundError("Missing *" + suffix + " in " + str(build_dir))
    return matches[0]

def ensure_gz(data):
    if len(data) >= 2 and data[0] == 0x1F and data[1] == 0x8B:
        return data
    return gzip.compress(data, compresslevel=7, mtime=0)

loader = find_one(".loader.js").read_bytes()
code = ensure_gz(find_one(".wasm.unityweb").read_bytes())
framework = ensure_gz(find_one(".framework.js.unityweb").read_bytes())
data = ensure_gz(find_one(".data.unityweb").read_bytes())

out_file.parent.mkdir(parents=True, exist_ok=True)
with gzip.GzipFile(filename="WebPlayer.js", mode="wb", fileobj=out_file.open("wb"), compresslevel=3, mtime=0) as gz:
    gz.write((build_dir.parent / "midnight-peer.js").read_bytes() + b"\n")
    gz.write(loader)
    gz.write(b"\nexport { createUnityInstance };\n")
    for key, payload in (("code", code), ("framework", framework), ("data", data)):
        gz.write(b"export const " + key.encode("ascii") + b"='" + b64encode(payload) + b"';\n")

print(f"Wrote {out_file} ({out_file.stat().st_size:,} bytes)")
