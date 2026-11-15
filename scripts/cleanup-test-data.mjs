/** Cleans local test artifacts created during E2E verification. */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
try {
  await db.threadMessage.deleteMany({});
  await db.claimRequest.deleteMany({});
  await db.report.deleteMany({});
  await db.listing.delete({ where: { id: 1026 } }); // تست آپلود عکس
  await db.listing.update({
    where: { id: 1014 },
    data: { status: "active", handedOverTo: null, handedOverAt: null },
  });
  await db.user.deleteMany({ where: { email: "sara.test@example.com" } });
  await db.image.deleteMany({});
  const l = await db.listing.count();
  const u = await db.user.count();
  console.log(`cleanup done — listings: ${l}, users: ${u}`);
} finally {
  await db.$disconnect();
}
