#!/bin/bash
# Usage: bash update-response-speed.sh <release-archive-sha256>
# Updates code only. The live database is never replaced.
set -euo pipefail
umask 077
release=/var/www/shuaci/releases/20261201-v16-response-speed
archive=/var/backups/shuaci-release-20261201-v16-response-speed.tar.gz
backup=/var/backups/shuaci-response-speed-20261201
expected=${1:?Archive SHA256 required}
[[ "$expected" =~ ^[a-f0-9]{64}$ ]]
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
previous=$(readlink -f /var/www/shuaci/current)
[ "$previous" = /var/www/shuaci/releases/20261130-v15-coach-context ]
[ -s /var/lib/shuaci/notebook.sqlite ]
[ -s "$backup/cet-initial.sqlite" ]
[ ! -e "$release" ]
install -d -m 755 "$release"
tar -xzf "$archive" -C "$release"
cp -an "$previous/.next/static/." "$release/.next/static/"
chown -R root:root "$release"
find "$release" -type d -exec chmod 755 {} +
find "$release" -type f -exec chmod 644 {} +
tar -czf "$backup/code-before.tar.gz" -C "$previous" .
cp /etc/nginx/snippets/shuaci-proxy.conf "$backup/shuaci-proxy.conf"
cp /etc/systemd/system/shuaci.service "$backup/shuaci.service"
cp /etc/shuaci/env "$backup/shuaci.env"
cp /var/lib/shuaci/tokenhub-private.json "$backup/tokenhub-private.json"
systemctl show shuaci personal-vocabulary-learning nginx --property=Id,ActiveState,MainPID,MemoryCurrent,NRestarts > "$backup/services-before.txt"
service_stopped=0
rollback(){
 trap - ERR
 if [ "$service_stopped" = 1 ]; then
  systemctl stop shuaci || true
  ln -s "$previous" /var/www/shuaci/current.rollback-v16
  mv -Tf /var/www/shuaci/current.rollback-v16 /var/www/shuaci/current
  systemctl start shuaci
 fi
 cp "$backup/shuaci-proxy.conf" /etc/nginx/snippets/shuaci-proxy.conf
 nginx -t && systemctl reload nginx
 printf 'Rolled back code; the latest database remains in place.\n' >&2
 exit 1
}
trap rollback ERR
# Compression is scoped to /words and keeps authorization/cache policy intact.
install -m 644 "$release/deploy/shuaci-compression.conf" /etc/nginx/snippets/shuaci-compression.conf
python3 - <<'PY'
from pathlib import Path
import re
path = Path('/etc/nginx/snippets/shuaci-proxy.conf')
text = path.read_text()
# Older installs already set gzip in this location. Consolidate those directives
# rather than adding duplicate values; every proxy/auth/cache setting stays intact.
text = re.sub(r'^\s*gzip(?:_vary|_min_length|_comp_level|_types)?\s+[^;\n]+;\s*$', '', text, flags=re.M)
text = re.sub(r'^\s*include /etc/nginx/snippets/shuaci-compression\.conf;\s*$', '', text, flags=re.M)
path.write_text(text.rstrip() + '\ninclude /etc/nginx/snippets/shuaci-compression.conf;\n')
PY
nginx -t
# Wait for the running process to finish before taking the final consistent snapshot.
service_stopped=1
systemctl stop shuaci
python3 "$backup/progress-snapshot.py" snapshot "$backup/cet-at-switch.sqlite"
ln -s "$release" /var/www/shuaci/current.next-v16
mv -Tf /var/www/shuaci/current.next-v16 /var/www/shuaci/current
systemctl start shuaci
status=000
for n in $(seq 1 15); do
 status=$(curl --max-time 3 -s -o /dev/null -w '%{http_code}' -H 'Host: 39.96.206.228' http://127.0.0.1:3216/words/api/cet || true)
 [ "$status" = 401 ] && break
 sleep 1
done
[ "$status" = 401 ]
curl --fail --max-time 5 -s -H 'Host: 39.96.206.228' http://127.0.0.1:3216/words/api/auth/status
python3 "$backup/progress-snapshot.py" verify "$backup/cet-at-switch.sqlite"
cmp "$backup/tokenhub-private.json" /var/lib/shuaci/tokenhub-private.json
cmp "$backup/shuaci.env" /etc/shuaci/env
cmp "$backup/shuaci.service" /etc/systemd/system/shuaci.service
systemctl reload nginx
trap - ERR
systemctl show shuaci personal-vocabulary-learning nginx --property=Id,ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
