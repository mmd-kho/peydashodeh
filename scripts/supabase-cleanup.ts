/** Removes E2E test data from target Supabase.
 *  Run with: SUPABASE_DB_URL="postgres://..." bun scripts/supabase-cleanup.ts */
import postgres from "postgres";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("ERROR: set SUPABASE_DB_URL environment variable.");
  process.exit(1);
}
const sql = postgres(url, { connect_timeout: 15, max: 1 });

try {
  const listingId = Number(process.argv[2] ?? 0);
  if (!listingId) {
    console.error("Usage: bun supabase-cleanup.ts <listingId>");
    process.exit(1);
  }
  await sql`DELETE FROM "Listing" WHERE "id" = ${listingId}`;
  await sql.unsafe(
    `SELECT setval(pg_get_serial_sequence('"Listing"','id'), 1025)`,
  );
  const counts = await sql.unsafe(`
    SELECT (SELECT count(*)::int FROM "Listing") AS listings,
           (SELECT count(*)::int FROM "ClaimRequest") AS claims,
           (SELECT count(*)::int FROM "Report") AS reports`);
  console.log("cleanup:", JSON.stringify(counts[0]));
} finally {
  await sql.end({ timeout: 2 });
}
