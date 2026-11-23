// مهاجرت مرحلهٔ چهارم روی دیتابیس عملیاتی Supabase:
// ۱) فعال‌سازی افزونهٔ جست‌وجوی هوشمند (pg_trgm) + ایندکس‌ها
// ۲) جدول اعلان‌ها
// ۳) ستون‌های گفتگوی زنده روی ClaimRequest
// اجرا: bun scripts/supabase-phase4.ts   (PROD_DB_URL از محیط خوانده می‌شود)
import postgres from "postgres";

const url =
  process.env.PROD_DB_URL ??
  "postgresql://REDACTED:REDACTED@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1";

const sql = postgres(url, { connect_timeout: 15, max: 1 });

async function main() {
  // ۱) جست‌وجوی هوشمند
  await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`;
  console.log("pg_trgm ready");

  await sql`CREATE INDEX IF NOT EXISTS "Listing_title_trgm_idx"
    ON "Listing" USING GIN ("title" gin_trgm_ops)`;
  await sql`CREATE INDEX IF NOT EXISTS "Listing_description_trgm_idx"
    ON "Listing" USING GIN ("descriptionPublic" gin_trgm_ops)`;
  await sql`CREATE INDEX IF NOT EXISTS "Listing_location_trgm_idx"
    ON "Listing" USING GIN ("locationText" gin_trgm_ops)`;
  console.log("trigram indexes ready");

  // ۲) جدول اعلان‌ها
  await sql`
    CREATE TABLE IF NOT EXISTS "Notification" (
      "id" SERIAL PRIMARY KEY,
      "userId" INTEGER NOT NULL,
      "type" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "body" TEXT NOT NULL DEFAULT '',
      "linkUrl" TEXT NOT NULL DEFAULT '/',
      "readAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
    )`;
  await sql`CREATE INDEX IF NOT EXISTS "Notification_userId_createdAt_idx"
    ON "Notification"("userId", "createdAt" DESC)`;
  console.log("Notification table ready");

  // ۳) ستون‌های گفتگوی زنده
  const cols = await sql<{ column_name: string }[]>`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = 'ClaimRequest'`;
  const names = new Set(cols.map((c) => c.column_name));

  if (!names.has("claimantUserId")) {
    await sql`ALTER TABLE "ClaimRequest" ADD COLUMN "claimantUserId" INTEGER`;
    await sql`ALTER TABLE "ClaimRequest" ADD CONSTRAINT "ClaimRequest_claimantUserId_fkey"
      FOREIGN KEY ("claimantUserId") REFERENCES "User"("id")
      ON DELETE SET NULL ON UPDATE CASCADE`;
    console.log("added claimantUserId");
  }
  if (!names.has("claimantLastReadId")) {
    await sql`ALTER TABLE "ClaimRequest" ADD COLUMN "claimantLastReadId" INTEGER NOT NULL DEFAULT 0`;
    console.log("added claimantLastReadId");
  }
  if (!names.has("ownerLastReadId")) {
    await sql`ALTER TABLE "ClaimRequest" ADD COLUMN "ownerLastReadId" INTEGER NOT NULL DEFAULT 0`;
    console.log("added ownerLastReadId");
  }

  // وضعیت منقضی‌شده — ستون متنی است؛ محدودیت ایندکسی ندارد، فقط چک می‌کنیم
  const expiredRows = await sql<{ count: number }[]>`
    SELECT COUNT(*)::int AS count FROM "Listing" WHERE status = 'expired'`;
  console.log("expired listings currently:", expiredRows[0]?.count ?? 0);

  console.log("migration phase-4 done");
}

try {
  await main();
} catch (err) {
  console.error("MIGRATION FAILED:", (err as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
