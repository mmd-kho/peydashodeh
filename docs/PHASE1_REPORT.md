# Phase 1 Report — UI Foundation

Date: 2026-11-06
Status: ✅ Complete (lint clean, all routes verified in a real browser)

## 1. Summary of completed work

- Full Persian-first RTL layout (`lang="fa" dir="rtl"`) with Vazirmatn
  (400/500/600/700) bundled locally — no external font CDN (Google Fonts
  is unreliable in Iran).
- Design tokens implemented exactly per `UI_UX_Design.md`: navy `#16324F`,
  blue `#2563EB`, background `#F5F7FA`, surface `#FFFFFF`, text `#17212B`,
  muted `#64748B`, success `#15803D`, warning `#D97706`, error `#DC2626`,
  border `#E2E8F0`, radius 12px, soft shadows.
- Persian digits everywhere in the UI; Jalali (Shamsi) calendar via a
  self-contained jalaali conversion module (`src/lib/jalali.ts`) with
  correct leap-year handling. Canonical values remain ISO/Gregorian so
  localization cannot corrupt stored data (Phase 2 rule).
- Reusable components: header (sticky, mobile menu), footer (sticky to
  viewport bottom), listing card, type/status badges (never color-only),
  category visual tiles, Jalali date select (3 selects, any pick order,
  month-length aware), filters panel (desktop inline / mobile collapsible),
  skeletons, empty states, demo banner.
- Pages: Home, Listings (search/tabs/filters/sort/pagination/shareable
  URL params), Listing details (+ Persian not-found state), Create listing
  (type chooser → 10-field form → Persian validation → demo success screen
  with listing ID), Guide, About/Rules/Privacy, 404.
- Accessibility: semantic landmarks, labeled inputs, `aria-invalid`,
  `role="alert"` errors, keyboard-visible focus rings, alt/role text on
  visuals, `aria-live` result counts, 44px touch targets.
- Demo data (12 listings) + visitor-created demo listings kept in
  sessionStorage via `useSyncExternalStore` — every demo surface is
  explicitly labeled «حالت نمایشی فاز ۱».

## 2. Files added / modified / removed

- Added: all files under `src/components/{site,listings}`,
  `src/app/{listings,guide,about,not-found.tsx}`,
  `src/lib/{types,constants,jalali,format,demo-data,listings-store}.ts(x)`,
  `src/fonts/*`, `public/logo.svg`, `README.md`, `.env.example`.
- Modified: `src/app/layout.tsx` (RTL/fa + fonts + shell),
  `src/app/globals.css` (design tokens), `src/app/page.tsx` (home).
- Removed: scaffold demo content (old English landing page content).
- Kept unchanged: `prisma/` (unused until Phase 2), all `src/components/ui/*`
  shadcn primitives.

## 3. How to run

```bash
bun install      # or npm install
bun run dev      # or npm run dev  → http://localhost:3000
bun run lint     # passes with 0 errors / 0 warnings
```

## 4. Environment variables

None required in Phase 1. `.env.example` documents the two Supabase
variables needed from Phase 2 (`NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`). Never use the service_role key in
client code.

## 5. Tests performed (actual results)

| Test | Result |
| --- | --- |
| ESLint | ✅ 0 errors, 0 warnings |
| All routes HTTP | ✅ `/`, `/listings`, `/listings/1024`, `/listings/new`, `/guide`, `/about` → 200; unknown path → 404 |
| Browser (desktop 1280px) — home renders fully (hero, categories, 12+ demo cards, tabs, steps, FAQ, footer sticks to bottom) | ✅ |
| Browser — create-listing golden path (type→title→category→Jalali date ۱۲ آبان ۱۴۰۴→location→description→hidden details→consent→submit) | ✅ success screen with Persian ID «۹۶۹۶۵۱» |
| Browser — created demo listing appears first in `/listings` and its details page renders correctly | ✅ |
| Browser — validation: submitting empty form shows 7 inline Persian errors with red borders and scrolls to first error | ✅ |
| Browser — search via URL param `?q=هدفون` → exactly 1 correct result; `?category=keys` → exactly 1 correct result | ✅ |
| Browser — type filter `?type=found` → count and cards correct (8) | ✅ |
| Browser — mobile 390px (iPhone 14): single-column layout, no horizontal overflow, mobile menu opens | ✅ |
| Jalali date correctness | ✅ today renders «۱۴ آبان ۱۴۰۵»; yesterday-created card shows «۱۳ آبان ۱۴۰۵ • ۱ روز پیش» |
| Console/errors in browser | ✅ clean (one transient dev-time error during editing was resolved; final logs clean) |

## 6. Known issues / limitations (intentional for Phase 1)

1. Data is demo data. Nothing is persisted server-side; visitor-created
   demo listings live in sessionStorage only and disappear when the tab
   closes. All surfaces are labeled as demo.
2. Search is client-side exact-token matching on demo data (light Persian
   normalization: ي→ی، ك→ک، ZWNJ, digit folding). Fuzzy search (pg_trgm)
   arrives with Phase 2.
3. Image upload validates type/size and previews locally but does not
   store the file (Phase 2: Supabase Storage + server-side validation).
4. «ارسال درخواست پیگیری», «گزارش آگهی» and login are visibly disabled
   placeholders marked with the enabling phase — per spec, future features
   must not be falsely represented as implemented.
5. Jalali date input uses 3 selects; a full Jalali calendar popover is
   scheduled for Phase 4 (conversion logic is already shared).
6. PWA (manifest/service worker) is Phase 4 scope.

## 7. Manual actions for the client

- None required to run Phase 1.
- (Optional, for Phase 2) Create the free Supabase project and keep the
  Project URL + anon key ready. Do not share the service_role key or
  database password.
