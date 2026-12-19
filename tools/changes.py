"""Only inputs consumed by the static build require a site deployment."""
from pathlib import Path
import hashlib
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
COMMON = ('tools/model.py', 'tools/pack.mjs', 'requirements.txt', 'package-lock.json',
          'package.json', '.python-version')
REGION_INPUTS = ('tools/regions.py', 'tools/region_blender.py', 'tools/region_glb.mjs', 'package-lock.json')
SITE = ('projects.json', *COMMON, *REGION_INPUTS, 'tools/build.py', 'tools/bundle.mjs',
        'campus/manifest.yaml', 'campus/triangle-limits.json',
        'unity/Assets/Resources/map.json', 'unity/Assets/Resources/rules.json',
        'unity/Assets/StreamingAssets/cover.jpg', 'unity/WebPlayer.zip')


def cache_key(files):
    digest = hashlib.sha256()
    for f in files:
        digest.update(f.relative_to(ROOT).as_posix().encode() + b'\0')
        with f.open('rb') as stream:
            digest.update(hashlib.file_digest(stream, 'sha256').digest())
    return digest.hexdigest()


def runtime_file(path):
    return not path.lower().endswith(('.md', '.mdx', '.rst')) and '__pycache__' not in path.split('/')


def affects_site(path):
    return path in SITE or (runtime_file(path) and path.startswith(
        ('viewer/', 'campus/v2/', 'shared/', 'buildings/', 'landscape/')))


def between(base, head='HEAD'):
    result = subprocess.check_output(
        ['git', 'diff', '--no-renames', '--name-only', '-z', base, head], cwd=ROOT)
    return os.fsdecode(result).strip('\0').split('\0') if result else []


def review_modules(names, paths):
    if paths is None or any(p in COMMON or p.startswith('shared/') and runtime_file(p) for p in paths):
        return set(names)
    return {key for key in names if any(
        p.startswith(key + '/') and runtime_file(p) for p in paths)}


if __name__ == '__main__':
    base = sys.argv[1]
    initial = not base or set(base) == {'0'}
    deploy = initial or any(map(affects_site, between(base)))
    print('site=' + str(deploy).lower())
    print('base=' + ('' if initial else base))
