#!/bin/bash
# Update only the medical vocabulary app; never replace the live SQLite database.
# Usage: deploy-course-roots-20261214.sh <git-commit> <bundle-sha256> <build-sha256>
set -euo pipefail
umask 077
commit=${1:?commit required}; bundle_sha=${2:?bundle SHA required}; build_sha=${3:?build SHA required}
[[ "$commit" =~ ^[a-f0-9]{40}$ && "$bundle_sha" =~ ^[a-f0-9]{64}$ && "$build_sha" =~ ^[a-f0-9]{64}$ ]]
backup=/var/backups/vocabulary-course-roots-20261214
current=/var/www/personal-vocabulary-learning
stage=/var/www/personal-vocabulary-course-roots-20261214
previous=/var/www/personal-vocabulary-before-course-roots-20261214
failed=/var/www/personal-vocabulary-failed-course-roots-20261214
bundle=$backup/source.bundle; build=$backup/next-build.tar.gz
[ -s "$backup/initial.sqlite" ] && [ -s /var/lib/personal-vocabulary-learning/app.sqlite ]
[ "$(sha256sum "$bundle" | cut -d' ' -f1)" = "$bundle_sha" ]
[ "$(sha256sum "$build" | cut -d' ' -f1)" = "$build_sha" ]
[ "$(git -C "$current" rev-parse HEAD)" = 2db3b41922140bb3ff2d4f2da311a4dced894631 ] || { echo 'Unexpected current code revision' >&2; exit 1; }
[ -z "$(git -C "$current" status --porcelain)" ]
[ ! -e "$stage" ] && [ ! -e "$previous" ] && [ ! -e "$failed" ]
[ "$(sha256sum "$current/package-lock.json" | cut -d' ' -f1)" = "$(git -C "$current" show HEAD:package-lock.json | sha256sum | cut -d' ' -f1)" ]
! curl --max-time 2 -fsS http://127.0.0.1:3199/api/health >/dev/null 2>&1

git clone -q -b main "$bundle" "$stage"
[ "$(git -C "$stage" rev-parse HEAD)" = "$commit" ]
git -C "$stage" remote set-url origin https://github.com/Lynn07160419/personal-vocabulary-learning.git
cmp "$stage/package-lock.json" "$current/package-lock.json"
tar -xzf "$build" -C "$stage"
cp -an "$current/.next/static/." "$stage/.next/static/"
dependencies=$(readlink -f "$current/node_modules")
[ -d "$dependencies" ]
ln -s "$dependencies" "$stage/node_modules"
# git clone respects the restrictive backup umask; the unprivileged service
# needs to traverse the staged source and read its built assets.
find "$stage" -path "$stage/.git" -prune -o -type d -exec chmod a+rx {} +
find "$stage" -path "$stage/.git" -prune -o -type f -exec chmod a+r {} +
chown -R personal-vocabulary:personal-vocabulary "$stage/.next"

# Verify the Linux build against an isolated database with hard resource caps.
qa=/var/lib/personal-vocabulary-learning/verification/course-roots-20261214
[ ! -e "$qa" ]; install -d -o personal-vocabulary -g personal-vocabulary -m 700 "$qa"
systemd-run --quiet --unit=pvl-course-roots-verification --uid=personal-vocabulary --gid=personal-vocabulary \
 --working-directory="$stage" --property=MemoryMax=220M --property=CPUQuota=50% \
 --setenv=APP_DATA_DIR="$qa" --setenv=APP_ORIGIN=http://127.0.0.1:3199 \
 --setenv=PUBLIC_SHARED_MODE=1 --setenv=ALLOW_LOCAL_HTTP=1 --setenv=PORT=3199 \
 /usr/bin/node --max-old-space-size=112 scripts/start-server.mjs
qa_cleanup(){ systemctl stop pvl-course-roots-verification 2>/dev/null || true; }
trap qa_cleanup EXIT
ready=0
for n in $(seq 1 25); do
 if curl --fail --max-time 2 -s http://127.0.0.1:3199/api/health >/dev/null; then ready=1;break;fi
 sleep 1
done
[ "$ready" = 1 ]
curl --fail --max-time 5 -s http://127.0.0.1:3199/roots > "$backup/linux-qa-roots.html"
curl --fail --max-time 5 -s http://127.0.0.1:3199/api/roots > "$backup/linux-qa-state.json"
python3 - "$backup/linux-qa-roots.html" "$backup/linux-qa-state.json" <<'PY'
import json,sys
assert '词根词缀' in open(sys.argv[1]).read()
s=json.load(open(sys.argv[2]));assert s['revision']==0 and not s['state']['events']
print('Linux isolated preview: passed')
PY
for chunk in "$stage"/.next/static/chunks/app/roots/page-*.js; do grep -q 'pulm/o, pulmon/o' "$chunk" && found=1; done
[ "${found:-0}" = 1 ]
qa_cleanup;trap - EXIT

