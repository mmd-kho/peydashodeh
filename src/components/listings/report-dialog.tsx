"use client";

import { useActionState } from "react";
import { CheckCircle2, Flag } from "lucide-react";
import {
  reportListingAction,
  type ReportFormState,
} from "@/app/actions/claims";
import { REPORT_REASONS } from "@/lib/constants";
import { SubmitButton } from "@/components/site/submit-button";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

const initial: ReportFormState = {};

export function ReportDialog({ listingId }: { listingId: string }) {
  const [state, formAction] = useActionState(reportListingAction, initial);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="min-h-10 w-full gap-1.5">
          <Flag className="h-4 w-4" aria-hidden="true" />
          گزارش آگهی
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {state.success ? (
          <div className="py-6 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success-soft">
              <CheckCircle2 className="h-7 w-7 text-success" aria-hidden="true" />
            </span>
            <DialogHeader className="items-center">
              <DialogTitle>گزارش شما ثبت شد.</DialogTitle>
              <DialogDescription>
                مدیر سامانه آن را بررسی می‌کند و در صورت نیاز اقدام می‌شود.
                از همکاری شما سپاسگزاریم.
              </DialogDescription>
            </DialogHeader>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-right">گزارش این آگهی</DialogTitle>
              <DialogDescription className="text-right">
                اگر این آگهی نامناسب، تکراری یا غیرواقعی است، به مدیر سامانه
                گزارش دهید.
              </DialogDescription>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="listingId" value={listingId} />
              <div className="space-y-1.5">
                <Label htmlFor="reason">دلیل گزارش</Label>
                <Select name="reason" required>
                  <SelectTrigger id="reason" className="w-full">
                    <SelectValue placeholder="انتخاب کنید…" />
                  </SelectTrigger>
                  <SelectContent>
                    {REPORT_REASONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="details">توضیح (اختیاری)</Label>
                <Textarea
                  id="details"
                  name="details"
                  rows={3}
                  maxLength={500}
                  placeholder="اگر توضیحی دارد بنویسید…"
                />
              </div>
              {state.error && (
                <Alert variant="destructive">
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              )}
              <SubmitButton className="min-h-10 w-full">
                ارسال گزارش
              </SubmitButton>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
