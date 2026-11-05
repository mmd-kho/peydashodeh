/** Backfills manageToken for legacy listings (local sqlite). */
import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";

const db = new PrismaClient();
try {
  const rows = await db.listing.findMany({ where: { manageToken: null } });
  for (const r of rows) {
    await db.$executeRawUnsafe(
      "UPDATE Listing SET manageToken = ? WHERE id = ?",
      randomBytes(20).toString("hex"),
      r.id,
    );
  }
  const total = await db.listing.count();
  const missing = await db.listing.count({ where: { manageToken: null } });
  console.log(`listings: ${total} | without token: ${missing}`);
} finally {
  await db.$disconnect();
}
