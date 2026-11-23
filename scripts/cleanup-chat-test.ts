// پاکسازی دادهٔ تست گفتگو از دیتابیس لوکال
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const test = await db.claimRequest.findFirst({
  where: { claimantName: "تست‌کنندهٔ چت" },
});
if (test) {
  await db.claimRequest.delete({ where: { id: test.id } });
  console.log("test claim deleted:", test.id);
} else {
  console.log("no test claim found");
}
await db.$disconnect();
