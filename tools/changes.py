"""Only inputs consumed by the static build require a site deployment."""
import argparse
from pathlib import Path
import hashlib
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]
COMMON = ('tools/model.py', 'tools/pack.mjs', 'requirements.txt', 'package-lock.json',
          'package.json', '.python-version')
REGION_INPUTS = ('tools/regions.py', 'tools/region_blender.py', 'tools/region_glb.mjs', 'package-lock.json')
SITE = ('projects.json', *COMMON, *REGION_INPUTS, 'tools/build.py', 'tools/bundle.mjs',
        'campus/manifest.yaml', 'campus/triangle-limits.json')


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
    return path in SITE or path == 'Unity/Midnight/WebPlayer.js.gz' or path.startswith('Unity/Midnight/web_chunks/') or (runtime_file(path) and path.startswith(
        ('viewer/', 'campus/v2/', 'shared/', 'buildings/', 'landscape/')))


def between(base, head='HEAD'):
    result = subprocess.check_output(
        ['git', 'diff', '--no-renames', '--name-only', '-z', base, head], cwd=ROOT)
    return os.fsdecode(result).strip('\0').split('\0') if result else []


def project_base(head='HEAD'):
    return subprocess.check_output(
        ['git', 'merge-base', 'origin/main', head], cwd=ROOT, text=True).strip()


def review_modules(names, paths):
    if paths is None or any(p in COMMON or p.startswith('shared/') and runtime_file(p) for p in paths):
        return set(names)
    return {key for key in names if any(
        p.startswith(key + '/') and runtime_file(p) for p in paths)}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base')
    parser.add_argument('--project', default='main')
    args = parser.parse_args()
    base = args.base
    if not base or set(base) == {'0'}:
        # New project branches inherit the campus site. Compare with that
        # starting point so branch setup alone does not publish the campus.
        base = project_base() if args.project != 'main' else ''
    deploy = not base or any(map(affects_site, between(base)))
    print('site=' + str(deploy).lower())
    print('base=' + base)
