"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { notifyUser } from "@/lib/notify";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    throw new Error("دسترسی فقط برای مدیر سامانه مجاز است.");
  }
  return user;
}

export interface AdminActionState {
  error?: string;
  success?: string;
}

const LISTING_STATUSES = [
  "active",
  "under_review",
  "handed_over",
  "closed",
  "rejected",
  "expired",
];

export async function setListingStatusAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "دسترسی فقط برای مدیر سامانه مجاز است." };
  }

  const listingId = Number(formData.get("listingId") ?? 0);
  const status = String(formData.get("status") ?? "");
  if (!LISTING_STATUSES.includes(status))
    return { error: "وضعیت نامعتبر است." };

  await db.listing.update({ where: { id: listingId }, data: { status } });
  revalidatePath("/admin/listings");
  revalidatePath("/listings");
  revalidatePath("/");
  return { success: "وضعیت آگهی به‌روزرسانی شد." };
}

export async function deleteListingAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "دسترسی فقط برای مدیر سامانه مجاز است." };
  }

  const listingId = Number(formData.get("listingId") ?? 0);
  await db.listing.delete({ where: { id: listingId } });
  revalidatePath("/admin/listings");
  revalidatePath("/listings");
  revalidatePath("/");
  return { success: "آگهی حذف شد." };
}

export async function resolveReportAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "دسترسی فقط برای مدیر سامانه مجاز است." };
  }

  const reportId = Number(formData.get("reportId") ?? 0);
  await db.report.update({ where: { id: reportId }, data: { status: "resolved" } });
  revalidatePath("/admin/reports");
  return { success: "گزارش بررسی‌شده علامت خورد." };
}

export async function adminClaimDecisionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "دسترسی فقط برای مدیر سامانه مجاز است." };
  }

  const claimId = Number(formData.get("claimId") ?? 0);
  const decision = String(formData.get("decision") ?? "");
  if (decision !== "accepted" && decision !== "rejected")
    return { error: "تصمیم نامعتبر است." };

  const claim = await db.claimRequest.findUnique({
    where: { id: claimId },
    include: { listing: true },
  });
  if (!claim) return { error: "درخواست پیدا نشد." };

  await db.claimRequest.update({
    where: { id: claim.id },
    data: { status: decision },
  });
  if (decision === "accepted") {
    await db.listing.update({
      where: { id: claim.listingId },
      data: {
        status: "handed_over",
        handedOverTo: claim.claimantName,
        handedOverAt: new Date(),
      },
    });
  }

  // اعلان نتیجهٔ بررسی به درخواست‌کننده (اگر با حساب واردشده باشد)
  if (claim.claimantUserId) {
    await notifyUser(claim.claimantUserId, {
      type: decision === "accepted" ? "claim_accepted" : "claim_rejected",
      title:
        decision === "accepted"
          ? "درخواست پیگیری شما تأیید شد"
          : "درخواست پیگیری شما رد شد",
      body: claim.listing.title,
      linkUrl: `/claims/${claim.claimToken}`,
    });
  }

  revalidatePath("/admin/claims");
  revalidatePath(`/manage/${claim.listing.manageToken}`);
  revalidatePath("/listings");
  return { success: "تصمیم ثبت شد." };
}

export async function adminSendMessageAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "دسترسی فقط برای مدیر سامانه مجاز است." };
  }

  const claimId = Number(formData.get("claimId") ?? 0);
  const body = String(formData.get("body") ?? "").trim();
  if (body.length < 1 || body.length > 2000)
    return { error: "متن پیام باید بین ۱ تا ۲۰۰۰ نویسه باشد." };

  await db.threadMessage.create({
    data: { claimRequestId: claimId, senderRole: "admin", body },
  });
  revalidatePath("/admin/claims");
  return { success: true };
}
