"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Copy, Link2, MessageSquareLock } from "lucide-react";
import {
  createClaimAction,
  type ClaimFormState,
} from "@/app/actions/claims";
import { SubmitButton } from "@/components/site/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Alert, AlertDescription } from "@/components/ui/alert";

const initial: ClaimFormState = {};

export function ClaimDialog({ listingId }: { listingId: string }) {
  const [state, formAction] = useActionState(createClaimAction, initial);
  const [open, setOpen] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const fe = state.fieldErrors ?? {};
  const copied = copiedToken !== null && copiedToken === state.claimToken;

  const link = state.claimToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/claims/${state.claimToken}`
    : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="min-h-11 w-full gap-2">
          <MessageSquareLock className="h-4 w-4" aria-hidden="true" />
          ارسال درخواست پیگیری
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        {state.claimToken && link ? (
          <div className="py-2 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success-soft">
              <CheckCircle2 className="h-7 w-7 text-success" aria-hidden="true" />
            </span>
            <DialogHeader className="items-center">
              <DialogTitle>درخواست شما ثبت شد.</DialogTitle>
              <DialogDescription>
                ثبت‌کنندهٔ آگهی آن را بررسی می‌کند؛ پاسخ‌ها در صفحهٔ گفتگو
                نمایش داده می‌شود.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 rounded-xl border border-warning/25 bg-warning-soft p-4 text-right">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-warning">
                <Link2 className="h-4 w-4" aria-hidden="true" />
                لینک خصوصی گفتگوی شما — آن را نگه دارید:
              </p>
              <p
                dir="ltr"
                className="mb-3 break-all rounded-md bg-card p-2 text-left text-[11px] leading-5 text-muted-foreground"
              >
                {link}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      setCopiedToken(state.claimToken ?? null);
                    } catch {
                      setCopiedToken(null);
                    }
                  }}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {copied ? "کپی شد!" : "کپی لینک"}
                </Button>
                <Button asChild size="sm">
                  <a href={`/claims/${state.claimToken}`}>رفتن به گفتگو</a>
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-right">
                درخواست پیگیری این وسیله
              </DialogTitle>
              <DialogDescription className="text-right">
                اطلاعات شما فقط برای ثبت‌کنندهٔ آگهی و مدیر سامانه نمایش داده
                می‌شود و عمومی نیست.
              </DialogDescription>
            </DialogHeader>
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="listingId" value={listingId} />
              <div className="space-y-1.5">
                <Label htmlFor="claimantName">نام شما</Label>
                <Input id="claimantName" name="claimantName" required maxLength={60} />
                {fe.claimantName && (
                  <p className="text-xs text-destructive">{fe.claimantName}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact">راه تماس (شماره تماس یا ایمیل)</Label>
                <Input
                  id="contact"
                  name="contact"
                  required
                  minLength={5}
                  maxLength={120}
                  dir="ltr"
                  className="text-left"
                />
                {fe.contact && (
                  <p className="text-xs text-destructive">{fe.contact}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="evidence">
                  شواهد مالکیت — ویژگی‌هایی که فقط مالک واقعی می‌داند
                </Label>
                <Textarea
                  id="evidence"
                  name="evidence"
                  rows={4}
                  required
                  minLength={20}
                  maxLength={1000}
                  placeholder="مثلاً رنگ و مدل دقیق، برچسب‌ها، محتویات داخل کیف، خاطرهٔ مرتبط…"
                />
                {fe.evidence && (
                  <p className="text-xs text-destructive">{fe.evidence}</p>
                )}
              </div>
              {state.error && (
                <Alert variant="destructive">
                  <AlertDescription>{state.error}</AlertDescription>
                </Alert>
              )}
              <SubmitButton className="min-h-11 w-full">
                ارسال درخواست
              </SubmitButton>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
