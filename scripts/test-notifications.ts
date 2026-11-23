// تست موقت اعلان‌ها: کاربر و نشست موقت → GET/POST /api/notifications → پاکسازی
import { PrismaClient } from "@prisma/client";
import { createHash } from "crypto";

const db = new PrismaClient();
const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

async function main() {
  const user = await db.user.create({
    data: {
      email: "test-notif@example.com",
      passwordHash: "s1$test$hash",
      name: "کاربر تست",
      role: "user",
    },
  });

  await db.session.create({
    data: { tokenHash: hashToken("test-session-token"), userId: user.id, expiresAt: new Date(Date.now() + 86400000) },
  });

  await db.notification.create({
    data: {
      userId: user.id,
      type: "new_claim",
      title: "درخواست پیگیری جدید برای آگهی شما",
      body: "تست اعلان",
      linkUrl: "/listings",
    },
  });

  const headers = { cookie: "pd_session=test-session-token" };

  let res = await fetch("http://localhost:3000/api/notifications", { headers });
  const data = await res.json();
  console.log("GET:", res.status, "unread:", data.unreadCount, "items:", data.items?.length);

  res = await fetch("http://localhost:3000/api/notifications", { method: "POST", headers });
  console.log("POST mark-read:", res.status);

  res = await fetch("http://localhost:3000/api/notifications", { headers });
  const after = await res.json();
  console.log("after read: unread =", after.unreadCount);

  // پاکسازی
  await db.notification.deleteMany({ where: { userId: user.id } });
  await db.session.deleteMany({ where: { userId: user.id } });
  await db.user.delete({ where: { id: user.id } });
  console.log("cleanup done");
}

main()
  .catch((e) => {
    console.error("TEST FAILED:", e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
