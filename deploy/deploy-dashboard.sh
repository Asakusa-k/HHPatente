#!/bin/sh
# Build the web dashboard against the live API and upload it to the server. Run from the repo
# root: sh deploy/deploy-dashboard.sh
set -eu

# Never deploy code that fails lint, type checks or tests.
pnpm check >/dev/null || { echo "pnpm check failed: not deploying." >&2; exit 1; }
SERVER=root@169.58.127.143
OUT=apps/dashboard/build/client

rm -rf apps/dashboard/build
# No RevenueCat key: online payments are hidden, the admin gives access (docs/payments.md).
VITE_API_URL=https://api.hhpatente.com pnpm --filter @hhpatente/dashboard build

# Compressed copies for Caddy's `precompressed` (nothing is compressed on the fly).
find "$OUT/static" -type f \( -name '*.js' -o -name '*.css' \) | while read -r f; do
  gzip -9 -k -f "$f"
  zstd -19 -q -f "$f" -o "$f.zst"
done

# Hashed files first and without --delete (open tabs still need the old ones), the page last.
rsync -az --exclude index.html "$OUT/" "$SERVER:/opt/hhpatente/deploy/dashboard/"
rsync -az "$OUT/index.html" "$SERVER:/opt/hhpatente/deploy/dashboard/"
echo "Dashboard deployed."
