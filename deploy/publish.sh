#!/usr/bin/env bash
set -euo pipefail

cd /opt/myteacher
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
deployment=/opt/myteacher/.deployment
current="$deployment/current"
service=(systemctl --user --machine=daniel@.host)
mkdir -p "$deployment/releases"
exec 9>"$deployment/publish.lock"
flock -n 9

npm test
NEXT_TELEMETRY_DISABLED=1 npm run build

release=$(mktemp -d "$deployment/releases/release-XXXXXXXX")
cp -a .next node_modules package.json next.config.ts public "$release/"

previous=$(readlink "$current" || :)
link="$deployment/current-${release##*/}"
ln -s "releases/${release##*/}" "$link"
mv -Tf "$link" "$current"

if "${service[@]}" restart myteacher.service &&
  curl -fsS --retry 8 --retry-connrefused --retry-delay 1 --max-time 5 -o /dev/null http://127.0.0.1:3000/; then
  printf 'Публикувана версия: %s\n' "$release"
  exit 0
fi

if [[ -n "$previous" ]]; then
  ln -s "$previous" "$link"
  mv -Tf "$link" "$current"
  "${service[@]}" restart myteacher.service
fi
exit 1
