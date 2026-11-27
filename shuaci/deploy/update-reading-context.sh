#!/bin/bash
# Usage: bash update-reading-context.sh <release-archive-sha256>
# Updates code only. The live database is never replaced.
set -euo pipefail
umask 077
release=/var/www/shuaci/releases/20261127-v12-reading-context
archive=/var/backups/shuaci-release-20261127-v12-reading-context.tar.gz
backup=/var/backups/shuaci-reading-context-20261127
expected=${1:?Archive SHA256 required}
[[ "$expected" =~ ^[a-f0-9]{64}$ ]]
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
previous=$(readlink -f /var/www/shuaci/current)
[ "$previous" = /var/www/shuaci/releases/20261127-v11-notes-context ]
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
cp /etc/systemd/system/shuaci.service "$backup/shuaci.service"
cp /etc/shuaci/env "$backup/shuaci.env"
cp /var/lib/shuaci/tokenhub-private.json "$backup/tokenhub-private.json"
systemctl show shuaci personal-vocabulary-learning nginx --property=Id,ActiveState,MainPID,MemoryCurrent,NRestarts > "$backup/services-before.txt"
rollback(){
 trap - ERR
 systemctl stop shuaci || true
 ln -s "$previous" /var/www/shuaci/current.rollback-v12
 mv -Tf /var/www/shuaci/current.rollback-v12 /var/www/shuaci/current
 systemctl start shuaci
 printf 'Rolled back code; the latest database remains in place.\n' >&2
 exit 1
}
trap rollback ERR
# Wait for the running process to finish before taking the final consistent snapshot.
systemctl stop shuaci
python3 "$backup/progress-snapshot.py" snapshot "$backup/cet-at-switch.sqlite"
ln -s "$release" /var/www/shuaci/current.next-v12
mv -Tf /var/www/shuaci/current.next-v12 /var/www/shuaci/current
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
trap - ERR
systemctl show shuaci personal-vocabulary-learning nginx --property=Id,ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
