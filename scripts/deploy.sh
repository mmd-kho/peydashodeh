#!/bin/bash
# Deploys Peydashodeh to Vercel (permanent hosting).
# Auth (one of the two):
#   VERCEL_TOKEN — Vercel access token (from vercel.com/account/tokens), OR
#   already logged-in CLI (run: bunx vercel login  first)
# Optional env vars:
#   VERCEL_SCOPE — Vercel team/user name or id (defaults to personal account)
# NOTE: database schema + seed data are already set up directly on Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -n "${VERCEL_TOKEN:-}" ]; then
  AUTH=(--token "$VERCEL_TOKEN")
else
  AUTH=()
  echo "==> No VERCEL_TOKEN given; using the logged-in vercel CLI."
fi

# Recover from an interrupted previous run (schema may have stayed flipped)
if [ -f prisma/schema.sqlite.bak ]; then
  mv prisma/schema.sqlite.bak prisma/schema.prisma
fi

echo "==> [1/2] Switching Prisma provider to postgres and generating client"
cp prisma/schema.prisma prisma/schema.sqlite.bak
sed -i 's/provider = "sqlite"/provider = "postgresql"/' prisma/schema.prisma
trap 'mv prisma/schema.sqlite.bak prisma/schema.prisma' EXIT

bunx prisma generate

# Resolve the vercel binary: prefer a global install, fall back to bunx.
if command -v vercel >/dev/null 2>&1; then
  VCMD=(vercel)
else
  VCMD=(bunx vercel)
fi

echo "==> [2/2] Deploying to Vercel"
"${VCMD[@]}" deploy --prod --yes "${AUTH[@]}" \
  ${VERCEL_SCOPE:+--scope "$VERCEL_SCOPE"}

echo "==> Done. Permanent URL is printed above."
