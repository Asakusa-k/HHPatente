#!/bin/sh
# Build the web dashboard against the live API and upload it to the server. Run from the repo
# root: sh deploy/deploy-dashboard.sh
set -eu

# Never deploy code that fails lint, type checks or tests.
pnpm check >/dev/null || { echo "pnpm check failed: not deploying." >&2; exit 1; }
SERVER=root@169.58.127.143
OUT=apps/dashboard/build/client

rm -rf apps/dashboard/build
# RevenueCat Web Billing *public* key (safe in the browser). This is the sandbox key: purchases
# use Stripe test cards. Swap in the production key once the Stripe account is live.
RC_WEB_KEY=rcb_sb_AIzwWocDYZunGkxOdTYnObkUh

VITE_API_URL=https://api.hhpatente.com VITE_REVENUECAT_WEB_API_KEY=$RC_WEB_KEY \
  pnpm --filter @hhpatente/dashboard build

# Compressed copies for Caddy's `precompressed` (nothing is compressed on the fly).
find "$OUT/static" -type f \( -name '*.js' -o -name '*.css' \) | while read -r f; do
  gzip -9 -k -f "$f"
  zstd -19 -q -f "$f" -o "$f.zst"
done

# Hashed files first and without --delete (open tabs still need the old ones), the page last.
rsync -az --exclude index.html "$OUT/" "$SERVER:/opt/hhpatente/deploy/dashboard/"
rsync -az "$OUT/index.html" "$SERVER:/opt/hhpatente/deploy/dashboard/"
echo "Dashboard deployed."
