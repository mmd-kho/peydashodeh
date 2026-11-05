# Paydashode — «پیداشده»

Persian-first, RTL Lost & Found web application for **Semnan University**.
Users can report lost/found items, browse and search public listings, and
follow up safely through a private in-app conversation — without exposing
any private information.

**Current status: PHASE 2 — persistent storage + real listing flow.**

| | |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS 4 + shadcn/ui (RTL) |
| Font | Vazirmatn 400/500/600/700 — bundled locally (`src/fonts`), no external CDN |
| Calendar / digits | Jalali calendar + Persian digits everywhere in the UI (canonical data stays ISO/Gregorian/Latin) |
| Database | Prisma ORM + SQLite (`db/custom.db`), server-side validation |
| Images | Uploaded files stored under `db/uploads/`, served via `/api/images/[name]` |

## Quick start

```bash
# 1. Install dependencies
bun install        # or: npm install

# 2. Push the schema and seed sample data (only once)
bun run db:push
bun db/seed.ts

# 3. Run the dev server
bun run dev        # or: npm run dev
# open http://localhost:3000

# 4. Lint
bun run lint       # or: npm run lint
```

Environment: `.env` contains `DATABASE_URL=file:/home/z/my-project/db/custom.db`.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home: hero + two main actions, global search (GET form), categories, recent listings with tabs (همه/گم‌شده/پیداشده), 3-step guide, safety notes, FAQ — read from the database |
| `/listings` | All listings: server-backed text search, type tabs, filters (category, location, date range), newest/oldest sort, load-more pagination, shareable URL params |
| `/listings/[id]` | Listing details: badges, meta (Jalali dates, Persian-digit ID), real photo when available, public description, ownership-verification guide; server-rendered with per-listing metadata |
| `/listings/new` | Create listing: type chooser → full form with Persian validation (client + server), date selector, private "hidden details" field, optional image upload with type/size checks, real success screen with the persisted listing ID |
| `/guide` | How it works, ownership verification, safety tips, FAQ |
| `/about` | About, rules, privacy table (what is public vs private), contact |
| `not-found` | Persian 404 |

## API

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/listings` | GET | Filter/search/paginate listings (`q, type, category, location, from, to, sort, page, pageSize`) |
| `/api/listings` | POST | Create a listing (`multipart/form-data`, server-side validation, optional image) |
| `/api/listings/[id]` | GET | One listing (never exposes private fields) |
| `/api/images/[name]` | GET | Serve a stored listing image (name sanitized, no traversal) |

## Privacy & security notes baked into the system

- Documents/cards category never gets a stored or rendered public image.
- Phone numbers, serial numbers and ownership clues are rejected in the public description — the private `hiddenDetails` column is never returned by the API.
- Image uploads are validated server-side (JPG/PNG/WebP, ≤ 5 MB) and stored with random UUID names outside `public/`.
- Follow-up / chat / report actions remain honest disabled placeholders («به‌زودی»).
- The UI never claims functionality that does not exist yet.

## Project structure

```
src/
  app/
    layout.tsx         # RTL root layout, Vazirmatn, header/footer
    page.tsx           # Home (server component, reads DB)
    listings/          # List, [id] details, new form
    api/listings/      # GET list + POST create (multipart)
    api/listings/[id]/ # GET one
    api/images/[name]/ # GET stored image
    guide/ about/ not-found.tsx
  components/
    site/              # Header, footer, logo
    listings/          # Cards, badges, visuals, filters, date select, views
    ui/                # shadcn/ui primitives
  lib/
    types.ts           # Domain types
    constants.ts       # Categories, locations, status labels (single source)
    jalali.ts          # Jalali ↔ Gregorian conversion
    format.ts          # Persian digits, Jalali date formatting, relative time
    db.ts              # Prisma client singleton
    listing-mapper.ts  # DB row → public API shape (drops private fields)
db/
  seed.ts              # 12 sample listings (ids 1013–1024)
  uploads/             # Uploaded listing images (runtime)
prisma/schema.prisma   # Listing model
```

## Roadmap (agreed with the client)

| Phase | Scope |
| --- | --- |
| 1 ✅ | Persian RTL UI foundation, all pages, components, demo data |
| 2 ✅ | Real database (Prisma/SQLite), listings CRUD via API, search/filters from DB, image upload + storage, honest UI copy (no demo/phase labels) |
| 3 | OTP login (mock SMS), sessions, private follow-up chat, admin role, audit log |
| 4 | PWA, full Jalali date pickers everywhere, accessibility & security hardening |
| 5 | Full QA, deployment guide, backups, security checklist |
