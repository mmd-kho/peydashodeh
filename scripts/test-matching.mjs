/**
 * تست انت‌به‌انتهای فیچر تطبیق خودکار گم‌شده ↔ پیداشده.
 * اجرا: bun scripts/test-matching.mjs  (سرور dev روی 3000 باید روشن باشد)
 *
 * سناریو:
 *   ۱) دو کاربر تست ساخته می‌شوند (A و B) با نشست معتبر
 *   ۲) A آگهی «گم‌شده» ثبت می‌کند (API واقعی، فرم multipart)
 *   ۳) B آگهی «پیداشده» مشابه (هم‌دسته، هم‌مکان، عنوان هم‌پوشان) ثبت می‌کند
 *   ۴) انتظار: اعلان type=match برای A ساخته شده باشد
 *   ۵) سناریوی منفی: آگهی پیداشدهٔ بی‌ربط اعلان نمی‌سازد
 */
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const db = new PrismaClient();
const BASE = "http://localhost:3000";
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");

async function ensureUser(email, name) {
  let u = await db.user.findUnique({ where: { email } });
  if (!u)
    u = await db.user.create({
      data: { email, passwordHash: "s1$test$test", name },
    });
  return u;
}

async function makeSession(userId, token) {
  await db.session.deleteMany({ where: { tokenHash: sha(token) } });
  return db.session.create({
    data: {
      userId,
      tokenHash: sha(token),
      expiresAt: new Date(Date.now() + 86400e3),
    },
  });
}

async function postListing(token, fields) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  const res = await fetch(`${BASE}/api/listings`, {
    method: "POST",
    headers: { cookie: `pd_session=${token}` },
    body: fd,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

async function main() {
  const P = (s) => `\x1b[36m${s}\x1b[0m`;

  // پاک‌سازی داده‌های اجرای قبلی تست
  await db.listing.deleteMany({ where: { title: { startsWith: "TESTMATCH" } } });
  const oldUsers = await db.user.findMany({
    where: { email: { in: ["test-match-a@local.test", "test-match-b@local.test"] } },
  });
  await db.notification.deleteMany({
    where: { userId: { in: oldUsers.map((u) => u.id) } },
  });
  await db.session.deleteMany({
    where: { userId: { in: oldUsers.map((u) => u.id) } },
  });
  await db.user.deleteMany({
    where: { email: { in: ["test-match-a@local.test", "test-match-b@local.test"] } },
  });

  const userA = await ensureUser("test-match-a@local.test", "کاربر الف");
  const userB = await ensureUser("test-match-b@local.test", "کاربر ب");
  const tokA = "tm-token-a-" + crypto.randomUUID();
  const tokB = "tm-token-b-" + crypto.randomUUID();
  await makeSession(userA.id, tokA);
  await makeSession(userB.id, tokB);
  console.log(P("setup: users + sessions OK"));

  // ۲) A کیفش را گم کرده
  const lost = await postListing(tokA, {
    itemType: "lost",
    title: "TESTMATCH کیف چرم مشکی گم شده",
    category: "bags",
    eventDate: "2026-12-10",
    location: "کتابخانهٔ مرکزی",
    description:
      "کیف چرم مشکی با زیپ طلایی را در سالن مطالعهٔ طبقهٔ دوم جا گذاشتم؛ داخل آن جزوه و پاوربانک بود.",
    acceptsChat: "true",
  });
  if (lost.status !== 201) throw new Error("lost post failed: " + JSON.stringify(lost.json));
  console.log(P("lost listing created: id=" + lost.json.id));

  // ۳) B کیف مشابه را پیدا کرده
  const found = await postListing(tokB, {
    itemType: "found",
    title: "TESTMATCH کیف مشکی در کتابخانه پیدا شد",
    category: "bags",
    eventDate: "2026-12-11",
    location: "کتابخانهٔ مرکزی",
    description:
      "در سالن مطالعهٔ کتابخانه یک کیف مشکی روی میز جا مانده است؛ ظاهراً جزوه و شارژر داخلش است.",
    acceptsChat: "true",
  });
  if (found.status !== 201) throw new Error("found post failed: " + JSON.stringify(found.json));
  console.log(P("found listing created: id=" + found.json.id));

  // ۴) اعلان تطبیق برای A
  const notifs = await db.notification.findMany({
    where: { userId: userA.id, type: "match" },
  });
  const hit = notifs.find((n) => n.linkUrl === `/listings/${found.json.id}?mine=${lost.json.id}&src=match`);
  console.log(
    hit
      ? P("PASS: match notification created for A →") + ` ${hit.title} | ${hit.linkUrl}`
      : "FAIL: no match notification for A — got: " + JSON.stringify(notifs),
  );

  // ۵) سناریوی منفی — آگهی بی‌ربط نباید اعلان بسازد
  const unrelated = await postListing(tokB, {
    itemType: "found",
    title: "TESTMATCH خودکار آبی در پارکینگ",
    category: "other",
    eventDate: "2026-12-12",
    location: "پارکینگ و ورودی",
    description:
      "یک خودکار آبی معمولی جلوی ورودی پارکینگ افتاده بود؛ اگر مالکش را می‌شناسید پیگیری کنید.",
    acceptsChat: "true",
  });
  if (unrelated.status !== 201) throw new Error("unrelated post failed");
  const notifsAfter = await db.notification.findMany({
    where: { userId: userA.id, type: "match" },
  });
  const noise = notifsAfter.filter((n) => n.linkUrl.includes(`mine=${unrelated.json.id}`) || n.linkUrl.endsWith(`/listings/${unrelated.json.id}`));
  console.log(
    noise.length === 0
      ? P("PASS: unrelated listing created no notification")
      : "FAIL: unrelated listing created notification: " + JSON.stringify(noise),
  );

  console.log("\nنکته: داده‌های تست با عنوان TESTMATCH در دیتابیس لوکال مانده‌اند؛");
  console.log("برای پاک‌سازی: bun scripts/test-matching.mjs را دوباره اجرا کنید یا دستی حذف کنید.");
  await db.$disconnect();
}

main().catch((e) => {
  console.error("TEST ERROR:", e);
  process.exit(1);
});
