import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { toPublicListing } from "@/lib/listing-mapper";
import { CATEGORIES, LOCATIONS, SENSITIVE_IMAGE_CATEGORIES, PUBLIC_LISTING_STATUSES } from "@/lib/constants";
import { toLatinDigits } from "@/lib/format";
import { getSessionUser, newSecretToken } from "@/lib/auth";
import { IMAGE_MAX_MB, IMAGE_TYPES, saveListingImage } from "@/lib/storage";
import { maybeExpireOldListings } from "@/lib/expiry";
import { notifyPossibleMatches } from "@/lib/matching";
import type { CategoryValue, ItemType } from "@/lib/types";

export const dynamic = "force-dynamic";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const VALID_TYPES: ItemType[] = ["lost", "found"];
const VALID_CATEGORIES = CATEGORIES.map((c) => c.value);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const MAX_IMAGE_MB = IMAGE_MAX_MB;
const ALLOWED_IMAGE_TYPES = IMAGE_TYPES;

/** Light Persian normalization (same rules the UI used before). */
function normalize(text: string): string {
  return toLatinDigits(text)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c+/g, " ")
    .toLowerCase()
    .trim();
}

/** Category labels (normalized) → value, so searching «کیف» matches category too. */
const CATEGORY_LABEL_MAP: { label: string; value: CategoryValue }[] =
  CATEGORIES.map((c) => ({ label: normalize(c.label), value: c.value }));

function str(v: FormDataEntryValue | string | null | undefined): string {
  return typeof v === "string" ? v : "";
}

/* ------------------------------------------------------------------ */
/* GET /api/listings — فهرست + جست‌وجو + فیلتر                          */
/* ------------------------------------------------------------------ */

