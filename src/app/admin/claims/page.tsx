import Link from "next/link";
import { db } from "@/lib/db";
import {
  adminClaimDecisionAction,
} from "@/app/actions/admin";
import { formatJalaliDateTime, toPersianDigits } from "@/lib/format";
import { LiveChat } from "@/components/listings/live-chat";
import { SubmitButton } from "@/components/site/submit-button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Check, X } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "مدیریت درخواست‌های پیگیری" };

export default async function AdminClaimsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const claims = await db.claimRequest.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    include: {
      listing: { select: { id: true, title: true, manageToken: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  const filters = [
    { value: "", label: "همه" },
    { value: "pending", label: "در انتظار بررسی" },
    { value: "accepted", label: "تأییدشده" },
    { value: "rejected", label: "ردشده" },
  ];

  return (
    <div className="space-y-4">
      <nav aria-label="فیلتر وضعیت درخواست" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/claims?status=${f.value}` : "/admin/claims"}
            className={`inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-medium transition-colors ${
              (status ?? "") === f.value
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {claims.map((c) => {
        const unreadCount = c.messages.filter(
          (m) =>
            m.senderRole !== "admin" && m.id > c.ownerLastReadId,
        ).length;
        const initialMessages = c.messages.map((m) => ({
          id: m.id,
          senderRole: m.senderRole,
          body: m.body,
          createdAt: m.createdAt.toISOString(),
        }));
        return (
        <Card key={c.id}>
          <CardContent className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                {c.claimantName} —{" "}
                <Link
                  href={`/listings/${c.listing.id}`}
                  className="font-normal text-primary underline-offset-4 hover:underline"
                >
                  {c.listing.title}
                </Link>
                {unreadCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-info px-1.5 text-[10px] font-bold leading-none text-white">
                    {toPersianDigits(unreadCount)} پیام جدید
                  </span>
                )}
              </h3>
              <ClaimStatusBadge status={c.status} />
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg bg-muted/60 p-3">
                <p className="text-[11px] text-muted-foreground">راه تماس:</p>
                <p dir="ltr" className="text-left text-sm">
                  {c.contact}
                </p>
              </div>
              <div className="rounded-lg bg-muted/60 p-3">
                <p className="text-[11px] text-muted-foreground">
                  تاریخ ثبت:
                </p>
                <p className="text-sm">
                  {formatJalaliDateTime(c.createdAt.toISOString())}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border p-3">
              <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                شواهد مالکیت:
              </p>
              <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                {c.evidence}
              </p>
            </div>

            {c.status === "pending" && (
              <AdminDecisionButtons claimId={c.id} />
            )}

            <Separator />
            <LiveChat
              endpoint={`/api/threads/admin/${c.id}`}
              viewerRole="admin"
              initialMessages={initialMessages}
              initialOtherReadId={Math.max(c.claimantLastReadId, c.ownerLastReadId)}
              placeholder="پیام مدیر سامانه…"
            />
          </CardContent>
        </Card>
        );
      })}

      {claims.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            درخواستی با این وضعیت وجود ندارد.
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AdminDecisionButtons({ claimId }: { claimId: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      <form
        action={async (formData: FormData) => {
          "use server";
          await adminClaimDecisionAction({}, formData);
        }}
      >
        <input type="hidden" name="claimId" value={claimId} />
        <input type="hidden" name="decision" value="accepted" />
        <SubmitButton
          size="sm"
          className="min-h-9 gap-1.5 bg-success text-success-foreground hover:bg-success/90"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          تأیید تحویل
        </SubmitButton>
      </form>
      <form
        action={async (formData: FormData) => {
          "use server";
          await adminClaimDecisionAction({}, formData);
        }}
      >
        <input type="hidden" name="claimId" value={claimId} />
        <input type="hidden" name="decision" value="rejected" />
        <SubmitButton
          size="sm"
          variant="outline"
          className="min-h-9 gap-1.5 text-destructive"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          رد درخواست
        </SubmitButton>
      </form>
    </div>
  );
}

function ClaimStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    pending: {
      label: "در انتظار بررسی",
      className: "bg-warning-soft text-warning border-warning/25",
    },
    accepted: {
      label: "تأییدشده",
      className: "bg-success-soft text-success border-success/25",
    },
    rejected: {
      label: "ردشده",
      className: "bg-danger-soft text-destructive border-destructive/25",
    },
  };
  const cfg = map[status] ?? map.pending;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}
