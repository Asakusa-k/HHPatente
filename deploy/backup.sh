#!/bin/sh
# Daily database backup (cron, see docs/deploy.md). Keeps 14 days in /opt/hhpatente/backups.
set -eu
cd /opt/hhpatente/deploy
mkdir -p ../backups
docker compose exec -T postgres pg_dump -U hhpatente -Fc hhpatente > "../backups/hhpatente-$(date +%F).dump"
find ../backups -name 'hhpatente-*.dump' -mtime +14 -delete
