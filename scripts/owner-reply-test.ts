// پاسخ مالک به آخرین گفتگو — برای تست polling زنده
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const claim = await db.claimRequest.findFirst({ orderBy: { id: "desc" } });
if (!claim) {
  console.log("no claim found");
  process.exit(0);
}
const listing = await db.listing.findUnique({
  where: { id: claim.listingId },
  select: { manageToken: true },
});
const res = await fetch(
  `http://localhost:3000/api/threads/owner/${listing?.manageToken}/${claim.id}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      body: "سلام! لطفاً بگویید داخل ماگ چه نوشیدنی‌ای ریخته شده بود؟",
    }),
  },
);
console.log("owner reply:", res.status);
await db.$disconnect();
