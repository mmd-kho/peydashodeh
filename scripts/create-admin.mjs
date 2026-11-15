/**
 * Creates or updates the site admin account.
 *  - Local (no --url): uses Prisma against local SQLite.
 *  - Remote (--url postgres://...): uses raw SQL via postgresjs.
 * Scrypt hash format matches src/lib/auth.ts ("s1$salt$hash").
 *
 * Usage:
 *   node scripts/create-admin.mjs --email admin@peydashodeh.ir --password XXX --name "مدیر سامانه"
 *   node scripts/create-admin.mjs --url "postgres://..." --email ... --password ...
 */
import { randomBytes, scrypt as _scrypt } from "crypto";
import { promisify } from "util";

const scrypt = promisify(_scrypt);

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const email = (arg("email") ?? "admin@peydashodeh.ir").trim().toLowerCase();
const password = arg("password");
const name = arg("name") ?? "مدیر سامانه";
const url = arg("url");

if (!password || password.length < 8) {
  console.error("ERROR: --password must be at least 8 characters.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = await scrypt(password, salt, 64);
const passwordHash = `s1$${salt}$${hash.toString("hex")}`;

if (!url) {
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient();
  try {
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      await db.user.update({
        where: { email },
        data: { passwordHash, name, role: "admin" },
      });
      console.log(`admin updated locally: ${email}`);
    } else {
      await db.user.create({
        data: { email, passwordHash, name, role: "admin" },
      });
      console.log(`admin created locally: ${email}`);
    }
  } finally {
    await db.$disconnect();
  }
} else {
  const { default: postgres } = await import(
    "/tmp/dbops/node_modules/postgres/src/index.js"
  ).catch(() =>
    import("/tmp/pgprobe/node_modules/postgres/src/index.js").catch(
      () => ({ default: null }),
    ),
  );
  if (!postgres) {
    console.error(
      "postgresjs not available — install it or run locally with prisma instead.",
    );
    process.exit(1);
  }
  const sql = postgres(url, { connect_timeout: 15, max: 1 });
  try {
    const rows = await sql`SELECT id FROM "User" WHERE email = ${email}`;
    if (rows.length) {
      await sql`UPDATE "User" SET "passwordHash" = ${passwordHash}, name = ${name}, role = 'admin' WHERE email = ${email}`;
      console.log(`admin updated on remote: ${email}`);
    } else {
      await sql`INSERT INTO "User" (email, "passwordHash", name, role) VALUES (${email}, ${passwordHash}, ${name}, 'admin')`;
      console.log(`admin created on remote: ${email}`);
    }
  } finally {
    await sql.end({ timeout: 2 });
  }
}
