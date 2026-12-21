#!/usr/bin/env bash
# Run on the BNU host from an audited checkout of project/crow-dash.
# --check is read-only apart from temporary test databases. Installation is explicit.
set -euo pipefail
cd "$(dirname "$0")/.."
mode=${1:---check}
case "$mode" in --check|--install) ;; *) echo 'Use --check or --install' >&2; exit 2;; esac
node -e "require('node:sqlite'); const [a,b]=process.versions.node.split('.').map(Number); if(a<22 || a===22&&b<13) throw Error('Node.js 22.13+ required')"
bash -n deploy/install-crow-dash.sh
test -s deploy/crow-dash.conf
test -s deploy/crow-dash.service
if [[ "$mode" == --check ]]; then
  (cd scoreboard && node --test test/*.test.js)
  echo 'Local API checks passed. The web release does not start this service.'
  exit
fi
if [[ $EUID != 0 ]]; then echo 'Run --install as root on the approved host.' >&2; exit 1; fi
export PATH=/usr/local/bin:/usr/bin:/bin
node -e "require('node:sqlite')"
command -v systemctl >/dev/null
command -v curl >/dev/null
umask 022
root=/opt/crow-dash
install -d -m 755 "$root" "$root/releases"
release=$(mktemp -d "$root/releases/release-XXXXXXXX")
chmod 755 "$release"
install -m 644 scoreboard/{package.json,admin.html,server.mjs} "$release/"
for d in worker drizzle scripts; do
  install -d -m 755 "$release/$d"
  install -m 644 scoreboard/"$d"/* "$release/$d/"
done
install -m 644 deploy/crow-dash.conf "$release/"
install -m 644 deploy/crow-dash.service "$release/"
old=$(readlink -f "$root/current" || true)
switch() {
  ln -s "$1" "$root/.switch-$$"
  mv -Tf "$root/.switch-$$" "$root/current"
  install -m 644 "$1/crow-dash.service" /etc/systemd/system/crow-dash.service
  systemctl daemon-reload
  systemctl enable crow-dash.service
  systemctl restart crow-dash.service
}
healthy() {
  for i in {1..12}; do
    if curl -fsS --max-time 2 http://127.0.0.1:2086/api/health 2>/dev/null |
      node -e 'const s=require("fs").readFileSync(0,"utf8"); if(!s || !JSON.parse(s).rooms) process.exit(1)' &&
      systemctl is-active --quiet crow-dash.service; then return 0; fi
    sleep 1
  done
  return 1
}
if switch "$release" && healthy; then
  echo "Active: $release"
  echo "Include $root/current/crow-dash.conf in the HTTPS server block, then check and reload Nginx."
else
  echo "Check journalctl -u crow-dash.service; deployment failed." >&2
  if [[ -f "$old/crow-dash.service" && "$old" == "$root/releases/"* ]]; then
    switch "$old"
    healthy || echo 'Check the last known good backup before restoring data.' >&2
  fi
  exit 1
fi
