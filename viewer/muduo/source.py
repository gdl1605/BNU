"""Assemble the stand-alone source tree from this project's shared campus data."""
from pathlib import Path
import csv
import hashlib
import shutil
import sys

here = Path(__file__).resolve().parent
repo = here.parents[1]
desk = here / 'desktop'
out = repo / 'output/muduo-source'

def assemble():
    out.mkdir(parents=True, exist_ok=True)
    for folder in (desk, here / 'engine'):
        shutil.copytree(folder, out, dirs_exist_ok=True,
                        ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
    with (desk / '场景清单.tsv').open(encoding='utf-8-sig') as f:
        table = csv.reader(f, delimiter='\t')
        next(table)
        for name, length, _, digest in table:
            target = out / name
            target.parent.mkdir(exist_ok=True)
            for base in (repo/'campus/v2', repo/'campus/v2/views', repo/'reference/v2', desk):
                candidate = base / target.name
                if candidate.is_file() and candidate.stat().st_size == int(length):
                    if hashlib.sha256(candidate.read_bytes()).hexdigest() == digest:
                        shutil.copyfile(candidate, target)
                        break
            else:
                sys.exit(f'Campus asset version mismatch for {name}')
    print(out)

if __name__ == '__main__':
    assemble()
