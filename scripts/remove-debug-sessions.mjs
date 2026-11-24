// حذف نشست‌های اشکال‌زدایی از production — فقط نشست‌های یک‌ساعتهٔ امروز
// usage: SUPABASE_DB_URL="..." node scripts/remove-debug-sessions.mjs
import postgres from "postgres";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("need SUPABASE_DB_URL");
  process.exit(1);
}
const sql = postgres(url, { prepare: false });

// نشست‌های واقعی کاربر تا ۲۰۲۶-۱۲-۰۵ اعتبار دارند؛ نشست‌های دیباگ امروز منقضی‌اند
const del = await sql`DELETE FROM "Session" WHERE "expiresAt" < '2026-11-25' RETURNING id`;
console.log("deleted debug sessions:", del.length);
const left = await sql`SELECT count(*)::int AS c FROM "Session"`;
console.log("remaining sessions:", left[0].c);
await sql.end();
