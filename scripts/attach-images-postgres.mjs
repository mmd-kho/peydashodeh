/**
 * اتصال تصاویر آماده به آگهی‌های دیتابیس اصلی (Supabase Postgres).
 *
 * عکس‌ها از db/seed-images/<listingId>.png خوانده می‌شوند، در جدول "Image"
 * (bytea) ذخیره و imagePath آگهی روی "db:<uuid>" تنظیم می‌شود — دقیقاً همان
 * درایور ذخیره‌سازی خود سایت؛ بدون نیاز به redeploy.
 *
 * استفاده:
 *   DATABASE_URL="postgresql://...pooler.../postgres" node scripts/attach-images-postgres.mjs
 *   DATABASE_URL="..." node scripts/attach-images-postgres.mjs --all   (جایگزینی عکس موجود ماگ هم)
 *
 * رفتار:
 *  - پیش‌فرض فقط آگهی‌هایی که imagePath ندارند پر می‌شوند.
 *  - با --all عکس آگهی‌هایی که از قبل عکس دارند هم با نسخهٔ جدید جایگزین می‌شود.
 *  - idempotent است: اجرای دوباره کاری نمی‌کند.
 */
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url || !/postgres/i.test(url)) {
  console.error("ERROR: DATABASE_URL (postgres) is required.");
  console.error('Usage: DATABASE_URL="postgresql://..." node scripts/attach-images-postgres.mjs [--all]');
  process.exit(1);
}

const replaceAll = process.argv.includes("--all");
const DIR = path.join(process.cwd(), "db", "seed-images");
const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

const sql = postgres(url, { ssl: "prefer", max: 1, connect_timeout: 30 });

async function main() {
  if (!fs.existsSync(DIR)) {
    console.error("ERROR: db/seed-images not found. Run scripts/gen-listing-images.mjs first.");
    process.exit(1);
  }
  const files = fs
    .readdirSync(DIR)
    .filter((f) => MIME[path.extname(f).toLowerCase()]);

  console.log(`Found ${files.length} local images. replaceAll=${replaceAll}`);

  let attached = 0;
  for (const file of files) {
    const listingId = parseInt(path.basename(file, path.extname(file)), 10);
    if (!Number.isFinite(listingId)) continue;

    const rows = await sql`
      SELECT "id", "imagePath" FROM "Listing" WHERE "id" = ${listingId} LIMIT 1`;
    if (rows.length === 0) {
      console.log(`skip (listing ${listingId} not found on remote)`);
      continue;
    }
    const current = rows[0].imagePath;
    if (current && !replaceAll) {
      console.log(`skip (already has image): ${listingId}`);
      continue;
    }

    const bytes = fs.readFileSync(path.join(DIR, file));
    const mime = MIME[path.extname(file).toLowerCase()];
    const id = randomUUID();

    await sql`INSERT INTO "Image" ("id", "mime", "bytes", "createdAt")
              VALUES (${id}, ${mime}, ${bytes}, NOW())`;
    await sql`UPDATE "Listing" SET "imagePath" = ${"db:" + id}, "updatedAt" = NOW()
              WHERE "id" = ${listingId}`;
    attached++;
    console.log(`attached: ${listingId} -> db:${id.slice(0, 8)}… (${(bytes.length / 1024).toFixed(0)} KB)`);
  }

  const [{ count: imgCount }] = await sql`SELECT COUNT(*)::int AS count FROM "Image"`;
  const [{ count: withImg }] = await sql`SELECT COUNT(*)::int AS count FROM "Listing" WHERE "imagePath" IS NOT NULL`;
  console.log(`\nAttached ${attached} images. Remote now: ${withImg} listings with image, ${imgCount} Image rows.`);

  await sql.end();
  process.exit(0);
}

main().catch((e) => {
  console.error("FAILED:", e.message ?? e);
  process.exit(1);
});
