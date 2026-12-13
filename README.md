# پیداشده — Peydashodeh

سامانهٔ وب «گم‌شده و پیداشده» برای **دانشگاه سمنان** — فارسی، راست‌به‌چپ و کاملاً بومی‌سازی‌شده.
Lost & Found platform for Semnan University: report lost/found items, browse & search,
verify ownership, and follow up through a private in-app conversation.

| | |
| --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript |
| Styling | Tailwind CSS 4 + shadcn/ui (RTL) |
| Font | Vazirmatn — bundled locally, no external CDN |
| Calendar / digits | Jalali calendar + Persian digits across the whole UI |
| ORM / Database | Prisma ORM — SQLite (local dev) / PostgreSQL (production, Supabase) |
| Auth | Session cookies (scrypt-hashed passwords), `user` / `admin` roles |
| Deployment | Vercel (serverless functions co-located with the database) |

## Features

- **آگهی‌ها** — گزارش وسیلۀ گم‌شده یا پیداشده با فرم فارسی و اعتبارسنجی سمت سرور؛ دسته‌بندی، مکان، تاریخ جلالی، توضیح عمومی و جزئیات خصوصی
- **جست‌وجوی هوشمند** — جست‌وجوی متنی سریع روی عنوان و توضیحات + فیلتر دسته‌بندی/مکان/بازهٔ تاریخ + مرتب‌سازی و صفحه‌بندی
- **پیگیری خصوصی** — گفتگوی خصوصی بین یابنده و صاحب وسیله با توکن محرمانه؛ اطلاعات تماس و شواهد فقط برای طرفین و مدیر
- **درخواست پیگیری (Claim)** — فرم ادعای مالکیت با شواهد، بررسی و تأیید/رد توسط مدیر
- **پنل مدیریت** — مدیریت آگهی‌ها، درخواست‌ها و گزارش‌های تخلف، تغییر رمز
- **داشبورد آمار و تحلیل** — نرخ بازگشت وسایل، میانگین روز تحویل، روند ۳۰ روزهٔ ثبت آگهی، توزیع دسته‌بندی و وضعیت، نقاط داغ مکانی (Recharts)
- **اعلان‌ها** — اعلان درون‌برنامه‌ای برای پیام‌های جدید و تغییر وضعیت درخواست‌ها
- **حالت تیره/روشن** — تم کامل با متغیرهای CSS، ذخیره در localStorage
- **حریم خصوصی** — دستهٔ مدارک/کارت‌ها هرگز عکس عمومی ندارد؛ شمارهٔ تماس و شمارهٔ سری در توضیح عمومی رد می‌شود؛ فیلدهای خصوصی هرگز از API برگردانده نمی‌شوند

## Quick start

```bash
# 1. Install dependencies
bun install        # or: npm install

# 2. Configure the environment
cp .env.example .env    # local SQLite URL works out of the box

# 3. Push the Prisma schema and seed sample data (once)
bunx prisma db push
bun db/seed.ts

# 4. Run the dev server
bun run dev        # or: npm run dev
# open http://localhost:3000
```

Production uses PostgreSQL (Supabase). Set `DATABASE_URL` in the hosting
environment to the Postgres connection string; Prisma schema supports both
providers (provider is switched at deploy time).

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home: hero, global search, categories, recent listings with tabs, guide, FAQ — read from the database |
| `/listings` | All listings: text search, type tabs, category/location/date filters, sort, load-more, shareable URL params |
| `/listings/[id]` | Listing details with badges, Jalali dates, photo, ownership-verification guide, private follow-up entry |
| `/listings/new` | Create listing: type chooser, Persian validation (client + server), private hidden details, optional image |
| `/login` `/register` | Sign in / sign up (session cookies, scrypt) |
| `/manage/[token]` | Secret manage link for the listing owner (edit, hand over, close) |
| `/claims/[token]` | Claimant's private view: verification result and follow-up thread |
| `/admin` | Admin overview: pending work at a glance |
| `/admin/stats` | Analytics dashboard: return rate, avg handover days, 30-day trend, category & status charts, location hotspots |
| `/admin/listings` `/admin/claims` `/admin/reports` | Moderation queues |
| `/guide` `/about` | How it works, ownership verification, safety tips, privacy table, contact |

## API

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/listings` | GET / POST | List & search (`q, type, category, location, from, to, sort, page`) / create (multipart) |
| `/api/listings/[id]` | GET | One listing (never exposes private fields) |
| `/api/images/[id]` | GET | Serve a stored image from the database (by UUID) |
| `/api/notifications` | GET / POST | In-app notifications feed / mark-as-read |
| `/api/threads` | GET / POST | Private follow-up messages between the two parties |
| `/api/claims` / `/api/reports` | POST | Claim request / abuse report submission |

## Security & privacy

- Passwords hashed with scrypt; session tokens stored hashed (SHA-256), HttpOnly cookies.
- Private fields (`contact`, `hiddenDetails`, evidence) are stripped at the mapper layer — never returned by any API.
- Documents/cards category never gets a stored or rendered public image.
- Uploaded images are validated server-side (JPG/PNG/WebP, ≤ 5 MB) and stored in the database, served via UUID routes.
- Secrets (database URL, deploy tokens) are only provided through environment variables — never committed.
- Admin analytics queries are wrapped in a safe helper: a transient database failure renders partial data instead of an error page.

## Project structure

```
src/
  app/
    layout.tsx            # RTL root layout, Vazirmatn, header/footer, theme
    page.tsx              # Home (server component, reads DB)
    listings/             # List, [id] details, new form
    login/ register/      # Auth pages + server actions
    manage/ claims/       # Secret-token private views
    admin/                # Panel: overview, stats, listings, claims, reports, password
    api/                  # REST endpoints (listings, images, threads, claims, notifications)
  components/
    site/ listings/ admin/ ui/   # Header, footer, cards, charts (Recharts), shadcn/ui primitives
  lib/
    auth.ts               # scrypt hashing, sessions, secret tokens
    db.ts                 # Prisma client singleton
    jalali.ts             # Jalali ↔ Gregorian conversion
    format.ts             # Persian digits, dates, relative time
    constants.ts          # Categories, locations, status labels (single source)
    listing-mapper.ts     # DB row → public shape (drops private fields)
  actions/                # Server actions (auth, listings, claims, threads)
prisma/schema.prisma      # User, Session, Listing, Image, ClaimRequest, ThreadMessage, Report, Notification
db/seed.ts                # Sample listings
```

## Status

All planned milestones are implemented and deployed: listing flow with images,
smart search, auth & sessions, private follow-up chat, claim verification,
reports, notifications, admin panel with analytics dashboard, dark theme,
Jalali-first UX, and production deployment on Vercel + Supabase PostgreSQL.
