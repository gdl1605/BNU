"""海淀校园分区协作。成员制作独立工程，网站组合预览，工作站组合精模。"""
import argparse
import json
from pathlib import Path
import shutil
import struct
import subprocess
from time import monotonic

from changes import REGION_INPUTS, cache_key

ROOT = Path(__file__).resolve().parents[1]
CAMPUS = ROOT / 'campus/v2'
REGIONS = CAMPUS / 'regions'
PREVIEWS = ROOT / '.cache/modules/regions'
BASE = ROOT / 'private/upstream/bnu-jingshi-blender-v2.0.0/BNU_Campus.blend'
FULL = ROOT / 'output/BNU_Campus.full.blend'


def regions():
    # Blender and the web build must use the same original object assignments.
    owners = {}
    for path in sorted(REGIONS.glob('*/region.json')):
        entry = json.loads(path.read_bytes())
        key = path.parent.name
        for name in entry['replaces']:
            if name in owners:
                raise ValueError(f'{owners[name]} 和 {key} 同时替换了 {name}，请合并到一个分区')
            owners[name] = key
        yield dict(entry, id=key)


def make_preview(key, executable=None, ratio=None):
    source = REGIONS / key
    metadata = source / 'region.json'
    if ratio is None:
        ratio = json.loads(metadata.read_bytes()).get('ratio', .25)
    folder = PREVIEWS / key
    folder.mkdir(parents=True, exist_ok=True)
    dest = folder / 'preview.glb'
    stamp = folder / 'inputs.txt'
    detail = source / 'detail.blend'
    digest = cache_key([detail, metadata, *(ROOT / name for name in REGION_INPUTS)]) + f'/{ratio}'
    if dest.is_file() and stamp.is_file() and stamp.read_text() == digest:
        print(f'{key} · 复用轻量模型')
        return
    # Only complete proxy files enter the model cache, even if the exporter is interrupted.
    raw = ROOT / '.cache/v2/geometry' / f'{key}.raw.glb'
    raw.parent.mkdir(parents=True, exist_ok=True)
    print(f'{key} · 从分区工程生成轻量模型', flush=True)
    blender(executable, 'preview', detail, raw)
    stamp.unlink(missing_ok=True)
    subprocess.run(['node', ROOT/'tools/region_glb.mjs', 'preview', raw, dest, str(ratio)], check=True)
    stamp.write_text(digest)


def web_layers():
    layers = json.loads((CAMPUS / 'layers.json').read_bytes())
    by_key = {layer['id'][3:]: layer for layer in layers}
    for area in regions():
        make_preview(area['id'])
        by_key[area['layer']].setdefault('regions', []).append(area)
    for key, layer in by_key.items():
        model = CAMPUS / f'{key}.glb'
        if 'regions' in layer:
            # The merged group is derived from the original layer and each member's proxy.
            dest = PREVIEWS / model.name
            subprocess.run(['node', ROOT/'tools/region_glb.mjs', 'combine', model, dest],
                           input=json.dumps(layer).encode(), check=True)
            layer.update(json.loads(dest.with_suffix('.json').read_bytes()))
            for area in layer['regions']:
                print(f"  {area['id']} · /?mode=3d&region={area['id']}")
            model = dest
        yield layer, model


def object_names(layer):
    # Each upstream GLB root node is named after its Blender object.
    with (CAMPUS / f'{layer}.glb').open('rb') as file:
        size = struct.unpack_from('<I', file.read(20), 12)[0]
        doc = json.loads(file.read(size))
    return [doc['nodes'][i]['name'] for i in doc['scenes'][0]['nodes']]


def blender(executable, action, *params):
    mac = 'Blender.app/Contents/MacOS/Blender'
    engine = (executable or next((p for p in (ROOT/'private/render'/mac, Path('/Applications')/mac)
                                   if p.is_file()), None) or shutil.which('blender'))
    if not engine:
        raise SystemExit('用 --blender 指定 Blender 5.3.1 可执行文件')
    subprocess.run([engine, '-b', '--factory-startup', '--disable-autoexec', '--python-exit-code', '1',
                    '--python', ROOT/'tools/region_blender.py', '--', action, *params], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--blender', help='Blender 5.3.1 可执行文件')
    parser.add_argument('--base', type=Path, default=BASE, help='上游原始 BNU_Campus.blend')
    commands = parser.add_subparsers(dest='action', required=True)
    layers = {item['id'][3:]:item['name'] for item in json.loads((CAMPUS/'layers.json').read_bytes())}
    listing = commands.add_parser('list', help='列出网页分组或组内 Blender 对象')
    listing.add_argument('layer', nargs='?', choices=layers)
    start = commands.add_parser('start', help='按原名取出对象，省略对象时新建空分区')
    start.add_argument('region')
    start.add_argument('layer', choices=layers)
    start.add_argument('objects', nargs='*')
    preview = commands.add_parser('preview', help='从一个分区生成轻量漫游模型')
    preview.add_argument('region')
    preview.add_argument('--ratio', type=float, help='本次试算比例，发布比例取自 region.json 的 ratio，默认 0.25')
    assemble = commands.add_parser('assemble', help='将各区 Detail 集合装入完整校园，另存可编辑工程')
    assemble.add_argument('--shot', type=int, choices=range(1, 13), help='同时用 Cycles 输出指定机位的 4K PNG')
    args = parser.parse_args()
    t = monotonic()
    if args.action == 'list':
        if args.layer:
            print(*object_names(args.layer), sep='\n')
        else:
            for key, label in layers.items():
                print(key, label)
        return
    if args.action == 'assemble':
        FULL.parent.mkdir(exist_ok=True)
        blender(args.blender, args.action, args.base.resolve(), FULL, *([str(args.shot)] if args.shot else []))
        print(FULL)
    else:
        if Path(args.region).name != args.region or args.region in ('', '..', '.'):
            parser.error('分区编号使用单个目录名，例如 wing-016')
        folder = REGIONS / args.region
        if args.action == 'start':
            missing = set(args.objects) - set(object_names(args.layer))
            if missing:
                parser.error(f'{args.layer} 中找不到 {sorted(missing)}，可用 list {args.layer} 查看原名')
            if (folder/'detail.blend').exists() or (folder/'region.json').exists():
                parser.error(f'分区已存在，请直接编辑 {folder}/detail.blend')
            folder.mkdir(parents=True, exist_ok=True)
            blender(args.blender, args.action, args.base.resolve(), folder, *args.objects)
            meta = dict(layer=args.layer, replaces=args.objects)
            (folder/'region.json').write_text(json.dumps(meta, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
            print(folder/'detail.blend')
        else:
            make_preview(args.region, args.blender, args.ratio)
    print(f'{monotonic()-t:.2f} s')


if __name__ == '__main__':
    main()
