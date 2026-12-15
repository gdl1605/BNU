"""Read the actual published page, script and GLB headers from the public origin."""
import argparse
import json
import struct
from urllib.request import Request, urlopen


def inspect_site(url, expected=None):
    def fetch(path, length=None):
        headers = {'Cache-Control': 'no-cache'}
        if length:
            headers['Range'] = f'bytes=0-{length-1}'
        with urlopen(Request(url.rstrip('/')+'/'+path, headers=headers)) as response:
            return response.read(length)

    scene = json.loads(fetch('scene.json'))
    sha = scene['commit']
    print(f"线上版本 {sha} · Actions #{scene['run']}.{scene['attempt']}")
    if expected and sha != expected:
        return sha
    if ('src="' + scene['viewer'] + '"').encode() not in fetch(''):
        raise ValueError('首页引用与清单中的查看器版本有差异')
    if not fetch(scene['viewer'], 16):
        raise ValueError('查看器脚本为空')
    for item in scene['modules']:
        # A static host can return a 200 HTML page even for a missing model.
        header = fetch(item['url'], 12)
        if header != struct.pack('<4sII', b'glTF', 2, item['bytes']):
            raise ValueError(f"{item['id']} 返回内容与清单中的 GLB 格式或长度有差异")
    print(f"EFFECTIVE · 首页、查看器和 {len(scene['modules'])} 个 GLB 文件头可读")
    return sha


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('url')
    p.add_argument('--commit')
    args = p.parse_args()
    actual = inspect_site(args.url, args.commit)
    if args.commit and actual != args.commit:
        raise SystemExit(f'线上为 {actual}，本次期望 {args.commit}')
