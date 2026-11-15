"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import {
  deleteListingAction,
  setListingStatusAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { SubmitButton } from "@/components/site/submit-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

const initial: AdminActionState = {};

/** دکمه‌های تغییر وضعیت آگهی در پنل مدیر. */
export function StatusActionButtons({
  listingId,
  disabled,
}: {
  listingId: number;
  disabled?: boolean;
}) {
  const [state, formAction] = useActionState(setListingStatusAction, initial);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {(
        [
          { status: "active", label: "فعال" },
          { status: "under_review", label: "در حال بررسی" },
          { status: "closed", label: "بستن" },
          { status: "rejected", label: "رد" },
        ] as const
      ).map((s) => (
        <form key={s.status} action={formAction}>
          <input type="hidden" name="listingId" value={listingId} />
          <input type="hidden" name="status" value={s.status} />
          <SubmitButton
            size="sm"
            variant="outline"
            className="min-h-8 px-2.5 text-[11px]"
            disabled={disabled}
          >
            {s.label}
          </SubmitButton>
        </form>
      ))}
      {state.error && (
        <span className="text-[11px] text-destructive">{state.error}</span>
      )}
    </div>
  );
}

/** دکمهٔ حذف آگهی با تأیید. */
export function DeleteListingButton({ listingId }: { listingId: number }) {
  const [state, formAction] = useActionState(deleteListingAction, initial);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <SubmitButton
          size="sm"
          variant="outline"
          className="min-h-8 gap-1 px-2.5 text-[11px] text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          حذف
        </SubmitButton>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-right">حذف آگهی</DialogTitle>
          <DialogDescription className="text-right">
            آگهی و همهٔ درخواست‌ها و گزارش‌های آن برای همیشه حذف می‌شود. این
            کار قابل بازگشت نیست.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="listingId" value={listingId} />
          {state.error && (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}
          <div className="flex justify-start gap-2">
            <SubmitButton size="sm" variant="destructive" className="min-h-9">
              بله، حذف کن
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