/** جست‌وجوی هوشمند با شباهت سه‌حرفی (pg_trgm) روی Postgres؛ در لوکال از فیلتر کد استفاده می‌شود. */
async function smartSearchIds(
  q: string,
): Promise<{ id: number; score: number }[] | null> {
  if (!(process.env.DATABASE_URL ?? "").startsWith("postgres")) return null;
  try {
    const normalized = normalize(q);
    const tokens = normalized.split(/\s+/).filter(Boolean).slice(0, 6);
    const terms = tokens.length ? tokens : [normalized];
    if (!terms[0]) return null;

    const conditions = terms.map(
      (t) =>
        Prisma.sql`("title" % ${t} OR "descriptionPublic" % ${t} OR "locationText" % ${t}
          OR "title" ILIKE ${`%${t}%`} OR "descriptionPublic" ILIKE ${`%${t}%`} OR "locationText" ILIKE ${`%${t}%`})`,
    );
    const whereSql = Prisma.join(conditions, " AND ");

    const rows = await db.$queryRaw<{ id: number; score: number }[]>(
      Prisma.sql`SELECT id,
        GREATEST(
          similarity("title", ${q}),
          similarity("descriptionPublic", ${q}),
          similarity("locationText", ${q})
        ) + (CASE WHEN "title" ILIKE ${`%${q}%`} THEN 0.4 ELSE 0 END) AS score
      FROM "Listing"
      WHERE ${whereSql}
      LIMIT 300`,
    );
    return rows.map((r) => ({ id: Number(r.id), score: Number(r.score) }));
  } catch (err) {
    // دیتابیس آماده نیست (مثلاً افزونه فعال نشده) — مسیر عادی استفاده می‌شود
    console.warn("smart search unavailable, falling back:", err instanceof Error ? err.message : err);
    return null;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const q = str(searchParams.get("q")).slice(0, 100);
  const type = str(searchParams.get("type"));
  const category = str(searchParams.get("category"));
  const location = str(searchParams.get("location")).slice(0, 120);
  const from = str(searchParams.get("from"));
  const to = str(searchParams.get("to"));
  const sort = str(searchParams.get("sort")) === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, parseInt(str(searchParams.get("page")) || "1", 10) || 1);
  const pageSize = Math.min(
    60,
    Math.max(1, parseInt(str(searchParams.get("pageSize")) || "12", 10) || 12),
  );

  const where: Record<string, unknown> = {};
  if (VALID_TYPES.includes(type as ItemType)) where.itemType = type;
  if (VALID_CATEGORIES.includes(category as CategoryValue)) where.category = category;
  if (location) where.locationText = location;
  if (ISO_DATE.test(from)) where.eventDate = { ...(where.eventDate as object ?? {}), gte: from };
  if (ISO_DATE.test(to)) where.eventDate = { ...(where.eventDate as object ?? {}), lte: to };
  // فهرست عمومی فقط وضعیت‌های قابل نمایش را می‌بیند (منقضی/بسته/رد حذف می‌شوند)
  where.status = { in: PUBLIC_LISTING_STATUSES };

  try {
    await maybeExpireOldListings();

    // Structured filters run in the database; the free-text query uses
    // trigram similarity on Postgres, or normalized matching as fallback.
    let rows: Parameters<typeof toPublicListing>[0][];
    let total = 0;

    const scored = q ? await smartSearchIds(q) : null;
    if (scored) {
      const idOrder = new Map(scored.map((s) => [s.id, s.score]));
      const matched = await db.listing.findMany({
        where: { ...where, id: { in: scored.map((s) => s.id) } },
      });
      matched.sort((a, b) => (idOrder.get(b.id) ?? 0) - (idOrder.get(a.id) ?? 0));
      total = matched.length;
      rows = matched.slice((page - 1) * pageSize, page * pageSize);
    } else {
      const candidates = await db.listing.findMany({
        where,
        orderBy: { createdAt: sort === "newest" ? "desc" : "asc" },
        take: 500,
      });

      const tokens = q ? normalize(q).split(/\s+/).filter(Boolean) : [];
      const filtered = tokens.length
        ? candidates.filter((l) => {
            const catLabel =
              CATEGORY_LABEL_MAP.find((c) => c.value === l.category)?.label ?? "";
            const haystack = normalize(
              `${l.title} ${l.descriptionPublic} ${l.locationText} ${catLabel}`,
            );
            return tokens.every((t) => haystack.includes(t));
          })
        : candidates;

      total = filtered.length;
      rows = filtered.slice((page - 1) * pageSize, page * pageSize);
    }

    const lostCount = await db.listing.count({ where: { itemType: "lost" } });
    const foundCount = await db.listing.count({ where: { itemType: "found" } });

    const items = rows.map(toPublicListing);

    return NextResponse.json(
      { items, total, lostCount, foundCount },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("GET /api/listings failed:", err);
    return NextResponse.json(
      { error: "خطا در خواندن آگهی‌ها. لطفاً دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}

/* ------------------------------------------------------------------ */
/* POST /api/listings — ثبت آگهی جدید (multipart/form-data)            */
/* ------------------------------------------------------------------ */

export async function POST(request: Request) {
  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return NextResponse.json(
      { field: null, error: "درخواست نامعتبر است." },
      { status: 400 },
    );
  }

  const itemType = str(fd.get("itemType"));
  const title = str(fd.get("title")).trim();
  const category = str(fd.get("category"));
  const eventDate = str(fd.get("eventDate"));
  const location = str(fd.get("location")).trim();
  const description = str(fd.get("description")).trim();
  const hiddenDetails = str(fd.get("hiddenDetails")).trim().slice(0, 500);
  const acceptsChat = str(fd.get("acceptsChat")) === "true";
  const image = fd.get("image");

  function bad(field: string | null, error: string, status = 400) {
    return NextResponse.json({ field, error }, { status });
  }

  if (!VALID_TYPES.includes(itemType as ItemType))
    return bad("itemType", "نوع آگهی را انتخاب کنید.");
  if (title.length < 3 || title.length > 80)
    return bad("title", "عنوان باید بین ۳ تا ۸۰ نویسه باشد.");
  if (!VALID_CATEGORIES.includes(category as CategoryValue))
    return bad("category", "دسته‌بندی وسیله را انتخاب کنید.");
  if (!ISO_DATE.test(eventDate) || Number.isNaN(Date.parse(eventDate)))
    return bad("eventDate", "تاریخ گم‌شدن یا پیداشدن را درست انتخاب کنید.");
  if (!LOCATIONS.includes(location))
    return bad("location", "مکان تقریبی را از فهرست انتخاب کنید.");
  if (description.length < 20 || description.length > 1000)
    return bad(
      "description",
      "توضیحات باید حداقل ۲۰ نویسه باشد (حداکثر ۱۰۰۰ نویسه).",
    );

  // Image validation (optional field)
  let imagePath: string | null = null;
  if (image instanceof File && image.size > 0) {
    if (!ALLOWED_IMAGE_TYPES[image.type])
      return bad("image", "فقط تصاویر JPG، PNG یا WebP پذیرفته می‌شود.");
    if (image.size > MAX_IMAGE_MB * 1024 * 1024)
      return bad(
        "image",
        `حجم تصویر باید کمتر از ${MAX_IMAGE_MB} مگابایت باشد.`,
      );
    // Privacy: documents/cards never get a stored public image.
    if (!SENSITIVE_IMAGE_CATEGORIES.includes(category as CategoryValue)) {
      try {
        const stored = await saveListingImage(image);
        imagePath = stored.imagePath;
      } catch (err) {
        console.error("Image save failed:", err);
        return bad("image", "ذخیرهٔ تصویر ممکن نشد. دوباره تلاش کنید.", 500);
      }
    }
  }

  try {
    const user = await getSessionUser();
    const created = await db.listing.create({
      data: {
        title,
        descriptionPublic: description,
        itemType,
        category,
        eventDate,
        locationText: location,
        status: "active",
        hiddenDetails,
        imagePath,
        acceptsFollowUpChat: acceptsChat,
        manageToken: newSecretToken(),
        createdByUserId: user?.id ?? null,
      },
    });

    // تطبیق خودکار گم‌شده ↔ پیداشده + اعلان به مالکان آگهی‌های مشابه
    // (خطای داخلی‌اش مدیریت می‌شود؛ ثبت آگهی را نمی‌شکند)
    await notifyPossibleMatches(created);

    return NextResponse.json(
      { id: String(created.id), manageToken: created.manageToken },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/listings failed:", err);
    return NextResponse.json(
      { field: null, error: "ثبت آگهی ممکن نشد. لطفاً دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}
