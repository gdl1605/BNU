"""The only server command reachable with the BNU Actions key. No shell or code execution."""
from datetime import datetime, timezone
import fcntl
import filecmp
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tarfile
import tempfile


def asset(name):
    return bool(re.fullmatch(r'assets/[a-zA-Z0-9_-]+\.(glb|js|jpg|hdr)', name))


def unpack(stage):
    (stage / 'assets').mkdir()
    with tarfile.open(fileobj=sys.stdin.buffer, mode='r|gz') as tar:
        for member in tar:
            name = member.name
            if name == 'assets' and member.isdir():
                continue
            if not member.isfile() or (name not in ('index.html', 'scene.json') and not asset(name)):
                raise ValueError(f'只接收网页和模型文件，收到 {name!r}')
            with tar.extractfile(member) as src, (stage / name).open('xb') as dst:
                shutil.copyfileobj(src, dst)
    site = json.loads((stage / 'scene.json').read_bytes())
    page = (stage / 'index.html').read_text(encoding='utf-8')
    if 'src="' + site['viewer'] + '"' not in page:
        raise ValueError('首页与场景清单指向两个查看器版本')
    return site


def version(scene):
    return int(scene['run']), int(scene['attempt'])


def write_release(directory, site, number):
    published_at = datetime.fromtimestamp((directory / 'scene.json').stat().st_mtime, timezone.utc)
    record = dict(project=site.get('project', 'main'), commit=site['commit'],
                  version=number, publishedAt=published_at.isoformat())
    pending = directory / '.release.json.next'
    pending.write_text(json.dumps(record) + '\n', encoding='utf-8')
    os.replace(pending, directory / 'release.json')


def project_keys(site):
    for key in site.get('projects', {}):
        if key == 'main' or not re.fullmatch('[a-z0-9][a-z0-9-]*', key):
            raise ValueError(f'项目路径错误 {key!r}')
        yield key


def publish(root, stage, project='main'):
    site = unpack(stage)
    if site.get('project', 'main') != project:
        raise ValueError(f'成品与目标项目 {project} 不一致')
    current = root / 'current'
    with (root / '.publish.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        number = 1
        if current.exists():
            live = json.loads((current / 'scene.json').read_bytes())
            if version(live) > version(site):
                print('SUPERSEDED', live['commit'])
                return
            previous = current / 'release.json'
            if previous.exists():
                number = json.loads(previous.read_bytes())['version'] + int(live['commit'] != site['commit'])
        files = {site['viewer'], *(m['url'] for m in site['modules'])}
        files.update(site.get('campus', {}).get('maps', {}).values())
        for shot in site.get('campus', {}).get('shots', []):
            files.update((shot['image'], shot['sky']))
        for name in files:
            if not asset(name) or not ((stage/name).is_file() or (root/name).is_file()):
                raise ValueError(f'清单引用了待补齐的资源 {name!r}')
        # Immutable asset names let the previous page keep loading while the link changes.
        for path in (stage/'assets').iterdir():
            target = root/'assets'/path.name
            original = root.parent.parent / 'assets' / path.name
            if target.exists():
                path.unlink()
            elif project != 'main' and original.is_file() and filecmp.cmp(original, path, shallow=False):
                # Common campus assets are immutable and on the same /srv/bnu filesystem.
                os.link(original, target)
                path.unlink()
            else:
                path.rename(target)
        (stage/'assets').rmdir()
        (stage/'assets').symlink_to('../../assets', target_is_directory=True)
        if project == 'main':
            # Each main release exposes only its registered projects. The links
            # resolve through each project's own atomically switched current.
            (stage/'p').mkdir()
            for key in project_keys(site):
                (stage/'p'/key).symlink_to(f'../../../projects/{key}/current', target_is_directory=True)
        stage.chmod(0o755)
        run, attempt = version(site)
        release = root / 'releases' / f'{run}-{attempt}'
        if not release.exists():
            write_release(stage, site, number)
            stage.rename(release)
        next_link = root / '.next'
        next_link.unlink(missing_ok=True)
        next_link.symlink_to(release.relative_to(root), target_is_directory=True)
        os.replace(next_link, current)
        print('PUBLISHED', site['commit'], release.name)


def main():
    os.umask(0o022)
    root = Path(sys.argv[1]).resolve()
    if sys.argv[2:] == ['--list']:
        for key in project_keys(json.loads((root/'current/scene.json').read_bytes())):
            print(key)
        return
    project = sys.argv[2] if len(sys.argv) > 2 else 'main'
    if project != 'main':
        if project not in project_keys(json.loads((root/'current/scene.json').read_bytes())):
            raise SystemExit('项目由主站注册表指定')
        root = root/'projects'/project
        root.mkdir(parents=True, exist_ok=True)
    (root / 'assets').mkdir(exist_ok=True)
    (root / 'releases').mkdir(exist_ok=True)
    command = os.getenv('SSH_ORIGINAL_COMMAND')
    if command == 'inventory':
        for path in (root/'assets').iterdir():
            print('assets/' + path.name)
    elif command == 'publish':
        with tempfile.TemporaryDirectory(dir=root, prefix='.upload-') as tmp:
            publish(root, Path(tmp), project)
    else:
        raise SystemExit('BNU 发布服务接受 inventory 和 publish')


if __name__ == '__main__':
    main()
