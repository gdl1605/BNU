"""Build independently authored modules, then compose the static site and review files."""
import argparse
from base64 import b64encode
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from time import monotonic

import yaml
from changes import COMMON, ROOT, between, cache_key, review_modules, runtime_file
from regions import web_layers

CACHE = ROOT / '.cache/modules'


def triangle_budget(count, limit):
    if limit is None:
        return dict(triangleLimit=None, triangleOver=None)
    return dict(triangleLimit=limit, triangleOver=max(0, count - limit))


def inputs(directory):
    return sorted(p for p in directory.rglob('*') if p.is_file() and runtime_file(p.as_posix())
                  and p.name != '.DS_Store' and p.suffix != '.pyc')


def make_module(key, common, assets):
    start = monotonic()
    source = ROOT / key
    if not key.startswith(('buildings/', 'landscape/')) or '..' in Path(key).parts or '\\' in key:
        raise ValueError(f'模块目录使用 buildings/ 或 landscape/ 下的相对路径，收到 {key}')
    folder = CACHE / key
    stamp = folder / 'inputs.txt'
    digest = cache_key([*common, *inputs(source)])
    required = ('module.blend', 'model.glb', 'metrics.json')
    cached = (stamp.exists() and stamp.read_text() == digest
              and all((folder / f).is_file() for f in required))
    if not cached:
        folder.mkdir(exist_ok=True, parents=True)
        stamp.unlink(missing_ok=True)
        # Processes isolate Python imports as well as Blender data between buildings.
        subprocess.run([sys.executable, '-B', 'tools/model.py', key, folder], check=True)
        subprocess.run(['node', 'tools/pack.mjs', folder/'raw.glb', folder/'model.glb'], check=True)
        (folder/'raw.glb').unlink()
        stamp.write_text(digest)
    info = json.loads((folder/'metrics.json').read_text())
    file = folder / 'model.glb'
    with file.open('rb') as stream:
        filename = hashlib.file_digest(stream, 'sha256').hexdigest()[:24] + '.glb'
    shutil.copyfile(file, assets / filename)
    info.update(id=key, url='assets/'+filename, bytes=file.stat().st_size)
    print(f"{key} · {'复用' if cached else '导出'} · {info['triangles']:,} 三角面 · "
          f"{info['bytes']:,} B · {monotonic()-start:.2f} s", flush=True)
    return folder, info


def stage_asset(file, assets):
    with file.open('rb') as stream:
        filename = hashlib.file_digest(stream, 'sha256').hexdigest()[:24] + file.suffix
    shutil.copyfile(file, assets / filename)
    return 'assets/' + filename


def write_site(scene, dist, offline, local_modules):
    entry = subprocess.check_output(['node', 'tools/bundle.mjs', dist/'assets'], text=True).strip()
    scene['viewer'] = 'assets/' + entry
    scene['commit'] = os.getenv('GITHUB_SHA', 'local')
    from projects import local_project, registry
    scene['project'] = os.getenv('BNU_PROJECT') or local_project()
    if scene['project'] == 'main' and 'campus' in scene:
        scene['projects'] = {p.key: {'title': p.title, 'path': p.path}
                             for p in registry(None).values() if p.key != 'main'}
    scene['run'] = int(os.getenv('GITHUB_RUN_NUMBER', '0'))
    scene['attempt'] = int(os.getenv('GITHUB_RUN_ATTEMPT', '1'))
    template = (ROOT/'viewer/index.html').read_text(encoding='utf-8')
    page = template.replace('__ENTRY__', scene['viewer']).replace(
        '__CSS__', (ROOT/'viewer/style.css').read_text(encoding='utf-8'))
    (dist/'index.html').write_text(page, encoding='utf-8')
    (dist/'scene.json').write_text(json.dumps(scene, ensure_ascii=False, indent=2), encoding='utf-8')
    if offline:
        # The double-click preview embeds the editable demo only. Full campus assets stream over HTTP.
        def uri(mime, blob):
            return 'data:' + mime + ';base64,' + b64encode(blob).decode('ascii')
        modules = [{**m, 'url': uri('model/gltf-binary', (dist / m['url']).read_bytes())}
                   for m in local_modules]
        demo = {**scene, 'modules': modules, 'title': '本地建模预览', 'note': '单体与场地'}
        demo.pop('campus', None)
        data = json.dumps(demo, ensure_ascii=False).encode()
        page = page.replace('content="scene.json"', f'content="{uri("application/json", data)}"')
        page = page.replace(scene['viewer'], uri('text/javascript', (dist/scene['viewer']).read_bytes()))
        offline.write_text(page, encoding='utf-8')


