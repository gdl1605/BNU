"""Publish the download page and its lazy JavaScript data resources."""
from base64 import b64encode
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'viewer/night-bell'
DIST = ROOT / 'dist'


def build(preview):
    assets = DIST / 'assets'
    assets.mkdir(exist_ok=True, parents=True)
    used = set()

    def publish(label, data, suffix='js'):
        name = f'{label}-{sha256(data).hexdigest()[:24]}.{suffix}'
        used.add(name)
        (assets / name).write_bytes(data)
        return 'assets/' + name

    package = SOURCE / 'NightBell-Setup-x64.exe'
    with package.open('rb') as installer:
        header = installer.read(4096)
        offset = int.from_bytes(header[60:64], 'little')
        if not header.startswith(b'MZ') or header[offset:offset+4] != b'PE\0\0':
            raise ValueError('需要 Windows 安装程序')
    expected = package.with_suffix('.exe.sha256').read_text(encoding='ascii').strip()
    # Project hosting supports JS and JPEG. Use content-addressed string
    # literals for data, fetched only on request and never executed.
    def resource(path, label):
        digest = sha256()
        chunks = []
        with path.open('rb') as stream:
            while block := stream.read(3 * 1024 * 1024):
                digest.update(block)
                chunks.append(publish(label, b'"' + b64encode(block) + b'"'))
        return dict(name=path.name, bytes=path.stat().st_size,
                    sha256=digest.hexdigest(), chunks=chunks)

    download = resource(package, 'night-bell-installer')
    if download['sha256'] != expected:
        raise ValueError('安装包校验失败')
    movie = resource(SOURCE / 'gameplay.mp4', 'night-bell-video')
    script = (SOURCE / 'download.js').read_text(encoding='utf-8')
    config = json.dumps(dict(release=download, movie=movie))
    entry = publish('night-bell', ('const {release, movie} = ' + config + ';\n' + script).encode())
    page = (SOURCE / 'index.html').read_text(encoding='utf-8')
    page = page.replace('__STYLE__', (SOURCE / 'style.css').read_text(encoding='utf-8'))
    page = page.replace('__ENTRY__', entry).replace('__SHA__', download['sha256'])
    page = page.replace('__SIZE__', f"{download['bytes']/1_000_000:.1f} MB")
    mark = b64encode((SOURCE / 'wordmark.png').read_bytes()).decode()
    page = page.replace('__MARK__', 'data:image/png;base64,' + mark)
    for photo in SOURCE.glob('*.jpg'):
        page = page.replace('__' + photo.stem.upper() + '__',
                            publish(photo.stem, photo.read_bytes(), 'jpg'))
    scene = dict(project='night-bell', title='第十三声', viewer=entry, modules=[],
                 commit=os.getenv('GITHUB_SHA', 'local'), download=download, movie=movie,
                 run=int(os.getenv('GITHUB_RUN_NUMBER', '0')),
                 attempt=int(os.getenv('GITHUB_RUN_ATTEMPT', '1')))
    (DIST / 'index.html').write_text(page, encoding='utf-8')
    manifest = DIST / 'scene.json'
    manifest.write_text(json.dumps(scene, ensure_ascii=False, indent=2), encoding='utf-8')
    for path in assets.iterdir():
        if path.is_file() and path.name not in used:
            path.unlink()
    if preview:
        review = ROOT / 'output/review'
        review.mkdir(exist_ok=True, parents=True)
        for path in (manifest, SOURCE / 'title.jpg', SOURCE / 'arrival.jpg'):
            shutil.copyfile(path, review / path.name)
    print(package.name, download['bytes'], download['sha256'])
