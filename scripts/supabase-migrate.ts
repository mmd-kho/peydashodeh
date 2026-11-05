/**
 * Phase-2 migration on Supabase Postgres (idempotent).
 * Adds User/Session/Image/ClaimRequest/ThreadMessage/Report tables and
 * new Listing columns; backfills manageToken for existing rows.
 *
 * Run with (connection string from env — never hardcoded):
 *   SUPABASE_DB_URL="postgres://..." bun scripts/supabase-migrate.ts
 */
import postgres from "postgres";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error("ERROR: set SUPABASE_DB_URL environment variable.");
  process.exit(1);
}
const sql = postgres(url, { connect_timeout: 15, max: 1, idle_timeout: 2 });

try {
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "User" (
      "id" SERIAL PRIMARY KEY,
      "email" TEXT NOT NULL UNIQUE,
      "passwordHash" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "role" TEXT NOT NULL DEFAULT 'user',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`);
  console.log("User: OK");

  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "Session" (
      "id" TEXT PRIMARY KEY,
      "tokenHash" TEXT NOT NULL UNIQUE,
      "userId" INTEGER NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`);
  await sql.unsafe(`CREATE INDEX IF NOT EXISTS "Session_userId_idx" ON "Session"("userId");`);
  console.log("Session: OK");

  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "Image" (
      "id" TEXT PRIMARY KEY,
      "mime" TEXT NOT NULL,
      "bytes" BYTEA NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`);
  console.log("Image: OK");

  await sql.unsafe(`
    ALTER TABLE "Listing"
      ADD COLUMN IF NOT EXISTS "manageToken" TEXT,
      ADD COLUMN IF NOT EXISTS "createdByUserId" INTEGER,
      ADD COLUMN IF NOT EXISTS "handedOverTo" TEXT,
      ADD COLUMN IF NOT EXISTS "handedOverAt" TIMESTAMP(3);`);
  await sql.unsafe(
    `CREATE UNIQUE INDEX IF NOT EXISTS "Listing_manageToken_key" ON "Listing"("manageToken");`,
  );
  console.log("Listing columns: OK");

  // Backfill manage tokens for legacy rows
  const missing = await sql`
    SELECT count(*)::int AS n FROM "Listing" WHERE "manageToken" IS NULL`;
  if (missing[0].n > 0) {
    await sql.unsafe(
      `UPDATE "Listing" SET "manageToken" = encode(gen_random_bytes(20), 'hex') WHERE "manageToken" IS NULL`,
    );
  }
  console.log(`manageToken backfill: ${missing[0].n} rows filled`);

  await sql.unsafe(`
    DO $$ BEGIN
      ALTER TABLE "Listing" ADD CONSTRAINT "Listing_createdByUserId_fkey"
        FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE SET NULL;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;`);

  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "ClaimRequest" (
      "id" SERIAL PRIMARY KEY,
      "listingId" INTEGER NOT NULL REFERENCES "Listing"("id") ON DELETE CASCADE,
      "claimToken" TEXT NOT NULL UNIQUE,
      "claimantName" TEXT NOT NULL,
      "contact" TEXT NOT NULL,
      "evidence" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'pending',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`);
  await sql.unsafe(`CREATE INDEX IF NOT EXISTS "ClaimRequest_listingId_idx" ON "ClaimRequest"("listingId");`);
  console.log("ClaimRequest: OK");

  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "ThreadMessage" (
      "id" SERIAL PRIMARY KEY,
      "claimRequestId" INTEGER NOT NULL REFERENCES "ClaimRequest"("id") ON DELETE CASCADE,
      "senderRole" TEXT NOT NULL,
      "body" TEXT NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`);
  await sql.unsafe(`CREATE INDEX IF NOT EXISTS "ThreadMessage_claimRequestId_idx" ON "ThreadMessage"("claimRequestId");`);
  console.log("ThreadMessage: OK");

  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS "Report" (
      "id" SERIAL PRIMARY KEY,
      "listingId" INTEGER NOT NULL REFERENCES "Listing"("id") ON DELETE CASCADE,
      "reason" TEXT NOT NULL,
      "details" TEXT NOT NULL DEFAULT '',
      "status" TEXT NOT NULL DEFAULT 'open',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`);
  await sql.unsafe(`CREATE INDEX IF NOT EXISTS "Report_listingId_idx" ON "Report"("listingId");`);
  console.log("Report: OK");

  // Sequence fixes for tables created earlier with explicit ids
  await sql.unsafe(`SELECT setval(pg_get_serial_sequence('"Listing"','id'), GREATEST((SELECT MAX("id") FROM "Listing"), 1025))`);

  const counts = await sql.unsafe(`
    SELECT
      (SELECT count(*)::int FROM "Listing") AS listings,
      (SELECT count(*)::int FROM "User") AS users,
      (SELECT count(*)::int FROM "Listing" WHERE "manageToken" IS NULL) AS missing_tokens`);
  console.log("final:", JSON.stringify(counts[0]));
} finally {
  await sql.end({ timeout: 2 });
}