def build_skydive(preview):
    public = ROOT / 'skydive-2048/public'
    dist = ROOT / 'dist'
    assets = dist / 'assets'
    assets.mkdir(parents=True, exist_ok=True)
    entry = subprocess.check_output(
        ['node', 'tools/bundle.mjs', assets, public/'app.js'], text=True).strip()
    scene = dict(project='skydive', viewer='assets/' + entry, modules=[],
                 commit=os.getenv('GITHUB_SHA', 'local'),
                 run=int(os.getenv('GITHUB_RUN_NUMBER', '0')),
                 attempt=int(os.getenv('GITHUB_RUN_ATTEMPT', '1')))
    page = (public/'index.html').read_text(encoding='utf-8')
    page = page.replace('src="app.js"', f'src="{scene["viewer"]}"')
    page = page.replace('<link rel="stylesheet" href="style.css">',
                        '<style>' + (public/'style.css').read_text(encoding='utf-8') + '</style>')
    for icon in ('chute.svg', 'fox.svg'):
        uri = 'data:image/svg+xml;base64,' + b64encode((public/icon).read_bytes()).decode('ascii')
        page = page.replace('"' + icon + '"', '"' + uri + '"')
    (dist/'index.html').write_text(page, encoding='utf-8')
    (dist/'scene.json').write_text(json.dumps(scene), encoding='utf-8')
    if preview:
        review = ROOT/'output/review'
        review.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(dist/'scene.json', review/'scene.json')
    print('Skydive 2048 ·', scene['viewer'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--only', help='单独预览模块，如 buildings/library')
    parser.add_argument('--preview', action='store_true', help='生成审查图')
    parser.add_argument('--blend', action='store_true', help='另存可编辑总场景')
    parser.add_argument('--offline', action='store_true', help='生成双击打开的 output/campus.html')
    parser.add_argument('--base', help='用 Git 基线选出需要单独出图的模块')
    args = parser.parse_args()
    os.chdir(ROOT)
    from projects import local_project
    if (os.getenv('BNU_PROJECT') or local_project()) == 'skydive' and not args.only:
        return build_skydive(args.preview)
    start = monotonic()
    scene = yaml.safe_load((ROOT/'campus/manifest.yaml').read_text(encoding='utf-8'))
    limits = json.loads((ROOT/'campus/triangle-limits.json').read_text(encoding='utf-8'))
    items = scene.pop('modules')
    if args.only:
        items = {args.only: items[args.only]}
    elif 'campus' in scene and not (args.preview or args.blend or args.offline):
        items = {}
    output = ROOT/'output' if not args.only else ROOT/'output'/args.only.replace('/', '-')
    dist = (output/'dist') if args.only else ROOT/'dist'
    output.mkdir(exist_ok=True, parents=True)
    assets = dist/'assets'
    assets.mkdir(exist_ok=True, parents=True)
    common = [*(ROOT/p for p in COMMON), *inputs(ROOT/'shared')]
    modules, folders = [], {}
    for key, placement in items.items():
        folder, asset = make_module(key, common, assets)
        folders[key] = folder
        asset.update(triangle_budget(asset['triangles'], limits.get(key)))
        if asset['triangleLimit'] is not None:
            print(f"  上限 {asset['triangleLimit']:,} · 超出 {asset['triangleOver']:,} 三角面")
        modules.append({**placement, **asset})
    media = set()
    # Local modeling samples are used by the offline preview and Blender review only.
    scene['modules'] = list(modules)
    if args.only:
        scene.pop('campus', None)
    elif 'campus' in scene:
        scene['modules'] = []
        scene.update({key: scene['campus'][key] for key in ('title','note','origin')})
        views = ROOT/'campus/v2/views'
        shots = json.loads((views/'shots.json').read_bytes())
        skies = {f.stem: stage_asset(f, assets) for f in views.glob('*.hdr')}
        media.update(skies.values())
        maps = {name: stage_asset(views/name,assets) for name in ('stone.jpg','turf.jpg','gravel.jpg')}
        scene['campus']['maps'] = maps
        media.update(maps.values())
        lighting = json.loads((views/'lighting.json').read_bytes())
        for number, (shot, (sky, rotation, strength)) in enumerate(zip(shots, lighting, strict=True), 1):
            url = stage_asset(views/f'{number:02}.jpg', assets)
            thumb = stage_asset(views.parent/'thumbs'/f'{number:02}.jpg',assets)
            media.add(thumb)
            shot.update(image=url, thumbnail=thumb, sky=skies[sky], rotation=rotation, strength=strength)
            media.add(url)
        scene['campus']['shots'] = shots
        if 'BNU_RENDER_PORT' in os.environ:
            scene['campus']['renderPort'] = int(os.environ['BNU_RENDER_PORT'])
        for layer, file in web_layers():
            layer.update(url=stage_asset(file,assets), bytes=file.stat().st_size, owner='Xiang-Sanshan',
                         position=[0, 0, 0], rotation_z=0)
            scene['modules'].append(layer)
        print(f"海淀校园 · {len(scene['modules'])} 个分组 · "
              f"{sum(m['triangles'] for m in scene['modules']):,} 实例三角面")
    write_site(scene, dist, output/'campus.html' if args.offline else None, modules)
    # Use the current manifest as the file list even when a module has been removed.
    expected = {m['url'] for m in scene['modules']} | {scene['viewer']} | media
    for path in assets.iterdir():
        if path.is_file() and 'assets/'+path.name not in expected:
            path.unlink()

    if args.preview or args.blend:
        from model import assemble, preview_one
        if args.preview:
            review = output/'review'
            review.mkdir(exist_ok=True)
            for old in review.glob('*.png'):
                old.unlink()
            changes = between(args.base) if args.base else None
            for key in sorted(review_modules(items, changes)):
                preview_one(folders[key], key, review)
            shutil.copyfile(dist/'scene.json', review/'scene.json')
        assemble(modules, folders, output, args.preview, args.blend)

    print(f"{len(scene['modules'])} 个模块 · {sum(m['bytes'] for m in scene['modules']):,} B 模型 · "
          f"{monotonic()-start:.2f} s · {dist.relative_to(ROOT)}")


if __name__ == '__main__':
    main()
