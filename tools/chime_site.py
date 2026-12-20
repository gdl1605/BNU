"""Publish the WebGL player within the project's static JS/JPG asset protocol."""
import base64
import gzip
import hashlib
import json
import os
import shutil
from pathlib import Path


def assemble_web(root: Path, preview: bool):
    src = root / 'viewer' / 'chime'
    dist = root / 'dist'
    assets = dist / 'assets'
    assets.mkdir(exist_ok=True, parents=True)
    kept = set()

    def asset(tag, content, extension='js'):
        digest = hashlib.sha256(content).hexdigest()[:20]
        path = assets / f'chime_{tag}_{digest}.{extension}'
        path.write_bytes(content)
        kept.add(path)
        return 'assets/' + path.name

    packs = {}
    for part in ('data','wasm','framework'):
        packed = (src / (part + '.gz')).read_bytes()
        raw = gzip.decompress(packed)
        if part == 'wasm' and not raw.startswith(b'\0asm'):
            raise ValueError('Invalid WebAssembly payload')
        if part == 'data' and not raw.startswith(b'UnityWebData'):
            raise ValueError('Invalid Unity data file')
        segments = []
        # Valid JS string literals are read as JSON without evaluating downloaded code.
        for pos in range(0, len(packed), 1572864):
            chunk = packed[pos:pos+1572864]
            segments.append(asset(part, b'"'+base64.b64encode(chunk)+b'"'))
        packs[part] = dict(urls=segments, size=len(packed), sha=hashlib.sha256(packed).hexdigest())

    image = asset('cover', (src/'cover.jpg').read_bytes(), 'jpg')
    player = asset('loader', (src/'unity-loader.js').read_bytes())
    script = (src/'start.js').read_text(encoding='utf8').replace('__PACKS__',json.dumps(packs))
    entry = asset('start', script.encode())
    page = (src/'index.html').read_text(encoding='utf8')
    license_text = (src/'OFL.txt').read_text(encoding='utf8')
    page = page.replace('__POSTER__',image).replace('__ENTRY__',entry).replace('__UNITY__',player)
    page = page.replace('__STYLE__',(src/'style.css').read_text(encoding='utf8'))
    page = page.replace('__MB__', str(round(sum(p['size'] for p in packs.values())/1000000)))
    page += '\n<!-- '+license_text.replace('--','—')+' -->\n'
    scene = dict(title='北师微恐怪谈', project='chime-night', viewer=entry, modules=[],
                 commit=os.getenv('GITHUB_SHA','local'), run=int(os.getenv('GITHUB_RUN_NUMBER','0')),
                 attempt=int(os.getenv('GITHUB_RUN_ATTEMPT','1')), version='0.15', acts=[1,2,3,4,5,6,7],
                 unity=dict(loader=player,cover=image,packs=packs))
    if os.getenv('BNU_PROJECT','chime-night')!='chime-night':
        raise ValueError('Wrong release target for the Unity player')
    (dist/'index.html').write_bytes(page.encode())
    (dist/'scene.json').write_bytes(json.dumps(scene,ensure_ascii=False,indent=2).encode())
    for obsolete in assets.glob('chime_*'):
        if obsolete.is_file() and obsolete not in kept:
            obsolete.unlink()
    if preview:
        review = root / 'output' / 'review'
        review.mkdir(exist_ok=True,parents=True)
        shutil.copyfile(dist/'scene.json',review/'scene.json')
        shutil.copyfile(src/'cover.jpg',review/'classroom.jpg')
    print('Unity WebGL v0.15, acts 1–7,',len(kept),'assets')
