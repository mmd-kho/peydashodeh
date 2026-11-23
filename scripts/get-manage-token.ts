// گرفتن یک توکن مدیریتی برای تست صفحهٔ مدیریت
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const l = await db.listing.findFirst({
  where: { title: { contains: "ماگ" } },
  select: { id: true, title: true, manageToken: true },
});
console.log(JSON.stringify(l));
await db.$disconnect();
