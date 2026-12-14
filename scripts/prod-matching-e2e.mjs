/**
 * تست انت‌به‌انتهای فیچر تطبیق روی production (Supabase PostgreSQL).
 * اجرا (فقط با env):
 *   DATABASE_URL="postgres://..." BASE="https://peydashodeh.vercel.app" bun scripts/prod-matching-e2e.mjs
 *
 * سناریو مثل نسخهٔ لوکال: دو کاربر موقتی + آگهی گم‌شده/پیداشدهٔ مشابه +
 * بررسی اعلان تطبیق + در انتها پاک‌سازی کامل داده‌های موقت.
 * رشتهٔ اتصال فقط از env خوانده می‌شود و در هیچ فایلی ذخیره نمی‌شود.
 */
import postgres from "postgres";
import crypto from "crypto";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("ERROR: DATABASE_URL env var required (never hardcode it here)");
  process.exit(1);
}
const BASE = process.env.BASE ?? "https://peydashodeh.vercel.app";
const sql = postgres(url, { ssl: "require", max: 3 });
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");
const EMAILS = ["prod-match-a@local.test", "prod-match-b@local.test"];
const TOK_A = "prod-e2e-a-" + crypto.randomUUID();
const TOK_B = "prod-e2e-b-" + crypto.randomUUID();
let keepSessionsForBrowser = false;

async function cleanup() {
  await sql`DELETE FROM "Listing" WHERE title LIKE 'TESTMATCH%'`;
  await sql`DELETE FROM "Notification" USING "User" WHERE "Notification"."userId" = "User"."id" AND "User".email = ANY(${EMAILS})`;
  if (!keepSessionsForBrowser) {
    await sql`DELETE FROM "Session" USING "User" WHERE "Session"."userId" = "User"."id" AND "User".email = ANY(${EMAILS})`;
    await sql`DELETE FROM "User" WHERE email = ANY(${EMAILS})`;
    console.log("cleanup: all temp data removed");
  } else {
    console.log("cleanup: listings+notifications removed; sessions/users kept for browser test");
  }
}

async function ensureUser(email, name) {
  const rows = await sql`SELECT id FROM "User" WHERE email = ${email}`;
  if (rows.length) return rows[0].id;
  const [row] = await sql`INSERT INTO "User" (email, "passwordHash", name, role)
    VALUES (${email}, 's1$prod$test', ${name}, 'user') RETURNING id`;
  return row.id;
}

async function makeSession(userId, token) {
  const h = sha(token);
  await sql`DELETE FROM "Session" WHERE "tokenHash" = ${h}`;
  await sql`INSERT INTO "Session" ("id","tokenHash","userId","expiresAt")
    VALUES (gen_random_uuid()::text, ${h}, ${userId}, now() + interval '1 day')`;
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

try {
  await cleanup(); // پاک‌سازی بقایای احتمالی اجرای قبلی

  const idA = await ensureUser(EMAILS[0], "تست الف");
  const idB = await ensureUser(EMAILS[1], "تست ب");
  await makeSession(idA, TOK_A);
  await makeSession(idB, TOK_B);
  console.log("setup: temp users + sessions OK");

  const lost = await postListing(TOK_A, {
    itemType: "lost",
    title: "TESTMATCH کیف لپ‌تاپ خاکستری گم شده",
    category: "bags",
    eventDate: "2026-12-12",
    location: "دانشکدهٔ فنی و مهندسی",
    description:
      "کیف لپ‌تاپ خاکستری با نشان دانشگاه در کلاس ۲۰۴ جا مانده است؛ داخل آن ماوس و جزوه شبکه بود.",
    acceptsChat: "true",
  });
  if (lost.status !== 201) throw new Error("lost failed: " + JSON.stringify(lost.json));
  console.log("lost listing:", lost.json.id);

  const found = await postListing(TOK_B, {
    itemType: "found",
    title: "TESTMATCH کیف لپ‌تاپ در کلاس ۲۰۴ پیدا شد",
    category: "bags",
    eventDate: "2026-12-13",
    location: "دانشکدهٔ فنی و مهندسی",
    description:
      "یک کیف لپ‌تاپ خاکستری در کلاس ۲۰۴ دانشکدهٔ فنی پیدا شد؛ به تحویلگاه داده می‌شود پس از احراز مالکیت.",
    acceptsChat: "true",
  });
  if (found.status !== 201) throw new Error("found failed: " + JSON.stringify(found.json));
  console.log("found listing:", found.json.id);

  const notif = await sql`SELECT n.title, n."linkUrl" FROM "Notification" n
    WHERE n."userId" = ${idA} AND n.type = 'match'
      AND n."linkUrl" = ${`/listings/${found.json.id}?mine=${lost.json.id}&src=match`}`;
  if (notif.length === 1) {
    console.log("PASS: production match notification OK →", notif[0].linkUrl);
  } else {
    throw new Error("FAIL: notification rows = " + notif.length);
  }

  // داده‌ها را برای تست مرورگر صفحهٔ «آگهی‌های من» نگه می‌داریم
  keepSessionsForBrowser = true;
  await cleanup();
  console.log("browser session cookie B:", TOK_B);
} catch (e) {
  console.error("E2E ERROR:", e.message);
  keepSessionsForBrowser = false;
  await cleanup();
  process.exitCode = 1;
} finally {
  await sql.end();
}
