#!/bin/bash
set -euo pipefail
release=/var/www/shuaci/releases/20261123-v3-account
archive=/var/backups/shuaci-release-20261123-v3-account.tar.gz
backup=/var/backups/shuaci-account-20261123
expected=09ebe0030c3fcec0baf462e846b148c939359cf41ecb5e081ae4b00a1039f454
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
previous=$(readlink -f /var/www/shuaci/current)
[ "$previous" = /var/www/shuaci/releases/20261123-v2-light ]
[ -s /var/lib/shuaci/notebook.sqlite ]
install -d -m 755 "$release"
tar -xzf "$archive" -C "$release"
# Retain hashed chunks that already-open learning tabs may still request.
cp -an "$previous/.next/static/." "$release/.next/static/"
chown -R root:root "$release"
systemctl show shuaci --property=ActiveState,MainPID,MemoryCurrent,NRestarts > "$backup/service-before.txt"
cp /etc/systemd/system/shuaci.service "$backup/shuaci.service"
systemctl stop shuaci
python3 - <<'PY'
import sqlite3,pathlib,json,hashlib,os
folder=pathlib.Path('/var/backups/shuaci-account-20261123')
c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite');target=folder/'cet-at-switch.sqlite';assert not target.exists()
b=sqlite3.connect(target);c.backup(b);assert b.execute('PRAGMA integrity_check').fetchone()[0]=='ok';b.close();os.chmod(target,0o600)
result={}
for table in ['notebook','cet_state']:
 revision,payload=c.execute('SELECT revision,payload FROM '+table).fetchone();result[table]={'revision':revision,'sha256':hashlib.sha256(payload.encode()).hexdigest()}
(folder/'at-switch.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));c.close()
PY
rollback(){
 trap - ERR
 configured=$(python3 - <<'PY'
import sqlite3
c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite')
print(c.execute('SELECT count(*) FROM auth_owner').fetchone()[0] if c.execute("SELECT name FROM sqlite_master WHERE name='auth_owner'").fetchone() else 0)
PY
)
 if [ "$configured" = 0 ]; then
  systemctl stop shuaci || true
  ln -sfn "$previous" /var/www/shuaci/current
  systemctl start shuaci
  printf 'Code restored to previous release; learning database retained.\n' >&2
 else
  printf 'Account already configured; do not restore legacy authentication. Investigate current release.\n' >&2
 fi
 exit 1
}
trap rollback ERR
ln -sfn "$release" /var/www/shuaci/current
systemctl start shuaci
status=000
for n in $(seq 1 10); do
 status=$(curl --max-time 3 -s -o /dev/null -w '%{http_code}' -H 'Host: 39.96.206.228' http://127.0.0.1:3216/words/api/cet || true)
 [ "$status" = 401 ] && break
 sleep 1
done
[ "$status" = 401 ]
curl --fail --max-time 5 -s -H 'Host: 39.96.206.228' http://127.0.0.1:3216/words/api/auth/status
python3 - <<'PY'
import sqlite3,json,pathlib,hashlib
before=json.loads(pathlib.Path('/var/backups/shuaci-account-20261123/at-switch.json').read_text());c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite');assert c.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
for table,old in before.items():
 revision,payload=c.execute('SELECT revision,payload FROM '+table).fetchone();assert revision>=old['revision']
 print(json.dumps({'table':table,'revision':revision,'unchanged':hashlib.sha256(payload.encode()).hexdigest()==old['sha256']}))
c.close()
PY
trap - ERR
systemctl show shuaci --property=ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
