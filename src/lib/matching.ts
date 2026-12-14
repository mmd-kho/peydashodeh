import { db } from "@/lib/db";
import { toLatinDigits } from "@/lib/format";
import { notifyUser } from "@/lib/notify";

/**
 * موتور تطبیق خودکار گم‌شده ↔ پیداشده.
 *
 * هر بار آگهی جدیدی ثبت می‌شود، آگهی‌های فعالِ نوع مخالف که دسته یا مکان
 * یکسانی دارند امتیازدهی می‌شوند (هم‌پوشانی واژه‌های عنوان + دسته + مکان)
 * و برای صاحب آگهیِ «گم‌شده»ی مشابه، اعلان تطبیق ساخته می‌شود:
 * «ممکن است وسیلهٔ شما پیدا شده باشد.»
 *
 * نکته‌های طراحی:
 * - امتیازدهی کامل سمت برنامه انجام می‌شود تا روی SQLite (لوکال) و
 *   PostgreSQL (production) یکسان کار کند — بدون درخواست SQL خام.
 * - اعلان تکراری برای همان جفتِ آگهی ساخته نمی‌شود (کلید یکتا = کاربر +
 *   نوع اعلان + آدرس لینک که شناسهٔ هر دو آگهی در آن است).
 * - هر خطا فقط log می‌شود؛ تطبیق هرگز ثبتِ آگهی را نباید بشکند.
 */

/** فقط آگهی‌های فعالِ حداکثر این تعداد روز اخیر در تطبیق شرکت می‌کنند. */
const MATCH_WINDOW_DAYS = 60;
/** حداقل امتیاز شباهت برای ارسال اعلان (۰ تا ۱). */
const MIN_MATCH_SCORE = 0.45;
/** برای هر آگهیِ تازه، حداکثر این تعداد اعلان تطبیق ساخته می‌شود. */
const MAX_NOTIFICATIONS = 3;
/** سقف تعداد کاندیدهای واکشی‌شده از دیتابیس. */
const CANDIDATE_POOL = 60;

const STOP_WORDS = new Set([
  "و", "در", "از", "به", "را", "با", "برای", "یک", "است", "هست", "شد", "شده",
]);

/** نرمال‌سازی متن فارسی — هماهنگ با نرمال‌سازی جست‌وجوی API. */
function normalizeText(text: string): string {
  return toLatinDigits(text)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c+/g, " ")
    .toLowerCase()
    .trim();
}

/** واژه‌های معنادار عنوان (بدون حروف ربط و کلمات کوتاه). */
function tokenize(text: string): Set<string> {
  return new Set(
    normalizeText(text)
      .split(/[\s.,،;:!؟?()\-_/]+/)
      .filter((t) => t.length >= 2 && !STOP_WORDS.has(t)),
  );
}

/** امتیاز شباهت یک جفت آگهی گم‌شده/پیداشده — ۰ تا ۱. */
function scorePair(
  lost: { title: string; category: string; locationText: string },
  found: { title: string; category: string; locationText: string },
): number {
  const a = tokenize(lost.title);
  const b = tokenize(found.title);
  const smaller = Math.min(a.size, b.size);
  const overlap = smaller > 0 ? [...a].filter((t) => b.has(t)).length / smaller : 0;
  const sameCategory = lost.category === found.category ? 0.3 : 0;
  const sameLocation = lost.locationText === found.locationText ? 0.3 : 0;
  return overlap * 0.4 + sameCategory + sameLocation;
}

export interface MatchableListing {
  id: number;
  title: string;
  itemType: string;
  category: string;
  locationText: string;
  createdByUserId: number | null;
}

/**
 * پس از ثبت آگهی جدید فراخوانی می‌شود؛ برای صاحبان آگهی‌های گم‌شدهٔ مشابه
 * اعلان «احتمالاً وسیلهٔ شما پیدا شده» می‌فرستد.
 */
export async function notifyPossibleMatches(
  created: MatchableListing,
): Promise<void> {
  try {
    if (created.itemType !== "lost" && created.itemType !== "found") return;
    const oppositeType = created.itemType === "found" ? "lost" : "found";
    const since = new Date(Date.now() - MATCH_WINDOW_DAYS * 24 * 60 * 60 * 1000);

    const candidates = await db.listing.findMany({
      where: {
        itemType: oppositeType,
        status: "active",
        createdAt: { gte: since },
        id: { not: created.id },
        OR: [
          { category: created.category },
          { locationText: created.locationText },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: CANDIDATE_POOL,
    });
    if (candidates.length === 0) return;

    // هر جفت همیشه یک سمتِ گم‌شده و یک سمتِ پیداشده دارد؛
    // گیرندهٔ اعلان همیشه مالکِ آگهیِ گم‌شده است.
    const pairs = candidates
      .filter(
        (c) =>
          c.createdByUserId == null ||
          c.createdByUserId !== created.createdByUserId,
      )
      .map((c) => ({
        lost: (created.itemType === "lost" ? created : c) as MatchableListing,
        found: (created.itemType === "found" ? created : c) as MatchableListing,
        score: scorePair(created, c),
      }))
      .filter((p) => p.score >= MIN_MATCH_SCORE)
      .sort((x, y) => y.score - x.score);

    let sent = 0;
    for (const p of pairs) {
      if (sent >= MAX_NOTIFICATIONS) break;
      const recipientId = p.lost.createdByUserId;
      if (!recipientId) continue;

      // کلید پرهیز از اعلان تکراری: همان کاربر + همان جفت آگهی
      const linkUrl = `/listings/${p.found.id}?mine=${p.lost.id}&src=match`;
      const already = await db.notification.findFirst({
        where: { userId: recipientId, type: "match", linkUrl },
        select: { id: true },
      });
      if (already) continue;

      await notifyUser(recipientId, {
        type: "match",
        title: "ممکن است وسیلهٔ گم‌شدهٔ شما پیدا شده باشد",
        body: `آگهی پیداشدهٔ «${p.found.title}» با آگهی «${p.lost.title}» شما شباهت دارد؛ بررسی کنید.`,
        linkUrl,
      });
      sent++;
    }
  } catch (err) {
    console.error("notifyPossibleMatches failed:", err);
  }
}
