#!/usr/bin/env bash
# Only the installed receiver runs on the server. Git contains static site snapshots.
set -euo pipefail
receiver="$(cd "$(dirname "$0")" && pwd)/receive.py"
root=${1:-/srv/bnu}
export GIT_DIR="${2:-/var/lib/bnu-sync/site.git}"
refs=$(git ls-remote --heads origin 'refs/heads/bnu-site' 'refs/heads/bnu-site-*')

# Site branches can have unrelated histories but reuse the same large GLBs.
# Fetch commit and tree first, then let Git request only blobs missing locally.
site_git() {
  git -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none "$@"
}

sync_project() {
  local key="$1" branch="$2" current="$3" snapshot remote deployed
  remote=$(awk -v ref="refs/heads/$branch" '$2==ref {print $1}' <<< "$refs")
  if [[ -z $remote ]]; then
    echo "等待首次发布 $key · $branch" >&2
    [[ $key != main ]] || return 1
    return 0
  fi
  deployed="refs/bnu-live/$key"
  if [[ -e "$current/scene.json" && $(git rev-parse --verify -q "$deployed") == "$remote" ]]; then
    return 0
  fi
  site_git fetch --quiet --no-tags --depth=1 --filter=blob:none origin "refs/heads/$branch" || return 1
  snapshot=$(git rev-parse FETCH_HEAD) || return 1
  if [[ ! -e "$current/scene.json" ]] || ! site_git show "$snapshot:scene.json" | cmp -s - "$current/scene.json"; then
    site_git archive --format=tar.gz "$snapshot" |
      SSH_ORIGINAL_COMMAND=publish /usr/bin/python3 -I "$receiver" "$root" "$key" || return 1
  fi
  git update-ref "$deployed" "$snapshot"
}

sync_project main bnu-site "$root/current"
projects=$(/usr/bin/python3 -I "$receiver" "$root" --list)
result=0
while read -r key; do
  [[ -n "$key" ]] || continue
  sync_project "$key" "bnu-site-$key" "$root/projects/$key/current" || result=1
done <<< "$projects"
exit "$result"
