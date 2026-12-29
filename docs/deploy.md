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
secrets, see `deploy/api.env.example`), `deploy/storage/` (question images, Ministry PDFs and lesson videos),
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

## Question translations

English, Punjabi, Urdu and Hindi for all 16,150 B, C and CQC questions went live on 2026-12-29 from
`apps/api/content/questions/` (importer: `src/import/translations.ts`, about 5 minutes). It only
fills what is missing, so corrections made in the dashboard are kept; `--force` overwrites them.
Pashto is held back until a Pashto speaker has checked it: remove `ps` from the files you upload
(the 15 hand-written questions in `official-b-01` have it). Once the importer is in the API image:
`docker compose run --rm -T api node --import tsx src/import/translations.ts`.

To undo the first import: empty `question_translations` and set `questions.explanation_it` to null
(both were empty before), or restore `backups/before-translations-2026-12-29/`.

## Lesson videos

The instructor's lesson videos (Urdu, Patente B and C) live in `deploy/storage/videos/<licence>/chapter-NN/`
(`NN` = the chapter's position in that licence's syllabus), which the API container sees as
`storage/videos`. After adding, renaming or removing files, register them:

```bash
ssh root@169.58.127.143 'cd /opt/hhpatente/deploy && docker compose run --rm -T api \
  node --import tsx src/import/videos.ts --locale ur'
```

It reads the part order, page numbers and titles from the file names, adds new files, updates
changed ones and drops rows whose file is gone (it refuses to run on an empty folder). Learners
with access to the licence see the videos in the dashboard (Videos, and at the top of each
lesson) and in the app's lesson screen. Files are streamed by the API through links that expire
after a day, so they are never public. Learners' progress (where they stopped, watched parts) is
kept per account in `video_progress`.

New uploads should be made lighter first, the same way as the current files (speech audio is
plenty; it saves learners mobile data). Per file, in a throwaway ffmpeg container:

- usual files (up to ~400 kbit/s): keep the picture, re-encode only the sound:
  `ffmpeg -i in.mp4 -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 64k -ac 1 -movflags +faststart out.mp4`
- heavier files: also `-c:v libx264 -preset veryfast -crf 26 -profile:v high -pix_fmt yuv420p -g 150`
  instead of `-c:v copy`.

Keep the file name, check the length matches, then run the import above. The untouched originals
are in `/opt/hhpatente-video-originals/videos/` (outside the deploy folder, so
deploys never delete them).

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
