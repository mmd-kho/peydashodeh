// ساخت نشست آزمایشی با توکن مشخص برای تست مرورگر
// usage: bun scripts/make-browser-session.mjs <email> <token>
import { createHash } from "crypto";
import { PrismaClient } from "@prisma/client";

const [, , email, token] = process.argv;
if (!email || !token) {
  console.error("usage: bun scripts/make-browser-session.mjs <email> <token>");
  process.exit(1);
}
const db = new PrismaClient();
const user = await db.user.findUnique({ where: { email } });
if (!user) {
  console.error("user not found:", email);
  process.exit(1);
}
const tokenHash = createHash("sha256").update(token).digest("hex");
await db.session.deleteMany({ where: { tokenHash } });
await db.session.create({
  data: {
    tokenHash,
    userId: user.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  },
});
console.log("session ready:", user.name, `<${email}>`, "cookie value:", token);
await db.$disconnect();
