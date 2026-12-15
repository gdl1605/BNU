#!/usr/bin/env bash
# The server reads only a static tree. Repository scripts never run here.
set -euo pipefail
cd /var/lib/bnu-sync/site.git
git fetch --quiet --no-tags --depth=1 origin refs/heads/bnu-site
snapshot=$(git rev-parse FETCH_HEAD)
if [[ -e /srv/bnu/current/scene.json ]] && git show "$snapshot:scene.json" | cmp -s - /srv/bnu/current/scene.json; then
  exit 0
fi
git archive --format=tar.gz "$snapshot" |
  SSH_ORIGINAL_COMMAND=publish /usr/bin/python3 -I /usr/local/lib/bnu-sync/receive.py /srv/bnu
