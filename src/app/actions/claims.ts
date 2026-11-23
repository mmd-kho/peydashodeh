"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSessionUser, newSecretToken } from "@/lib/auth";
import { notifyUser } from "@/lib/notify";
import { REPORT_REASONS } from "@/lib/constants";

/* ---------------- ارسال درخواست پیگیری ---------------- */

export interface ClaimFormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  claimToken?: string;
}

export async function createClaimAction(
  _prev: ClaimFormState,
  formData: FormData,
): Promise<ClaimFormState> {
  const listingId = Number(formData.get("listingId") ?? 0);
  const claimantName = String(formData.get("claimantName") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const evidence = String(formData.get("evidence") ?? "").trim();

  const fieldErrors: Record<string, string> = {};
  if (claimantName.length < 2 || claimantName.length > 60)
    fieldErrors.claimantName = "نام باید بین ۲ تا ۶۰ نویسه باشد.";
  if (contact.length < 5 || contact.length > 120)
    fieldErrors.contact = "راه تماس را بین ۵ تا ۱۲۰ نویسه وارد کنید.";
  if (evidence.length < 20 || evidence.length > 1000)
    fieldErrors.evidence =
      "شواهد مالکیت باید حداقل ۲۰ نویسه باشد (حداکثر ۱۰۰۰).";
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.status !== "active" || !listing.acceptsFollowUpChat)
    return { error: "این آگهی در حال حاضر درخواست پیگیری نمی‌پذیرد." };

  const sessionUser = await getSessionUser();

  const claim = await db.claimRequest.create({
    data: {
      listingId,
      claimToken: newSecretToken(),
      claimantName,
      contact,
      evidence,
      claimantUserId: sessionUser?.id ?? null,
    },
  });

  // اعلان به ثبت‌کنندهٔ آگهی (اگر با حساب واردشده باشد)
  if (listing.createdByUserId) {
    await notifyUser(listing.createdByUserId, {
      type: "new_claim",
      title: "درخواست پیگیری جدید برای آگهی شما",
      body: `${claimantName}: ${listing.title}`,
      linkUrl: `/manage/${listing.manageToken}`,
    });
  }

  revalidatePath(`/listings/${listingId}`);
  return { claimToken: claim.claimToken };
}

/* ---------------- پیام‌های گفتگو ---------------- */

export interface MessageFormState {
  error?: string;
  success?: boolean;
}

export async function sendClaimantMessageAction(
  _prev: MessageFormState,
  formData: FormData,
): Promise<MessageFormState> {
  const claimToken = String(formData.get("claimToken") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (body.length < 1 || body.length > 2000)
    return { error: "متن پیام باید بین ۱ تا ۲۰۰۰ نویسه باشد." };

  const claim = await db.claimRequest.findUnique({ where: { claimToken } });
  if (!claim) return { error: "درخواست پیدا نشد." };

  await db.threadMessage.create({
    data: { claimRequestId: claim.id, senderRole: "claimant", body },
  });

  revalidatePath(`/claims/${claimToken}`);
  return { success: true };
}

export async function sendOwnerMessageAction(
  _prev: MessageFormState,
  formData: FormData,
): Promise<MessageFormState> {
  const manageToken = String(formData.get("manageToken") ?? "");
  const claimId = Number(formData.get("claimId") ?? 0);
  const body = String(formData.get("body") ?? "").trim();

  if (body.length < 1 || body.length > 2000)
    return { error: "متن پیام باید بین ۱ تا ۲۰۰۰ نویسه باشد." };

  const listing = await db.listing.findUnique({ where: { manageToken } });
  if (!listing) return { error: "آگهی پیدا نشد." };

  const claim = await db.claimRequest.findFirst({
    where: { id: claimId, listingId: listing.id },
  });
  if (!claim) return { error: "درخواست پیدا نشد." };

  await db.threadMessage.create({
    data: { claimRequestId: claim.id, senderRole: "owner", body },
  });

  revalidatePath(`/manage/${manageToken}`);
  return { success: true };
}

/* ---------------- تصمیم ثبت‌کننده ---------------- */

export interface DecisionState {
  error?: string;
}

export async function decideClaimAction(
  _prev: DecisionState,
  formData: FormData,
): Promise<DecisionState> {
  const manageToken = String(formData.get("manageToken") ?? "");
  const claimId = Number(formData.get("claimId") ?? 0);
  const decision = String(formData.get("decision") ?? "");

  if (decision !== "accepted" && decision !== "rejected")
    return { error: "تصمیم نامعتبر است." };

  const listing = await db.listing.findUnique({ where: { manageToken } });
  if (!listing) return { error: "آگهی پیدا نشد." };

  const claim = await db.claimRequest.findFirst({
    where: { id: claimId, listingId: listing.id },
  });
  if (!claim || claim.status !== "pending")
    return { error: "این درخواست قبلاً بررسی شده است." };

  await db.claimRequest.update({
    where: { id: claim.id },
    data: { status: decision },
  });

  if (decision === "accepted") {
    await db.listing.update({
      where: { id: listing.id },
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
      body: listing.title,
      linkUrl: `/claims/${claim.claimToken}`,
    });
  }

  revalidatePath(`/manage/${manageToken}`);
  revalidatePath(`/listings/${listing.id}`);
  revalidatePath("/listings");
  return {};
}

/* ---------------- گزارش آگهی ---------------- */

export interface ReportFormState {
  error?: string;
  success?: boolean;
}

export async function reportListingAction(
  _prev: ReportFormState,
  formData: FormData,
): Promise<ReportFormState> {
  const listingId = Number(formData.get("listingId") ?? 0);
  const reason = String(formData.get("reason") ?? "");
  const details = String(formData.get("details") ?? "").trim().slice(0, 500);

  if (!REPORT_REASONS.some((r) => r.value === reason))
    return { error: "دلیل گزارش را انتخاب کنید." };

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing) return { error: "آگهی پیدا نشد." };

  await db.report.create({ data: { listingId, reason, details } });
  return { success: true };
}
