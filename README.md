# Paydashode — «پیداشده»

Persian-first, RTL Lost & Found web application for **Semnan University**.
Users can report lost/found items, browse and search public listings, and
follow up safely through a private in-app conversation — without exposing
any private information.

**Current status: PHASE 1 — UI foundation (this release).**

| | |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS 4 + shadcn/ui (RTL) |
| Font | Vazirmatn 400/500/600/700 — bundled locally (`src/fonts`), no external CDN |
| Calendar / digits | Jalali calendar + Persian digits everywhere in the UI (canonical data stays ISO/Gregorian/Latin) |
| Data (Phase 1) | Clearly-labeled demo data + sessionStorage for visitor-created demo listings |
| Data (Phase 2, planned) | Supabase PostgreSQL + Storage + RLS |

## Quick start

```bash
# 1. Install dependencies
bun install        # or: npm install

# 2. Run the dev server
bun run dev        # or: npm run dev
# open http://localhost:3000

# 3. Lint
bun run lint       # or: npm run lint
```

No environment variables are required for Phase 1.
Phase 2 will add `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `.env.example`).

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home: hero + two main actions, global search (GET form), categories, recent listings with tabs (همه/گم‌شده/پیداشده), 3-step guide, safety notes, FAQ |
| `/listings` | All listings: text search, type tabs, filters (category, location, Jalali date range), newest/oldest sort, load-more pagination, empty/loading states, shareable URL params (`?type=`, `?q=`, `?category=`) |
| `/listings/[id]` | Listing details: badges, meta (Jalali dates, Persian-digit ID), public description, ownership-verification guide, follow-up/report placeholders (explicitly disabled until Phase 3) |
| `/listings/new` | Create listing: type chooser → full form with Persian validation messages, Jalali date selector, private "hidden details" field (never public), optional image with type/size checks, rules consent, demo success screen with listing ID |
| `/guide` | How it works, ownership verification, safety tips, FAQ |
| `/about` | About, rules, privacy table (what is public vs private), contact |
| `not-found` | Persian 404 |

## Privacy & security notes baked into the UI (Phase 1)

- Documents/cards category never renders a public image (privacy tile instead).
- No phone numbers, serial numbers or ownership clues exist anywhere in demo copy — by design.
- Follow-up / chat / report actions are rendered as **explicitly disabled placeholders** labelled with the phase that will enable them (no fake functionality).
- Login button is intentionally hidden until OTP auth exists (Phase 3 decision).
- Demo store keeps visitor-created listings in `sessionStorage` only, and every demo surface is labeled «حالت نمایشی فاز ۱».

## Project structure

```
src/
  app/                 # App Router pages (fa, rtl)
    layout.tsx         # RTL root layout, Vazirmatn, header/footer
    page.tsx           # Home
    listings/          # List, [id] details, new form
    guide/ about/      # Static guide & policies
    not-found.tsx
  components/
    site/              # Header, footer, logo
    listings/          # Cards, badges, visuals, filters, Jalali date select, views
    ui/                # shadcn/ui primitives
  lib/
    types.ts           # Domain types (Listing, ItemType, ListingStatus…)
    constants.ts       # Categories, locations, status labels (single source)
    jalali.ts          # Jalali ↔ Gregorian conversion (jalaali algorithm)
    format.ts          # Persian digits, Jalali date formatting, relative time
    demo-data.ts       # 12 labeled sample listings (Phase 2 removes this)
    listings-store.tsx # Demo external store (useSyncExternalStore + sessionStorage)
  fonts/               # Vazirmatn woff2 (400/500/600/700)
public/logo.svg        # Brand mark
```

## Roadmap (agreed with the client)

| Phase | Scope |
| --- | --- |
| 1 ✅ | Persian RTL UI foundation, all pages, components, demo data |
| 2 | Supabase: schema, migrations, RLS, listings CRUD, search, image upload |
| 3 | Custom OTP login (mock SMS), sessions, private follow-up chat, admin role, audit log |
| 4 | PWA, full Jalali date pickers everywhere, accessibility & security hardening |
| 5 | Full QA, deployment guide, backups, security checklist |
