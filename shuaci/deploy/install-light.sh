#!/bin/bash
set -euo pipefail
release=/var/www/shuaci/releases/20261123-v2-light
archive=/var/backups/shuaci-release-20261123-v2-light.tar.gz
expected=7778c250eeb9305f2e6e16ed4092c877441c285710e245bac770149d0b6627c0
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
[ -s /var/lib/shuaci/notebook.sqlite ]
[ -s /var/lib/shuaci/auth-private.json ]
install -d -m 755 "$release"
tar -xzf "$archive" -C "$release"
chown -R root:root "$release"
systemctl stop shuaci
cp /etc/systemd/system/shuaci.service /var/backups/20261123-shuaci-v1/shuaci-next.service
cp /etc/shuaci/env /var/backups/20261123-shuaci-v1/shuaci-env-before-light
ln -sfn "$release" /var/www/shuaci/current
sed -i 's/^NODE_OPTIONS=.*/NODE_OPTIONS=--max-old-space-size=64/' /etc/shuaci/env
grep -q '^PORT=' /etc/shuaci/env || printf '\nPORT=3216\n' >> /etc/shuaci/env
sed -i -e 's|^ExecStart=.*|ExecStart=/usr/bin/node /var/www/shuaci/current/deploy/runtime.cjs|' -e '/^MemoryHigh=/d' -e 's/^MemoryMax=.*/MemoryMax=192M/' /etc/systemd/system/shuaci.service
systemctl daemon-reload
systemctl start shuaci
status=000
for n in $(seq 1 10); do
  status=$(curl --max-time 5 -s -o /dev/null -w '%{http_code}' -H 'Host: 39.96.206.228' http://127.0.0.1:3216/words/api/cet || true)
  [ "$status" = 401 ] && break
  sleep 1
done
if [ "$status" != 401 ]; then
  systemctl stop shuaci
  printf 'Health check failed; service stopped; routing unchanged.\n' >&2
  exit 1
fi
systemctl enable shuaci
cat > /etc/nginx/snippets/shuaci-proxy.conf <<'NGINX'
proxy_pass http://127.0.0.1:3216;
proxy_http_version 1.1;
proxy_set_header Host $http_host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $remote_addr;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header Connection "";
proxy_cache off;
proxy_buffering off;
proxy_read_timeout 70s;
client_max_body_size 75m;
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types application/json application/javascript text/css image/svg+xml;
NGINX
cat > /etc/nginx/snippets/shuaci-path.conf <<'NGINX'
location = /words { include /etc/nginx/snippets/shuaci-proxy.conf; }
location ^~ /words/ { include /etc/nginx/snippets/shuaci-proxy.conf; }
NGINX
python3 - <<'PY'
from pathlib import Path
p=Path('/etc/nginx/conf.d/pku-classrooms-https.conf');s=p.read_text();line='    include /etc/nginx/snippets/shuaci-path.conf;\n'
if line not in s:
 assert s.count('server {')==1
 p.write_text(s.replace('server {\n','server {\n'+line,1))
p=Path('/etc/nginx/conf.d/vocabulary.conf');s=p.read_text();line='    location = /cet { return 302 https://39.96.206.228/words/cet; }\n'
if line not in s:
 assert '    location / {' in s
 p.write_text(s.replace('    location / {',line+'\n    location / {',1))
PY
nginx -t
systemctl reload nginx
systemctl show shuaci --property=ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
