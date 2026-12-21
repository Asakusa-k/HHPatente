# Production server

H&H Patente's own Contabo VPS: **169.58.127.143** (Ubuntu 24.04, 4 vCPU, 8 GB). SSH with a key
only: `ssh root@169.58.127.143`. Firewall (ufw) allows 22, 80 and 443; security updates install
automatically.

| Address                   | What                                        |
| ------------------------- | ------------------------------------------- |
| https://api.hhpatente.com | API (`apps/api`)                            |
| https://app.hhpatente.com | Web dashboard (`apps/dashboard`, static)    |
| https://hhpatente.com     | Website, still on Hostinger (see CLAUDE.md) |

DNS lives at Hostinger (`hostinger dns records list hhpatente.com`).

## Layout on the server

Everything is in `/opt/hhpatente` (a copy of the repo without `node_modules`, `.git` or the mobile
app). The stack is `deploy/docker-compose.yml`: Postgres 18, the API image (`deploy/Dockerfile.api`)
and Caddy, which serves HTTPS and renews certificates itself (`deploy/Caddyfile`).

Only on the server, never in git: `deploy/.env` (Postgres password), `deploy/api.env` (API
secrets, see `deploy/api.env.example`), `deploy/storage/` (question images, Ministry PDFs and lesson videos, see `docs/lecture-videos.md`),
`deploy/dashboard/` (built dashboard) and `backups/`.

## Deploying changes

From the repo root on the Mac:

```bash
# 1. Copy the code (same excludes as the first deploy)
rsync -az --delete --exclude node_modules --exclude .git --exclude .turbo --exclude dist \
  --exclude build --exclude .react-router --exclude '.env' --exclude '.env.*' \
  --include '.env.example' --exclude reference --exclude graphify-out --exclude apps/mobile \
  --exclude apps/api/storage --exclude deploy/api.env --exclude deploy/.env \
  --exclude deploy/storage --exclude deploy/dashboard --exclude deploy/backups \
  --exclude .DS_Store ./ root@169.58.127.143:/opt/hhpatente/

# 2. API: rebuild, migrate, restart
ssh root@169.58.127.143 'cd /opt/hhpatente/deploy && docker compose build api \
  && docker compose run --rm -T api node --import tsx src/db/migrate.ts \
  && docker compose up -d api'

# 3. Dashboard: build against the live API, pre-compress and upload (safe order)
sh deploy/deploy-dashboard.sh
```

Old hashed files pile up in `deploy/dashboard/static`; clearing files older than a month now and
then is safe (`find /opt/hhpatente/deploy/dashboard/static -mtime +30 -delete`).

Other one-off jobs run the same way, e.g. lessons:
`docker compose run --rm -T api node --import tsx src/import/lessons.ts`, or making an admin:
`docker compose run --rm -T api node --import tsx src/scripts/make-admin.ts <email>`.

## Backups

`deploy/backup.sh` runs every night at 03:30 from root's crontab:

```
30 3 * * * /opt/hhpatente/deploy/backup.sh >> /opt/hhpatente/deploy/backups/backup.log 2>&1
```

It keeps 14 days of `pg_dump` files in `/opt/hhpatente/deploy/backups` (excluded from the
deploy rsync, so deploys never delete them) and checks each dump with `pg_restore --list`
before keeping it. `backup.log` has one line per run. Restore with
`docker compose exec -T postgres pg_restore -U hhpatente -d hhpatente --clean < <file>`.

The backups stay on the same server, so they do not survive losing the server itself. The
dumps hold learners' accounts: keep them out of git, shared folders and personal machines.
