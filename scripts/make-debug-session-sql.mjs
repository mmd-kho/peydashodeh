// نشست موقت اشکال‌زدایی روی production با postgresjs (مستقل از provider پرایزما)
// usage: SUPABASE_DB_URL="postgres://..." node scripts/make-debug-session-sql.mjs
import { createHash, randomBytes } from "crypto";
import postgres from "postgres";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("need SUPABASE_DB_URL");
  process.exit(1);
}
const sql = postgres(url, { prepare: false });

const admins = await sql`SELECT id, email, role FROM "User" WHERE role = 'admin' LIMIT 1`;
if (admins.length === 0) throw new Error("no admin user");

const token = randomBytes(32).toString("hex");
const tokenHash = createHash("sha256").update(token).digest("hex");
await sql`INSERT INTO "Session" (id, "tokenHash", "userId", "expiresAt")
  VALUES (gen_random_uuid()::text, ${tokenHash}, ${admins[0].id}, now() + interval '1 hour')`;
console.log(token);
await sql.end();
