"""Bundle Unity's Web build as a load-on-demand JS module for the BNU static host."""
from base64 import b64encode
from pathlib import Path
import gzip

ROOT = Path(__file__).resolve().parent
built = ROOT / 'Build/Web/Build'
out = ROOT / 'WebPlayer.js.gz'

# Gzip each resource separately so the browser can stream-decode it to a typed Blob.
# The outer gzip is for Git storage only. tools/build.py publishes the actual JS module.
with gzip.GzipFile(filename=str(out), mode='wb', compresslevel=3, mtime=0) as bundle:
    bundle.write((built/'Web.loader.js').read_bytes())
    bundle.write(b'\nexport { createUnityInstance };\n')
    for key, extension in (('code','wasm'), ('framework','framework.js'), ('data','data')):
        payload = gzip.compress((built / ('Web.' + extension)).read_bytes(), compresslevel=7, mtime=0)
        bundle.write(b"export const " + key.encode() + b"='" + b64encode(payload) + b"';\n")
print(out, out.stat().st_size, 'bytes')
