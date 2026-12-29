#!/bin/bash
# Create a new account on the live platform and make it an admin.
#   bash deploy/create-admin.sh someone@example.com ["Display name"]
# Asks for the password (hidden). It goes only to the API over HTTPS: it is never printed,
# saved, or put in a command line. Refuses an email that already has an account.
set -euo pipefail

API_URL="${API_URL:-https://api.hhpatente.com}"
APP_URL="${APP_URL:-https://app.hhpatente.com}"
SERVER="${SERVER:-root@169.58.127.143}"

email=$(printf '%s' "${1:-}" | tr '[:upper:]' '[:lower:]')
name="${2:-H&H Admin}"
if ! [[ "$email" =~ ^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+$ ]]; then
  echo "Usage: bash deploy/create-admin.sh <email> [name]" >&2
  exit 1
fi

echo "New admin account: $email"
read -r -s -p "Choose a password (at least 12 characters, nothing shows while you type): " password
echo
read -r -s -p "Type it again: " again
echo
if [ "$password" != "$again" ]; then
  echo "The two passwords are different. Nothing was created." >&2
  exit 1
fi
if [ "${#password}" -lt 12 ]; then
  echo "Too short: use at least 12 characters. Nothing was created." >&2
  exit 1
fi

# The response holds a session token, so only the status and the error message are kept.
result=$(printf '%s' "$password" |
  python3 -c 'import json, sys
print(json.dumps({"email": sys.argv[1], "name": sys.argv[2], "password": sys.stdin.read(), "preferredLocale": "en"}))' "$email" "$name" |
  curl -sS -m 30 -w '\n%{http_code}' -H 'Content-Type: application/json' -H "Origin: $APP_URL" \
    --data-binary @- "$API_URL/api/auth/sign-up/email" |
  python3 -c 'import json, sys
body, _, status = sys.stdin.read().rpartition("\n")
try: message = json.loads(body).get("message") or ""
except Exception: message = ""
print(status, message)')
unset password again

if [ "${result%% *}" != "200" ]; then
  echo "The account was not created: $result" >&2
  exit 1
fi
echo "Account created. Making it an admin..."

out=$(ssh -o ConnectTimeout=20 "$SERVER" "cd /opt/hhpatente/deploy && docker compose run --rm -T api \
  node --import tsx src/scripts/make-admin.ts '$email'" </dev/null 2>/dev/null) || true
if [[ "$out" != *"is now an admin"* ]]; then
  echo "The account exists but is NOT an admin yet. Another admin can change its role on the Users page." >&2
  exit 1
fi
echo "Done. Sign in at $APP_URL with $email"
