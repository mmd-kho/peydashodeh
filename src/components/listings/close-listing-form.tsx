"use client";

import { useActionState } from "react";
import { XCircle } from "lucide-react";
import {
  closeMyListingAction,
  type CloseListingState,
} from "@/app/actions/my-listings";
import { SubmitButton } from "@/components/site/submit-button";

/** دکمهٔ «بستن آگهی» با تأیید و نمایش خطا — فقط روی آگهی فعال صاحبش دیده می‌شود. */
export function CloseListingForm({ listingId }: { listingId: number }) {
  const [state, formAction] = useActionState<CloseListingState, FormData>(
    closeMyListingAction,
    {},
  );

  return (
    <form
      action={formAction}
      className="flex flex-col items-start gap-1"
      onSubmit={(e) => {
        if (!window.confirm("آگهی بسته می‌شود و از فهرست عمومی حذف می‌گردد. مطمئن هستید؟"))
          e.preventDefault();
      }}
    >
      <input type="hidden" name="listingId" value={listingId} />
      <SubmitButton
        variant="outline"
        size="sm"
        className="min-h-9 gap-1.5 text-destructive"
      >
        <XCircle className="h-4 w-4" aria-hidden="true" />
        بستن آگهی
      </SubmitButton>
      {state.error && (
        <p className="text-[11px] leading-5 text-destructive">{state.error}</p>
      )}
    </form>
  );
}
