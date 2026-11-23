import { db } from "@/lib/db";
import { LISTING_EXPIRY_DAYS } from "@/lib/constants";

/**
 * انقضای خودکار آگهی‌های قدیمی: آگهی‌های فعال‌تر از ۹۰ روز به وضعیت
 * «منقضی‌شده» می‌روند و از فهرست عمومی کنار می‌روند.
 * برای جلوگیری از فشار بی‌دلیل روی دیتابیس، هر حداکثر ۶ ساعت یک‌بار اجرا می‌شود.
 */
let lastSweep = 0;
const SWEEP_INTERVAL_MS = 6 * 60 * 60 * 1000;

export async function maybeExpireOldListings(): Promise<void> {
  const now = Date.now();
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;

  try {
    const cutoff = new Date(now - LISTING_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
    const result = await db.listing.updateMany({
      where: { status: "active", createdAt: { lt: cutoff } },
      data: { status: "expired" },
    });
    if (result.count > 0) {
      console.log(`Expiry sweep: ${result.count} listing(s) marked expired.`);
    }
  } catch (err) {
    console.error("Expiry sweep failed:", err);
  }
}
