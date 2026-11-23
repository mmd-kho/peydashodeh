// تست مستقیم کوئری جست‌وجوی هوشمند روی دیتابیس عملیاتی
import postgres from "postgres";

const url =
  process.env.PROD_DB_URL ??
  "postgresql://REDACTED:REDACTED@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1";

const sql = postgres(url, { connect_timeout: 15, max: 1 });
const q = "کیف";

try {
  const rows = await sql`
    SELECT id,
      GREATEST(
        similarity("title", ${q}),
        similarity("descriptionPublic", ${q}),
        similarity("locationText", ${q})
      ) + (CASE WHEN "title" ILIKE ${`%${q}%`} THEN 0.4 ELSE 0 END) AS score
    FROM "Listing"
    WHERE ("title" % ${q} OR "descriptionPublic" % ${q} OR "locationText" % ${q}
      OR "title" ILIKE ${`%${q}%`} OR "descriptionPublic" ILIKE ${`%${q}%`} OR "locationText" ILIKE ${`%${q}%`})
    LIMIT 5`;
  console.log("smart query OK, rows:", rows.length);
  console.log(rows.map((r) => `id=${r.id} score=${Number(r.score).toFixed(3)}`).join(" | "));
} catch (err) {
  console.log("SMART QUERY FAIL:", (err as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
