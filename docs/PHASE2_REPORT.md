# Phase 2 Report — Persistent Storage & Real Listing Flow

Date: 2026-11-06
Status: ✅ Complete (lint clean, all routes + golden path verified in a real browser)

## 1. What changed (vs Phase 1)

- **Real database**: Prisma ORM + SQLite (`db/custom.db`). New `Listing`
  model with indexed fields; schema pushed with `prisma db push` and seeded
  with 12 sample listings (ids ۱۰۱۳–۱۰۲۴) via `db/seed.ts`. Visitor-created
  listings get auto-incremented ids (first created: ۱۰۲۵).
- **API layer** (all server-side, Persian error messages):
  - `GET /api/listings` — structured filters (type/category/location/date
    range) in SQL, free-text search on normalized Persian tokens
    (ي→ی، ك→ک، ZWNJ، digit folding) including category-label matching.
  - `POST /api/listings` — `multipart/form-data` create with full
    server-side validation (type enum, lengths, ISO date, location list,
    image mime/size).
  - `GET /api/listings/[id]` — public shape only; `hiddenDetails` is never
    returned.
  - `GET /api/images/[name]` — serves stored images; name sanitized
    (no traversal), immutable cache headers.
- **Image upload is real now**: files validated server-side
  (JPG/PNG/WebP ≤ ۵ MB), stored as random UUIDs under `db/uploads/`
  (outside `public/`), rendered through `next/image` (unoptimized).
  Documents/cards remain image-less by design (privacy).
- **Pages rewired**: Home is a server component reading the DB; `/listings`
  fetches from the API with URL-param sync, debounced search and
  load-more pagination; `/listings/[id]` is server-rendered with
  `generateMetadata` (listing title) and a Persian not-found state;
  the create form POSTs to the API and shows the persisted ID.
- **Removed**: demo data module, sessionStorage demo store, demo banner.
- **Relative times** («۳ روز پیش») render via a hydration-safe client
  component; everything else is SSR-stable.

## 2. Copy changes requested by the client (applied everywhere)

1. **No phase labels in the UI.** «فاز ۱/۲/۳…», «حالت نمایشی فاز ۱»,
   «در فازهای بعدی فعال می‌شود» are gone. Disabled future features now say
   only «به‌زودی فعال می‌شود».
2. **University referenced by plain name only.** Hero badge is
   «دانشگاه سمنان» (was «سامانهٔ رسمی دانشگاه سمنان»); delivery advice now
   says «حراست دانشگاه» without formal phrasing.
3. **No meta-explanations about Jalali/calendar.** The footer line
   «ارقام و تاریخ‌ها با تقویم جلالی و اعداد فارسی نمایش داده می‌شوند» and
   filter labels «(تقویم جلالی)» were removed; dates/numbers simply appear
   in Jalali/Persian form.

Verified in the rendered pages: `فاز`, `نمایشی`, `تقویم جلالی`,
`سامانهٔ رسمی` → 0 occurrences in the UI text.

## 3. Tests performed (actual results)

| Test | Result |
| --- | --- |
| ESLint | ✅ 0 errors / 0 warnings |
| Routes | ✅ `/`, `/listings`, `/listings/1025`, `/listings/new`, `/guide`, `/about`, API GET endpoints → 200 |
| DB seed | ✅ 12 rows, ids 1013–1024 |
| Browser — create golden path (type=found, title, category, Jalali date ۱۳ آبان ۱۴۰۴, location, description, PNG image upload, rules consent) | ✅ success screen, persisted id «۱۰۲۵» |
| Browser — details page of created listing | ✅ title, meta, uploaded image loads (`naturalWidth > 0`), id shown |
| Browser — image on disk | ✅ `db/uploads/885335cd….png` |
| Browser — listings list | ✅ newest first with thumbnail; «۱۲ از ۱۳ آگهی» |
| Browser — search `?q=هدفون` | ✅ exactly 1 correct result |
| Browser — combined filter `?type=found&category=bags` | ✅ exactly 1 correct result |
| Browser — empty-form submit | ✅ 7 inline Persian validation errors |
| Browser — mobile 390px | ✅ no horizontal overflow, filters toggle visible |
| Browser — footer | ✅ sticky on short pages, pushed naturally on long pages |
| Console/page errors | ✅ clean |

## 4. Known limitations (intentional)

1. Free-text search matches candidates in JS after an indexed DB fetch —
   correct at university scale; can move to SQL FTS later.
2. Follow-up requests, report-listing and login remain disabled
   placeholders («به‌زودی») — no fake functionality shown.
3. SQLite is single-writer; a swap to PostgreSQL only requires changing
   the datasource and re-pushing (queries use no SQLite-specific SQL).

## 5. Manual actions

- None required. `bun run dev` after `bun run db:push` + `bun db/seed.ts`
  (seed skips itself if data exists).
