#!/bin/bash
set -euo pipefail
stamp=20261123-shuaci-v1
backup=/var/backups/$stamp
install -d -m 700 "$backup"
for config in /etc/nginx/conf.d/vocabulary.conf /etc/nginx/conf.d/pku-classrooms-https.conf; do
  if [ ! -e "$backup/$(basename "$config")" ]; then cp -p "$config" "$backup/"; fi
done
systemctl show info-hub pku-classrooms personal-vocabulary-learning group-chronicle lynn-portfolio shixian-sync nailong-mahjong random-room --property=Id,MainPID,ActiveState > "$backup/services-before.txt"
python3 - <<'PY'
import sqlite3,pathlib,os,json
folder=pathlib.Path('/var/backups/20261123-shuaci-v1')
p=folder/'medical-before-deployment.sqlite'
if not p.exists():
 src=sqlite3.connect('file:/var/lib/personal-vocabulary-learning/app.sqlite?mode=ro',uri=True)
 dst=sqlite3.connect(p);src.backup(dst);assert dst.execute('pragma integrity_check').fetchone()[0]=='ok';dst.close();src.close();os.chmod(p,0o600)
print('Medical database snapshot verified.')
PY
if [ -e /var/lib/shuaci/notebook.sqlite ]; then
  echo 'Existing shuaci database detected: refusing first-deployment setup.' >&2
  exit 1
fi
id shuaci >/dev/null 2>&1 || useradd --system --home-dir /var/lib/shuaci --shell /usr/sbin/nologin shuaci
install -d -o shuaci -g shuaci -m 700 /var/lib/shuaci
install -d -m 755 /var/www/shuaci/releases /var/www/shuaci/runtime
# All pinned runtime versions were compared with the existing Linux install.
# Independent files protect this release from future medical-app dependency changes.
if [ ! -e /var/www/shuaci/runtime/node_modules ]; then
  cp -a /var/www/personal-vocabulary-learning/node_modules /var/www/shuaci/runtime/node_modules
fi
# The host has less than 200 MiB available and no swap. Disk buffer prevents
# a new Node worker from triggering host-wide OOM; no other application is stopped.
if [ "$(awk '/SwapTotal/{print $2}' /proc/meminfo)" -eq 0 ]; then
  file=/var/lib/shuaci-deploy-buffer.swap
  if [ ! -e "$file" ]; then fallocate -l 512M "$file"; chmod 600 "$file"; mkswap "$file" >/dev/null; fi
  swapon "$file"
  if ! grep -qF "$file " /etc/fstab; then
    cp -p /etc/fstab "$backup/fstab-before"
    printf '%s none swap sw 0 0\n' "$file" >> /etc/fstab
  fi
fi
chmod 600 "$backup"/*
printf 'Prepared isolated runtime, backup, and memory buffer.\n'
free -m
