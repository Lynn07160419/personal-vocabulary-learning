#!/bin/bash
# Updates code only. Latest database is backed up but never replaced.
set -euo pipefail
umask 077
release=/var/www/shuaci/releases/20261208-v20-paper2-priority
archive=/var/backups/shuaci-release-20261208-v20-paper2-priority.tar.gz
backup=/var/backups/shuaci-paper2-priority-20261208
qa=/var/lib/shuaci/verification/paper2-priority-20261208
expected=${1:?Archive SHA256 required}
[[ "$expected" =~ ^[a-f0-9]{64}$ ]]
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
previous=$(readlink -f /var/www/shuaci/current)
[ "$previous" = /var/www/shuaci/releases/20261208-v19b-exam-priority ]
[ -s /var/lib/shuaci/notebook.sqlite ]
[ -s "$backup/cet-initial.sqlite" ]
[ ! -e "$release" ]
[ ! -e "$qa" ]
install -d -m 755 "$release"
tar -xzf "$archive" -C "$release"
cp -an "$previous/.next/static/." "$release/.next/static/"
chown -R root:root "$release"
find "$release" -type d -exec chmod 755 {} +
find "$release" -type f -exec chmod 644 {} +

# Smoke test the exact release under a separate OS user and database.
install -d -o shuaci -g shuaci -m 700 "$qa"
systemd-run --unit=shuaci-paper2-priority-qa --property=User=shuaci --property=Group=shuaci \
 --property=WorkingDirectory="$release" --property=MemoryMax=192M \
 --setenv=PORT=3198 --setenv=NEXT_PUBLIC_BASE_PATH=/words \
 --setenv=SHUACI_ORIGIN=http://127.0.0.1:3198 --setenv=SHUACI_DATA_DIR="$qa" \
 /usr/bin/node --max-old-space-size=64 "$release/deploy/runtime.cjs"
qa_cleanup(){ systemctl stop shuaci-paper2-priority-qa.service || true; }
trap qa_cleanup EXIT
for n in $(seq 1 30); do
 if curl --fail --max-time 2 -s http://127.0.0.1:3198/words/cet > /dev/null; then break; fi
 sleep 1
done
curl --fail --max-time 5 -s http://127.0.0.1:3198/words/cet > /dev/null
python3 "$release/deploy/verify-paper2-priority-20261208.py"
qa_cleanup
trap - EXIT

tar -czf "$backup/code-before.tar.gz" -C "$previous" .
cp /etc/systemd/system/shuaci.service "$backup/shuaci.service"
cp /etc/shuaci/env "$backup/shuaci.env"
cp /var/lib/shuaci/tokenhub-private.json "$backup/tokenhub-private.json"
systemctl show shuaci personal-vocabulary-learning nginx --property=Id,ActiveState,MainPID,NRestarts > "$backup/services-before.txt"
rollback(){
 trap - ERR
 systemctl stop shuaci || true
 # Once the new version receives a write, do not downgrade to a schema that
 # cannot read the new scoped events. Keep the live database and new code.
 if [ "$(readlink -f /var/www/shuaci/current)" = "$release" ] && [ -e "$backup/cet-at-switch.sqlite" ] && ! python3 -c 'import sqlite3,sys; a=sqlite3.connect(sys.argv[1]); b=sqlite3.connect(sys.argv[2]); sys.exit(0 if a.execute("select revision from cet_state where id=1").fetchone()==b.execute("select revision from cet_state where id=1").fetchone() else 1)' "$backup/cet-at-switch.sqlite" /var/lib/shuaci/notebook.sqlite; then
  systemctl start shuaci
  printf 'Verification failed after new activity; new code kept to preserve compatibility.\n' >&2
  exit 1
 fi
 ln -s "$previous" /var/www/shuaci/current.rollback-paper2-priority
 mv -Tf /var/www/shuaci/current.rollback-paper2-priority /var/www/shuaci/current
 systemctl start shuaci
 printf 'Rolled back code; the latest database remains in place.\n' >&2
 exit 1
}
trap rollback ERR
# Stop only this app and take a consistent latest snapshot immediately before switching.
systemctl stop shuaci
python3 "$backup/progress-snapshot.py" snapshot "$backup/cet-at-switch.sqlite"
ln -s "$release" /var/www/shuaci/current.next-paper2-priority
mv -Tf /var/www/shuaci/current.next-paper2-priority /var/www/shuaci/current
systemctl start shuaci
status=000
for n in $(seq 1 20); do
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
systemctl show shuaci personal-vocabulary-learning nginx --property=Id,ActiveState,SubState,MainPID,NRestarts
