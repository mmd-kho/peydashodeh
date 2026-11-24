// ساخت کاربر ادمین + نشست آزمایشی روی هر DATABASE_URL داده‌شده
// usage: DATABASE_URL=... node scripts/make-pg-admin-session.mjs
import { createHash, randomBytes, scrypt as _scrypt, randomBytes as rb } from "crypto";
import { promisify } from "util";
import { PrismaClient } from "@prisma/client";

const scrypt = promisify(_scrypt);
const db = new PrismaClient();

const salt = rb(16).toString("hex");
const hash = await scrypt("testadmin1234", salt, 64);
const passwordHash = `s1$${salt}$${hash.toString("hex")}`;

const admin = await db.user.upsert({
  where: { email: "admin@test.local" },
  update: { role: "admin" },
  create: {
    email: "admin@test.local",
    passwordHash,
    name: "مدیر تست",
    role: "admin",
  },
});

const token = randomBytes(32).toString("hex");
const tokenHash = createHash("sha256").update(token).digest("hex");
await db.session.create({
  data: { tokenHash, userId: admin.id, expiresAt: new Date(Date.now() + 86400000) },
});
console.log("token:", token);
await db.$disconnect();
