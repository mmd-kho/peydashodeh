# Final Phase Report — Accounts, Secure Handover, Admin Panel & Cloud Storage

Date: 2026-11-06
Status: ✅ Complete — deployed to https://peydashodeh.vercel.app and verified end-to-end in a real browser (local + production)

## 1. What was built

### Authentication (custom, no third-party SDK)
- `User` model (email unique/lowercase, scrypt password hash `s1$salt$hash`, name, role `user|admin`).
- `Session` model — HttpOnly cookie (`pd_session`) stores a random token; DB stores only its SHA-256. 30-day expiry, SameSite=Lax, Secure in production.
- Pages: `/register`, `/login` (Persian forms, inline validation, `?next=` support), logout via server action in the header user menu.
- Header shows login state: «ورود» button for guests; user menu (name, پنل مدیریت for admins, خروج) for logged-in users.

### Secure follow-up & handover flow (the core of this phase)
- Anonymous visitors submit «این وسیله مال من است» on a listing: name, contact (private), ownership evidence (private, ≥۲۰ chars) → `ClaimRequest` created with a secret `claimToken`.
- Claimant gets a private chat link `/claims/{token}` (also shown once with a copy button). They can chat and see status (در انتظار بررسی / تأییدشده / ردشده).
- Submitter gets a private manage link `/manage/{token}` right after creating a listing (displayed once + copy). The manage page shows hidden details (owner-only), every claim with contact + evidence, per-claim chat, and accept/reject actions.
- Accepting a claim → listing status becomes `handed_over`, records `handedOverTo` + `handedOverAt`; public page stops accepting new claims. Rejecting keeps the listing active.
- Privacy: claim contacts/evidence and listing hiddenDetails are never exposed in public APIs or pages — only via the two secret links or the admin panel.

### Admin panel (`/admin`, role-guarded)
- `/admin` — stats (listings by status, pending claims, open reports, users) + "کارهای در انتظار".
- `/admin/listings` — all listings with status filter, inline status change (فعال/در حال بررسی/بستن/رد) and delete with confirmation dialog.
- `/admin/claims` — every claim with contact/evidence/thread; admin can message (senderRole=admin) and accept/reject.
- `/admin/reports` — abuse reports (reason + details), resolve action.
- `/admin/password` — change own password.
- Guard: `role !== "admin"` → Persian access-denied page; guests → redirect to `/login?next=/admin`.

### Report listing
- «گزارش آگهی» dialog on every listing (spam/duplicate/fake/inappropriate/other + optional note) → `Report` rows reviewed in the admin panel.

### Image storage — dual driver (`src/lib/storage.ts`)
- Default driver "db": images stored as BYTEA in the `Image` table, served by `/api/images/{uuid}` (immutable cache). Works on Vercel with zero extra configuration.
- Optional driver "supabase": when `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set, uploads go to Supabase Storage bucket `listing-images` and are served from its public URL. Service key is server-side only (per spec).
- Legacy disk files (`db/uploads`) still served for backward compatibility.
- Verified live on Vercel: upload → stored → served (HTTP 200, image/png).

### Data model additions
`User`, `Session`, `Image`, `ClaimRequest`, `ThreadMessage`, `Report`; `Listing` gained `manageToken` (unique, backfilled for the 13 seeded rows), `createdByUserId`, `handedOverTo`, `handedOverAt`.

## 2. Deployment (production)

- Database: Supabase Postgres (Tokyo, Supavisor transaction pooler `:6543`, `pgbouncer=true`).
- Migration executed idempotently on Supabase (new tables + columns + token backfill) — `scripts/supabase-migrate.ts` (connection string via env, never hardcoded).
- Admin account seeded on production via `scripts/create-admin.mjs`; password change available inside the panel.
- Vercel deploy #2 via `scripts/deploy.sh` (flips Prisma provider to postgresql for the build, restores sqlite afterwards; `prisma generate` in `vercel.json` buildCommand).
- Post-deploy browser verification on production: all routes 200, admin login + panel, listing creation with image, claim submission, manage page, accept → handed_over. Test data then removed from the production DB.

## 3. Copy rules (client requirements) — still enforced
Verified across all new pages: no «فاز …» labels, university referenced only as «دانشگاه سمنان», no calendar/digit meta-explanations.

## 4. Tests performed (local + production)

| Test | Result |
| --- | --- |
| ESLint | ✅ 0 errors / 0 warnings |
| Routes (prod) | ✅ `/`, `/listings`, `/guide`, `/about`, `/login`, `/register` → 200; `/admin` → 307 guard |
| Admin login (prod) | ✅ session cookie set, panel renders with stats |
| Guest → `/admin` (prod) | ✅ redirected to `/login?next=/admin` |
| Registration | ✅ user created (role=user), auto-login |
| Create listing + image (prod API) | ✅ id 1026, `db:{uuid}` path, image served 200 image/png |
| Claim flow (prod) | ✅ dialog → evidence → claim link → thread page |
| Owner manage page (prod) | ✅ evidence/contact/hidden details visible, chat both directions |
| Accept claim (prod) | ✅ status `handed_over` + `handedOverTo` recorded; public page shows «تحویل داده شده است» |
| Report listing (local) | ✅ dialog → report row → admin resolve |
| Status change / delete (admin, local) | ✅ DB updated |
| Secrets scan of source zip | ✅ clean (fixed hardcoded credentials in two scripts — now env-based) |

## 5. Known limitations / next candidates
1. Chat is manual-refresh (per spec: no realtime chat in MVP); polling or WebSocket can be added later.
2. No email verification — accounts are email+password only (acceptable at university scale; verification can be added).
3. Free-text search unchanged (normalized matching in app code — fine at university scale; pg_trgm is a future option).
4. No automatic expiry of old listings (spec open question).