# Only the current app is paused; a consistent latest WAL snapshot is taken
# after it stops. A failed cutover rolls back code, never the database.
old_moved=0;new_moved=0
rollback(){
 trap - ERR
 systemctl stop personal-vocabulary-learning || true
 if [ "$new_moved" = 1 ]; then mv "$current" "$failed";fi
 if [ "$old_moved" = 1 ]; then mv "$previous" "$current";fi
 systemctl start personal-vocabulary-learning || true
 echo 'Code rolled back; live learning database was never replaced.' >&2
 exit 1
}
trap rollback ERR
systemctl stop personal-vocabulary-learning
python3 - "$backup/cutover.sqlite" <<'PY'
import sqlite3,json,sys,os
assert not os.path.exists(sys.argv[1])
a=sqlite3.connect('file:/var/lib/personal-vocabulary-learning/app.sqlite?mode=ro',uri=True);b=sqlite3.connect(sys.argv[1]);a.backup(b)
assert b.execute('pragma integrity_check').fetchone()[0]=='ok'
r,p=b.execute("select revision,payload from roots_notebook where user_id='owner'").fetchone();s=json.loads(p)
print(json.dumps({'cutoverRevision':r,'answers':len(s['events']),'cards':len(s['cards']),'shufflePasses':len(s.get('shufflePasses',{}))}))
b.close();a.close();os.chmod(sys.argv[1],0o600)
PY
mv "$current" "$previous";old_moved=1
mv "$stage" "$current";new_moved=1
systemctl start personal-vocabulary-learning
ready=0
for n in $(seq 1 25); do
 if curl --fail --max-time 2 -s http://127.0.0.1:3100/api/health >/dev/null; then ready=1;break;fi
 sleep 1
done
[ "$ready" = 1 ]
curl --fail --max-time 5 -s http://127.0.0.1:3100/roots > "$backup/production-roots.html"
# The new catalog must still accept the live learning record through the real API.
curl --fail --max-time 10 -s http://127.0.0.1:3100/api/roots > "$backup/production-state.json"
python3 - "$backup/production-state.json" <<'PY2'
import json,sys
d=json.load(open(sys.argv[1]));assert d['revision']>0 and len(d['state']['events'])>0
print(json.dumps({'apiRevision':d['revision'],'apiAnswers':len(d['state']['events']),'apiCards':len(d['state']['cards'])}))
PY2
python3 - "$backup/cutover.sqlite" "$backup/verification.json" <<'PY'
import sqlite3,json,sys,os,hashlib
old=sqlite3.connect('file:'+sys.argv[1]+'?mode=ro',uri=True)
new=sqlite3.connect('file:/var/lib/personal-vocabulary-learning/app.sqlite?mode=ro',uri=True);new.execute('begin')
assert new.execute('pragma integrity_check').fetchone()[0]=='ok'
a,pa=old.execute("select revision,payload from roots_notebook where user_id='owner'").fetchone()
b,pb=new.execute("select revision,payload from roots_notebook where user_id='owner'").fetchone();x,y=json.loads(pa),json.loads(pb)
assert b>=a
ids={e['id'] for e in x['events']};assert [e for e in y['events'] if e['id'] in ids]==x['events']
changed={e['itemId']+'::'+e['skill'] for e in y['events'] if e['id'] not in ids}
assert all(y['cards'].get(k)==v for k,v in x['cards'].items() if k not in changed)
assert set(x.get('shufflePasses',{}))<=set(y.get('shufflePasses',{}))
assert old.execute("select payload from notebook where user_id='owner'").fetchone()==new.execute("select payload from notebook where user_id='owner'").fetchone()
assert old.execute('select * from owner').fetchall()==new.execute('select * from owner').fetchall()
report={'passed':True,'oldRevision':a,'newRevision':b,'preservedAnswers':len(x['events']),'currentAnswers':len(y['events']),'preservedCards':len(x['cards']),'currentCards':len(y['cards']),'shufflePasses':len(y.get('shufflePasses',{})),'payloadUnchanged':pa==pb,'oldPayloadSha256':hashlib.sha256(pa.encode()).hexdigest()}
open(sys.argv[2],'w').write(json.dumps(report,indent=2)+'\n');os.chmod(sys.argv[2],0o600);print(json.dumps(report))
new.close();old.close()
PY
trap - ERR
systemctl show personal-vocabulary-learning --property=ActiveState,MainPID,NRestarts
