#!/bin/sh
# Nightly database backup (root's crontab, see docs/deploy.md). Keeps 14 days in
# /opt/hhpatente/deploy/backups, which the deploy rsync excludes so deploys never delete it.
set -eu
umask 077
cd /opt/hhpatente/deploy
mkdir -p backups
file="backups/hhpatente-$(date +%F).dump"
# Dump to a temporary file first so a failed dump never leaves a broken backup behind.
docker compose exec -T postgres pg_dump -U hhpatente -Fc hhpatente > "$file.tmp"
# Check the dump can be read before keeping it.
docker compose exec -T postgres pg_restore --list < "$file.tmp" > /dev/null
mv "$file.tmp" "$file"
find backups -name 'hhpatente-*.dump' -mtime +14 -delete
echo "$(date '+%F %T') ok $file $(du -h "$file" | cut -f1)"
