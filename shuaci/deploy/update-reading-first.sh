#!/bin/bash
set -euo pipefail
release=/var/www/shuaci/releases/20261123-v6-reading-first
archive=/var/backups/shuaci-release-20261123-v6-reading-first.tar.gz
backup=/var/backups/shuaci-reading-first-20261123
expected=7a58d61db4028149a01fd8b96cfb90524912188ed94f5159bdb3452a78403e54
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
previous=$(readlink -f /var/www/shuaci/current)
[ "$previous" = /var/www/shuaci/releases/20261123-v5-ime ]
[ -s /var/lib/shuaci/notebook.sqlite ]
install -d -m 700 "$backup"
install -d -m 755 "$release"
tar -xzf "$archive" -C "$release"
# Retain hashed chunks that already-open learning tabs may still request.
cp -an "$previous/.next/static/." "$release/.next/static/"
chown -R root:root "$release"
systemctl show shuaci --property=ActiveState,MainPID,MemoryCurrent,NRestarts > "$backup/service-before.txt"
cp /etc/systemd/system/shuaci.service "$backup/shuaci.service"
rollback(){
 trap - ERR
 systemctl stop shuaci || true
 ln -sfn "$previous" /var/www/shuaci/current
 systemctl start shuaci
 printf 'Previous account release restored; latest data preserved.\n' >&2
 exit 1
}
trap rollback ERR
systemctl stop shuaci
python3 - <<'PY'
import sqlite3,pathlib,json,hashlib,os
folder=pathlib.Path('/var/backups/shuaci-reading-first-20261123')
c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite');target=folder/'cet-at-switch.sqlite';assert not target.exists()
b=sqlite3.connect(target);c.backup(b);assert b.execute('PRAGMA integrity_check').fetchone()[0]=='ok';b.close();os.chmod(target,0o600)
result={}
for table in ['notebook','cet_state']:
 revision,payload=c.execute('SELECT revision,payload FROM '+table).fetchone();result[table]={'revision':revision,'sha256':hashlib.sha256(payload.encode()).hexdigest()}
(folder/'at-switch.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2))
# The user explicitly asked to clear these seven initial diagnostic answers.
revision,payload=c.execute('SELECT revision,payload FROM cet_state WHERE id=1').fetchone();state=json.loads(payload)
assert len(state['events'])==7 and len(state['cards'])==7, 'Study records changed; no reset performed'
assert len(state['sessions'])==1 and state['sessions'][0]['kind']=='diagnostic'
assert all(e['sessionId']==state['sessions'][0]['id'] and e['kind']=='diagnostic' for e in state['events'])
import uuid
state['events']=[];state['cards']={};state['sessions']=[];state['operations']=[];state['epoch']=str(uuid.uuid4())
c.execute('UPDATE cet_state SET revision=revision+1,payload=? WHERE id=1',(json.dumps(state,ensure_ascii=False,separators=(',',':')),));c.commit()
print(json.dumps({'clearedDiagnosticAnswers':7,'remainingAnswers':0,'settingsAndAccountPreserved':True}))
c.close()
PY
ln -sfn "$release" /var/www/shuaci/current
cd "$release"
runuser -u shuaci -- env SHUACI_DATA_DIR=/var/lib/shuaci node --max-old-space-size=64 deploy/migrate-reading-first.cjs > "$backup/migration-result.json"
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
before=json.loads(pathlib.Path('/var/backups/shuaci-reading-first-20261123/at-switch.json').read_text());c=sqlite3.connect('/var/lib/shuaci/notebook.sqlite');assert c.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
for table,old in before.items():
 revision,payload=c.execute('SELECT revision,payload FROM '+table).fetchone();assert revision>=old['revision']
 if table=='notebook': assert hashlib.sha256(payload.encode()).hexdigest()==old['sha256']
 else:
  current=json.loads(payload);previous=json.loads(sqlite3.connect('/var/backups/shuaci-reading-first-20261123/cet-at-switch.sqlite').execute('SELECT payload FROM cet_state').fetchone()[0])
  for key in ['settings','focusWordIds','confusionGroups','planVersion','appliedProposals']: assert current[key]==previous[key]
  print(json.dumps({'remainingAnswers':len(current['events']),'remainingSessions':len(current['sessions'])}))
 print(json.dumps({'table':table,'revision':revision,'unchanged':hashlib.sha256(payload.encode()).hexdigest()==old['sha256']}))
c.close()
PY
trap - ERR
systemctl show shuaci --property=ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
