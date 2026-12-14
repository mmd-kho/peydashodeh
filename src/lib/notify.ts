import { db } from "@/lib/db";

/** انواع اعلان درون‌سایتی. */
export type NotificationType =
  | "new_claim"
  | "new_message"
  | "claim_accepted"
  | "claim_rejected"
  | "match";

/**
 * ساخت یک اعلان برای کاربر. خطای اعلان هرگز نباید عملیات اصلی را بشکند،
 * پس داخل همین تابع مدیریت می‌شود.
 */
export async function notifyUser(
  userId: number,
  data: {
    type: NotificationType;
    title: string;
    body?: string;
    linkUrl?: string;
  },
): Promise<void> {
  try {
    await db.notification.create({
      data: {
        userId,
        type: data.type,
        title: data.title,
        body: data.body ?? "",
        linkUrl: data.linkUrl ?? "/",
      },
    });
  } catch (err) {
    console.error("notifyUser failed:", err);
  }
}
