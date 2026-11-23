// تست موقت چرخهٔ چت زنده: ساخت claim موقت → ارسال/دریافت پیام با API → پاکسازی
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const listing = await db.listing.findFirst({ orderBy: { id: "asc" } });
  if (!listing) throw new Error("no listing");

  const claim = await db.claimRequest.create({
    data: {
      listingId: listing.id,
      claimToken: "test-claim-token-123",
      claimantName: "تست‌کننده",
      contact: "09120000000",
      evidence: "این یک شواهد مالکیت برای تست سیستم است — حداقل بیست نویسه.",
      claimantUserId: null,
    },
  });
  console.log("claim id:", claim.id, "token:", claim.claimToken);

  // پیام درخواست‌کننده با API
  let res = await fetch(`http://localhost:3000/api/threads/claim/${claim.claimToken}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: "سلام، این وسیله مال من است." }),
  });
  console.log("claimant POST:", res.status, await res.text());

  // خواندن از طرف مالک
  res = await fetch(
    `http://localhost:3000/api/threads/owner/test-manage-token-x/${claim.id}?after=0`,
  );
  if (res.status === 404) {
    // توکن مدیریتی معتبر نیست — فقط برای تست، از مسیر owner با توکن واقعی آگهی
    const withToken = await db.listing.findUnique({
      where: { id: listing.id },
      select: { manageToken: true },
    });
    res = await fetch(
      `http://localhost:3000/api/threads/owner/${withToken?.manageToken}/${claim.id}?after=0`,
    );
  }
  const snapshot = await res.json();
  console.log("owner GET:", res.status, JSON.stringify(snapshot, null, 2));

  // پاسخ مالک
  const withToken = await db.listing.findUnique({
    where: { id: listing.id },
    select: { manageToken: true },
  });
  res = await fetch(
    `http://localhost:3000/api/threads/owner/${withToken?.manageToken}/${claim.id}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: "سلام، لطفاً نشانهٔ داخل کیف را بگویید." }),
    },
  );
  console.log("owner POST:", res.status);

  // polling درخواست‌کننده — پیام جدید + تیک خوانده‌شده
  res = await fetch(
    `http://localhost:3000/api/threads/claim/${claim.claimToken}?after=1`,
  );
  const delta = await res.json();
  console.log("claimant poll after=1:", JSON.stringify(delta, null, 2));

  // پاکسازی
  await db.claimRequest.delete({ where: { id: claim.id } });
  console.log("cleanup done");
}

main()
  .catch((e) => {
    console.error("TEST FAILED:", e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
