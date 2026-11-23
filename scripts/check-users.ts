// فهرست کاربران و تعداد درخواست‌های لوکال
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const users = await db.user.findMany({
  select: { id: true, email: true, name: true, role: true },
});
console.log(JSON.stringify(users, null, 1));
console.log("claims:", await db.claimRequest.count());
await db.$disconnect();
