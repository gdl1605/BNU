"""GitHub production job. Send the missing static assets and switch the release."""
import os
from pathlib import Path
import subprocess
import sys
import tarfile
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def main():
    url = os.environ['BNU_SITE_URL'].rstrip('/')
    host = urlsplit(url).hostname
    site = ROOT / 'dist'
    with tempfile.TemporaryDirectory() as name:
        temp = Path(name)
        key = temp / 'key'
        hosts = temp / 'known_hosts'
        key.write_text(os.environ.pop('BNU_SSH_KEY').strip() + '\n')
        key.chmod(0o600)
        hosts.write_text(os.environ.pop('BNU_KNOWN_HOSTS').strip() + '\n')
        ssh = ['ssh', '-T', '-p', '2222', '-i', str(key), '-o', 'IdentitiesOnly=yes',
               '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes',
               '-o', f'UserKnownHostsFile={hosts}', f'bnu-publish@{host}']
        known = set(subprocess.check_output([*ssh, 'inventory'], text=True).splitlines())
        paths = ['index.html', 'scene.json'] + sorted(
            'assets/'+p.name for p in (site/'assets').iterdir() if 'assets/'+p.name not in known)
        archive = temp/'web.tar.gz'
        with tarfile.open(archive, mode='w:gz') as tar:
            for path in paths:
                tar.add(site/path, arcname=path, recursive=False)
        print(f'上传 {len(paths)-2} 个新增资源及网页清单，传输 {archive.stat().st_size:,} B')
        with archive.open('rb') as stream:
            receipt = subprocess.check_output([*ssh, 'publish'], stdin=stream, text=True)
        print(receipt.strip())
    if not receipt.startswith('SUPERSEDED '):
        subprocess.run([sys.executable, ROOT/'tools/check_effect.py', url,
                        '--commit', os.environ['GITHUB_SHA']], check=True)


if __name__ == '__main__':
    main()
