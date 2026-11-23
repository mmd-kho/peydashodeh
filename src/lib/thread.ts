import { db } from "@/lib/db";
import { notifyUser } from "@/lib/notify";

/** نقش بینندهٔ گفتگو — مشخص می‌کند «پیام من» کدام‌ها هستند. */
export type ThreadViewerRole = "claimant" | "owner" | "admin";

export interface ThreadMessageDTO {
  id: number;
  senderRole: string;
  body: string;
  createdAt: string;
}

export interface ThreadSnapshot {
  claimId: number;
  claimStatus: string;
  claimantName: string;
  listingTitle: string;
  messages: ThreadMessageDTO[];
  /** آخرین پیامی که طرف مقابل دیده — مبنای تیک خوانده‌شده. */
  otherLastReadId: number;
  /** پیام‌های خوانده‌نشدهٔ بیننده در این فراخوانی. */
  unread: number;
}

/**
 * خواندن وضعیت گفتگو:
 * - اگر `after` داده شود فقط پیام‌های جدیدتر (polling زنده) برمی‌گردد.
 * - با هر خواندن، نشانگر «دیده‌شده» بیننده تا آخرین پیام پیش می‌رود.
 */
export async function readThread(
  claimId: number,
  viewerRole: ThreadViewerRole,
  after?: number,
): Promise<ThreadSnapshot | null> {
  const claim = await db.claimRequest.findUnique({
    where: { id: claimId },
    include: { listing: { select: { id: true, title: true } } },
  });
  if (!claim) return null;

  const myReadBefore =
    viewerRole === "claimant" ? claim.claimantLastReadId : claim.ownerLastReadId;

  const messages = await db.threadMessage.findMany({
    where: {
      claimRequestId: claimId,
      ...(after && after > 0 ? { id: { gt: after } } : {}),
    },
    orderBy: { id: "asc" },
    take: 300,
  });

  // پیام‌های طرف مقابل که هنوز دیده نشده بودند (پیش از علامت‌گذاری)
  const unread = messages.filter(
    (m) => m.senderRole !== viewerRole && m.id > myReadBefore,
  ).length;

  const maxId = messages.length ? messages[messages.length - 1].id : 0;
  if (maxId > myReadBefore) {
    const data =
      viewerRole === "claimant"
        ? { claimantLastReadId: maxId }
        : { ownerLastReadId: maxId };
    await db.claimRequest.update({ where: { id: claimId }, data });
  }

  const fresh = await db.claimRequest.findUnique({
    where: { id: claimId },
    select: {
      claimantLastReadId: true,
      ownerLastReadId: true,
      status: true,
      claimantName: true,
    },
  });

  const otherLastReadId =
    viewerRole === "claimant"
      ? (fresh?.ownerLastReadId ?? 0)
      : (fresh?.claimantLastReadId ?? 0);

  return {
    claimId,
    claimStatus: claim.status,
    claimantName: claim.claimantName,
    listingTitle: claim.listing.title,
    messages: messages.map((m) => ({
      id: m.id,
      senderRole: m.senderRole,
      body: m.body,
      createdAt: m.createdAt.toISOString(),
    })),
    otherLastReadId,
    unread,
  };
}

/**
 * ارسال پیام در گفتگو + به‌روزرسانی نشانگر خواندن فرستنده + اعلان طرف مقابل.
 */
export async function postThreadMessage(
  claimId: number,
  senderRole: ThreadViewerRole,
  rawBody: string,
): Promise<ThreadMessageDTO | null> {
  const body = rawBody.trim();
  if (body.length < 1 || body.length > 2000) return null;

  const claim = await db.claimRequest.findUnique({
    where: { id: claimId },
    include: {
      listing: { select: { title: true, manageToken: true, createdByUserId: true } },
    },
  });
  if (!claim) return null;

  const msg = await db.threadMessage.create({
    data: { claimRequestId: claimId, senderRole, body },
  });

  // فرستنده پیام خودش را دیده است
  const data =
    senderRole === "claimant"
      ? { claimantLastReadId: msg.id }
      : { ownerLastReadId: msg.id };
  await db.claimRequest.update({ where: { id: claimId }, data });

  // اعلان به طرف مقابل (فقط کاربران دارای حساب)
  if (senderRole === "claimant") {
    if (claim.listing.createdByUserId) {
      await notifyUser(claim.listing.createdByUserId, {
        type: "new_message",
        title: `پیام جدید از ${claim.claimantName}`,
        body: body.slice(0, 80),
        linkUrl: `/manage/${claim.listing.manageToken}`,
      });
    }
  } else if (claim.claimantUserId) {
    await notifyUser(claim.claimantUserId, {
      type: "new_message",
      title:
        senderRole === "admin" ? "پاسخ مدیر سامانه در گفتگو" : "پاسخ ثبت‌کننده در گفتگو",
      body: body.slice(0, 80),
      linkUrl: `/claims/${claim.claimToken}`,
    });
  }

  return {
    id: msg.id,
    senderRole: msg.senderRole,
    body: msg.body,
    createdAt: msg.createdAt.toISOString(),
  };
}
