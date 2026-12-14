"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export interface CloseListingState {
  ok?: boolean;
  error?: string;
}

/**
 * بستن آگهی توسط صاحب آن — فقط مالکِ واردشده و فقط برای آگهی فعال.
 * (پیگیری درخواست‌ها و تحویل، از صفحهٔ مدیریتِ همان آگهی انجام می‌شود.)
 */
export async function closeMyListingAction(
  _prev: CloseListingState,
  formData: FormData,
): Promise<CloseListingState> {
  const listingId = Number(formData.get("listingId") ?? 0);
  if (!listingId) return { error: "درخواست نامعتبر است." };

  const user = await getSessionUser();
  if (!user) return { error: "برای این کار باید وارد حساب خود شوید." };

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.createdByUserId !== user.id)
    return { error: "این آگهی متعلق به شما نیست." };

  if (listing.status !== "active")
    return { error: "فقط آگهی فعال قابل بستن است." };

  await db.listing.update({
    where: { id: listingId },
    data: { status: "closed" },
  });

  revalidatePath("/my/listings");
  revalidatePath("/listings");
  revalidatePath(`/listings/${listingId}`);
  return { ok: true };
}
