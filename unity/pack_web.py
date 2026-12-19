"""Archive the Unity Web output for the BNU build machines, which do not run Unity."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parent
built = root / 'Build/Web/Build'
out = root / 'WebPlayer.zip'
# Unity supplies Brotli-compressed files and its own worker decoder. Preserve the
# exact bytes and use stable ZIP metadata so rebuilding has a reproducible layout.
with ZipFile(out, 'w') as archive:
    for name in ('loader.js', 'wasm.unityweb', 'framework.js.unityweb', 'data.unityweb'):
        archive.writestr(ZipInfo(name), (built / ('Web.' + name)).read_bytes())
print(out, out.stat().st_size, 'bytes')
