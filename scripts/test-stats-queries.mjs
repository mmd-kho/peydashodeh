// بازتولید دقیق کوئری‌های صفحهٔ آمار روی دیتابیس داده‌شده
// usage: DATABASE_URL=... node scripts/test-stats-queries.mjs
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const DAY = 86_400_000;
const TEHRAN_OFFSET = 210 * 60_000;
const now = new Date();
const since30 = new Date(now.getTime() - 29 * DAY);
const since7 = new Date(now.getTime() - 7 * DAY);
const dayKey = (d) =>
  new Date(d.getTime() + TEHRAN_OFFSET).toISOString().slice(0, 10);
const startOfTodayTehran = new Date(new Date(dayKey(now)).getTime() - TEHRAN_OFFSET);

const queries = {
  totalListings: () => db.listing.count(),
  handedListings: () => db.listing.count({ where: { status: "handed_over" } }),
  recent7Listings: () => db.listing.count({ where: { createdAt: { gte: since7 } } }),
  todayListings: () => db.listing.count({ where: { createdAt: { gte: startOfTodayTehran } } }),
  statusGroups: () => db.listing.groupBy({ by: ["status"], _count: { _all: true } }),
  categoryGroups: () => db.listing.groupBy({ by: ["category"], _count: { _all: true } }),
  recentRows: () =>
    db.listing.findMany({ where: { createdAt: { gte: since30 } }, select: { createdAt: true, itemType: true } }),
  handoverRows: () =>
    db.listing.findMany({ where: { handedOverAt: { not: null } }, select: { createdAt: true, handedOverAt: true } }),
  topLocations: () =>
    db.listing.groupBy({
      by: ["locationText"],
      _count: { _all: true },
      orderBy: { _count: { locationText: "desc" } },
      take: 8,
    }),
  claimGroups: () => db.claimRequest.groupBy({ by: ["status"], _count: { _all: true } }),
  totalClaims: () => db.claimRequest.count(),
  totalMessages: () => db.threadMessage.count(),
  totalUsers: () => db.user.count(),
  totalAdmins: () => db.user.count({ where: { role: "admin" } }),
  totalReports: () => db.report.count(),
  openReports: () => db.report.count({ where: { status: "open" } }),
};

let failed = 0;
for (const [name, fn] of Object.entries(queries)) {
  try {
    const r = await fn();
    console.log("OK  ", name, Array.isArray(r) ? `rows=${r.length}` : `=${r}`);
  } catch (e) {
    failed++;
    console.log("FAIL", name, "::", e.message.slice(0, 300));
  }
}
console.log(failed === 0 ? "ALL QUERIES PASSED" : `${failed} QUERIES FAILED`);
await db.$disconnect();
