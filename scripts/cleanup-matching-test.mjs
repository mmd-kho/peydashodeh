// پاک‌سازی داده‌های تست تطبیق از دیتابیس لوکال
// usage: bun scripts/cleanup-matching-test.mjs
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const emails = ["test-match-a@local.test", "test-match-b@local.test"];

await db.listing.deleteMany({ where: { title: { startsWith: "TESTMATCH" } } });
const users = await db.user.findMany({ where: { email: { in: emails } } });
await db.notification.deleteMany({
  where: { userId: { in: users.map((u) => u.id) } },
});
await db.session.deleteMany({
  where: { userId: { in: users.map((u) => u.id) } },
});
await db.user.deleteMany({ where: { email: { in: emails } } });
console.log("local test data cleaned");
await db.$disconnect();
