#!/bin/bash
set -euo pipefail
release=/var/www/shuaci/releases/20261123-v1
archive=/var/backups/shuaci-release-20261123-v1.tar.gz
expected=a14e43c31ef2c7ccb20ab9700aa670b31bcf35a7584e7621c6216e6166d3da83
[ "$(sha256sum "$archive" | cut -d' ' -f1)" = "$expected" ]
install -d -m 755 "$release"
tar -xzf "$archive" -C "$release"
ln -s /var/www/shuaci/runtime/node_modules "$release/node_modules"
chown -R root:root "$release"
chown -R shuaci:shuaci /var/lib/shuaci
chmod 700 /var/lib/shuaci
chmod 600 /var/lib/shuaci/*
ln -s "$release" /var/www/shuaci/current
install -d -m 700 /etc/shuaci
cat > /etc/shuaci/env <<'ENV'
NODE_ENV=production
NODE_OPTIONS=--max-old-space-size=160
NEXT_TELEMETRY_DISABLED=1
NEXT_PUBLIC_BASE_PATH=/words
SHUACI_ORIGIN=https://39.96.206.228
SHUACI_DATA_DIR=/var/lib/shuaci
SHUACI_AUTH_REQUIRED=1
ENV
chmod 600 /etc/shuaci/env
cat > /etc/systemd/system/shuaci.service <<'UNIT'
[Unit]
Description=Personal vocabulary learning and CET-6
After=network.target
[Service]
Type=simple
User=shuaci
Group=shuaci
WorkingDirectory=/var/www/shuaci/current
EnvironmentFile=/etc/shuaci/env
ExecStartPre=/usr/bin/test -s /var/lib/shuaci/notebook.sqlite
ExecStartPre=/usr/bin/test -s /var/lib/shuaci/auth-private.json
ExecStart=/usr/bin/node /var/www/shuaci/current/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3216
Restart=on-failure
RestartSec=5
UMask=0077
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/lib/shuaci
MemoryHigh=192M
MemoryMax=256M
CPUQuota=70%
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now shuaci
for n in $(seq 1 30); do
  status=$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: 39.96.206.228' http://127.0.0.1:3216/words/api/cet || true)
  if [ "$status" = 401 ]; then break; fi
  sleep 1
done
[ "$status" = 401 ] || { journalctl -u shuaci -n 15 --no-pager; exit 1; }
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
if line not in s:p.write_text(s.replace('    location / {',line+'\n    location / {',1))
PY
nginx -t
systemctl reload nginx
systemctl show shuaci --property=ActiveState,SubState,MainPID,MemoryCurrent,NRestarts
printf 'HTTPS route enabled; personal API requires login.\n'
