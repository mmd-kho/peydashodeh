// ساخت نشست آزمایشی ادمین در دیتابیس لوکال برای تست صفحهٔ آمار
// usage: node scripts/make-test-session.mjs
import { createHash, randomBytes } from "crypto";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const admin = await db.user.findFirst({ where: { role: "admin" } });
if (!admin) {
  console.error("no admin user found");
  process.exit(1);
}
const token = randomBytes(32).toString("hex");
const tokenHash = createHash("sha256").update(token).digest("hex");
const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
await db.session.create({
  data: { tokenHash, userId: admin.id, expiresAt },
});
console.log("email:", admin.email);
console.log("token:", token);
await db.$disconnect();
