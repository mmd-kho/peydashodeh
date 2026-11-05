#!/bin/bash
# Deploys Peydashodeh to Vercel (permanent hosting).
# Requires env vars:
#   VERCEL_TOKEN    — Vercel access token (from vercel.com/account/tokens)
#   SUPABASE_DB_URL — Supavisor transaction-pooler URL (6543, pgbouncer=true)
# Optional env vars:
#   VERCEL_SCOPE    — Vercel team/user name or id (defaults to personal account)
# NOTE: database schema + seed data are already set up directly on Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${VERCEL_TOKEN:?VERCEL_TOKEN is required}"
: "${SUPABASE_DB_URL:?SUPABASE_DB_URL is required}"

# Recover from an interrupted previous run (schema may have stayed flipped)
if [ -f prisma/schema.sqlite.bak ]; then
  mv prisma/schema.sqlite.bak prisma/schema.prisma
fi

echo "==> [1/2] Switching Prisma provider to postgres and generating client"
cp prisma/schema.prisma prisma/schema.sqlite.bak
sed -i 's/provider = "sqlite"/provider = "postgresql"/' prisma/schema.prisma
trap 'mv prisma/schema.sqlite.bak prisma/schema.prisma' EXIT

bunx prisma generate

echo "==> [2/2] Deploying to Vercel"
vercel deploy --prod --yes --token "$VERCEL_TOKEN" \
  ${VERCEL_SCOPE:+--scope "$VERCEL_SCOPE"}

echo "==> Done. Permanent URL is printed above."
