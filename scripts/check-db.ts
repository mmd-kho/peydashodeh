// اتصال سریع به دیتابیس عملیاتی و اجرای یک کوئری ساده
import postgres from "postgres";

const url =
  process.env.PROD_DB_URL ??
  "postgresql://REDACTED:REDACTED@aws-0-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1";

const sql = postgres(url, { connect_timeout: 15, max: 1 });

try {
  const rows = await sql`select count(*)::int as count from "Listing"`;
  console.log("OK — listings:", rows[0].count);
} catch (err) {
  console.log("FAIL:", (err as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
