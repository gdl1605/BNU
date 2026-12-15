#!/usr/bin/env bash
# Ubuntu 24.04. Run as root with the site origin and the deploy-only public key.
set -euo pipefail
site="${1:?用法 sudo bash deploy/install.sh https://campus.example.org /tmp/bnu.pub}"
pub="${2:?第二个参数为发布公钥文件}"
[[ $site =~ ^https?://([a-zA-Z0-9.-]+)$ ]] || { echo '站点形如 https://campus.example.org 或 http://公网IP'; exit 2; }
host="${BASH_REMATCH[1]}"
dir="$(cd "$(dirname "$0")" && pwd)"
[[ $EUID == 0 ]] || { echo '系统安装使用 sudo'; exit 2; }
read -r kind key _ < "$pub"
[[ $kind == ssh-ed25519 ]] || { echo '发布使用独立的 ed25519 公钥'; exit 2; }
ssh-keygen -lf "$pub"
apt-get update
apt-get install -y caddy openssh-server python3
if ! id bnu-publish >/dev/null 2>&1; then
  useradd --system --home-dir /srv/bnu --no-create-home --shell /bin/sh --user-group bnu-publish
fi
install -d -m 0755 -o bnu-publish -g bnu-publish /srv/bnu
install -d -m 0755 /etc/bnu /usr/local/lib/bnu /run/sshd
printf 'restrict %s %s\n' "$kind" "$key" > /etc/bnu/authorized_keys
chmod 0644 /etc/bnu/authorized_keys
install -m 0644 "$dir/receive.py" /usr/local/lib/bnu/receive.py
install -m 0644 "$dir/sshd_config" /etc/bnu/sshd_config
install -m 0644 "$dir/bnu-sshd.service" /etc/systemd/system/bnu-sshd.service
/usr/sbin/sshd -t -f /etc/bnu/sshd_config
systemctl daemon-reload
systemctl enable bnu-sshd
systemctl restart bnu-sshd

sed "s|__SITE__|$site|" "$dir/Caddyfile" > /etc/caddy/bnu.caddy
if ! grep -Fqx 'import /etc/caddy/bnu.caddy' /etc/caddy/Caddyfile; then
  printf '\nimport /etc/caddy/bnu.caddy\n' >> /etc/caddy/Caddyfile
fi
caddy validate --config /etc/caddy/Caddyfile
systemctl enable --now caddy
systemctl reload caddy

printf '\nBNU_SITE_URL=%s\n' "$site"
awk -v host="$host" '{print "BNU_KNOWN_HOSTS=[" host "]:2222 " $1 " " $2}' /etc/ssh/ssh_host_ed25519_key.pub
