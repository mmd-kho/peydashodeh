#!/bin/bash
# Deploys Peydashodeh to Vercel (permanent hosting).
# Requires env vars:
#   VERCEL_TOKEN    — Vercel access token (from vercel.com/account/tokens)
#   SUPABASE_DB_URL — Postgres connection string (Supabase → Settings → Database)
# Optional env vars:
#   VERCEL_SCOPE    — Vercel team/user name or id (defaults to personal account)
set -euo pipefail
cd "$(dirname "$0")/.."

: "${VERCEL_TOKEN:?VERCEL_TOKEN is required}"
: "${SUPABASE_DB_URL:?SUPABASE_DB_URL is required}"

echo "==> [1/4] Switching Prisma provider to postgres and generating client"
cp prisma/schema.prisma prisma/schema.sqlite.bak
sed -i 's/provider = "sqlite"/provider = "postgresql"/' prisma/schema.prisma
trap 'mv prisma/schema.sqlite.bak prisma/schema.prisma' EXIT

bunx prisma generate

echo "==> [2/4] Pushing schema to target Postgres"
DATABASE_URL="$SUPABASE_DB_URL" bunx prisma db push --accept-data-loss --skip-generate

echo "==> [3/4] Seeding sample data"
DATABASE_URL="$SUPABASE_DB_URL" bun scripts/seed_postgres.ts

echo "==> [4/4] Deploying to Vercel"
vercel deploy --prod --yes --token "$VERCEL_TOKEN" \
  ${VERCEL_SCOPE:+--scope "$VERCEL_SCOPE"} \
  --env DATABASE_URL="$SUPABASE_DB_URL"

echo "==> Done. Permanent URL is printed above."
