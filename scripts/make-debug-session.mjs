// نشست موقت اشکال‌زدایی روی دیتابیس production — فقط برای تست صفحهٔ آمار
// در پایان باید با scripts/remove-debug-session.mjs حذف شود.
import { createHash, randomBytes } from "crypto";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const admin = await db.user.findFirst({ where: { role: "admin" } });
if (!admin) throw new Error("no admin user");

const token = randomBytes(32).toString("hex");
const tokenHash = createHash("sha256").update(token).digest("hex");
await db.session.create({
  data: {
    tokenHash,
    userId: admin.id,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  },
});
console.log(token);
await db.$disconnect();
