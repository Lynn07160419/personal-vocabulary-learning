#!/bin/bash
set -euo pipefail
release=/var/www/shuaci/releases/20261123-v4-account-cn
archive=/var/backups/shuaci-release-20261123-v4-account-cn.tar.gz
backup=/var/backups/shuaci-account-cn-20261123
expected=007290d787401b7f36acc91e596264014bca827bf5df9c1044e11af2c6b00499
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
previous=$(readlink -f /var/www/shuaci/current)
[ "$previous" = /var/www/shuaci/releases/20261123-v3-account ]
[ -s /var/lib/shuaci/notebook.sqlite ]
install -d -m 700 "$backup"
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
folder=pathlib.Path('/var/backups/shuaci-account-cn-20261123')
c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite');target=folder/'cet-at-switch.sqlite';assert not target.exists()
b=sqlite3.connect(target);c.backup(b);assert b.execute('PRAGMA integrity_check').fetchone()[0]=='ok';b.close();os.chmod(target,0o600)
result={}
for table in ['notebook','cet_state']:
 revision,payload=c.execute('SELECT revision,payload FROM '+table).fetchone();result[table]={'revision':revision,'sha256':hashlib.sha256(payload.encode()).hexdigest()}
(folder/'at-switch.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));c.close()
PY
rollback(){
 trap - ERR
 systemctl stop shuaci || true
 ln -sfn "$previous" /var/www/shuaci/current
 systemctl start shuaci
 printf 'Previous account release restored; latest data preserved.\n' >&2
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
before=json.loads(pathlib.Path('/var/backups/shuaci-account-cn-20261123/at-switch.json').read_text());c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite');assert c.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
for table,old in before.items():
 revision,payload=c.execute('SELECT revision,payload FROM '+table).fetchone();assert revision>=old['revision']
 print(json.dumps({'table':table,'revision':revision,'unchanged':hashlib.sha256(payload.encode()).hexdigest()==old['sha256']}))
c.close()
PY
trap - ERR
systemctl show shuaci --property=ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
