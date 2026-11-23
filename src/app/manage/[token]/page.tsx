import Link from "next/link";
import { db } from "@/lib/db";
import { decideClaimAction } from "@/app/actions/claims";
import { LiveChat } from "@/components/listings/live-chat";
import { DecisionButtons } from "@/components/listings/decision-buttons";
import {
  InvalidTokenState,
  ManageListingSummary,
} from "@/components/listings/private-thread";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toPersianDigits } from "@/lib/format";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "مدیریت آگهی" };

export default async function ManageListingPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const listing = await db.listing.findUnique({
    where: { manageToken: token },
    include: {
      claims: {
        orderBy: { createdAt: "desc" },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      },
    },
  });

  if (!listing) {
    return (
      <InvalidTokenState
        title="لینک مدیریت معتبر نیست."
        description="این لینک ناموجود است یا حذف شده. لینک خصوصی‌ای که هنگام ثبت آگهی دریافت کردید را بررسی کنید."
      />
    );
  }

  async function decide(
    prev: { error?: string },
    formData: FormData,
  ) {
    "use server";
    return decideClaimAction(prev, formData);
  }

  const pendingCount = listing.claims.filter(
    (c) => c.status === "pending",
  ).length;

  // تعداد پیام خوانده‌نشدهٔ هر گفتگو از سوی درخواست‌کننده
  const unreadByClaim = new Map(
    listing.claims.map((c) => [
      c.id,
      c.messages.filter(
        (m) => m.senderRole === "claimant" && m.id > c.ownerLastReadId,
      ).length,
    ]),
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <div className="rounded-xl border border-warning/25 bg-warning-soft p-4">
        <p className="text-xs leading-6 text-warning">
          این صفحهٔ خصوصی مدیریت آگهی شماست — آن را فقط برای خودتان نگه دارید.
          لینک آن را در جایی عمومی به اشتراک نگذارید.
        </p>
      </div>

      <ManageListingSummary listing={listing} />

      <Card>
        <CardContent className="p-5">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
            <ShieldCheck className="h-4.5 w-4.5 text-success" aria-hidden="true" />
            ویژگی‌های پنهان وسیله (فقط برای شما)
          </h2>
          {listing.hiddenDetails ? (
            <p className="whitespace-pre-line text-sm leading-7 text-foreground/90">
              {listing.hiddenDetails}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              برای این آگهی ویژگی پنهانی ثبت نشده است.
            </p>
          )}
          <p className="mt-2 text-xs leading-6 text-muted-foreground">
            هنگام بررسی درخواست‌ها، پاسخ درخواست‌کننده را با این ویژگی‌ها
            مقایسه کنید.
          </p>
        </CardContent>
      </Card>

      <section aria-label="درخواست‌های پیگیری" className="space-y-4">
        <h2 className="flex flex-wrap items-center gap-2 text-base font-bold text-foreground">
          درخواست‌های پیگیری
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {listing.claims.length} درخواست
            {pendingCount > 0 ? ` • ${pendingCount} در انتظار بررسی` : ""}
          </span>
        </h2>

        {listing.claims.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center text-sm leading-7 text-muted-foreground">
              هنوز درخواستی ثبت نشده است. وقتی کسی «این وسیله مال من است» را
              بفرستد، همین‌جا نمایش داده می‌شود.
            </CardContent>
          </Card>
        )}

        {listing.claims.map((claim) => {
          const unreadCount = unreadByClaim.get(claim.id) ?? 0;
          const initialMessages = claim.messages.map((m) => ({
            id: m.id,
            senderRole: m.senderRole,
            body: m.body,
            createdAt: m.createdAt.toISOString(),
          }));
          return (
          <Card key={claim.id}>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  {claim.claimantName}
                  {unreadCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-info px-1.5 text-[10px] font-bold leading-none text-white">
                      {toPersianDigits(unreadCount)} پیام جدید
                    </span>
                  )}
                </h3>
                <ClaimStatusBadge status={claim.status} />
              </div>

              <div className="rounded-lg bg-muted/60 p-3">
                <p className="text-xs text-muted-foreground">راه تماس:</p>
                <p dir="ltr" className="text-left text-sm text-foreground">
                  {claim.contact}
                </p>
              </div>

              <div className="rounded-lg border border-border p-3">
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  شواهد مالکیت:
                </p>
                <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                  {claim.evidence}
                </p>
              </div>

              {claim.status === "pending" && (
                <DecisionButtons
                  action={decide}
                  claimId={claim.id}
                  manageToken={token}
                />
              )}

              {claim.status === "accepted" && (
                <p className="rounded-lg bg-info-soft p-3 text-xs leading-6 text-info">
                  مالکیت تأیید شد و آگهی به وضعیت «تحویل‌شده» تغییر کرد. جزئیات
                  تحویل را در گفتگو هماهنگ کنید.
                </p>
              )}
              {claim.status === "rejected" && (
                <p className="rounded-lg bg-muted p-3 text-xs leading-6 text-muted-foreground">
                  این درخواست رد شده است.
                </p>
              )}

              <Separator />
              <LiveChat
                endpoint={`/api/threads/owner/${token}/${claim.id}`}
                viewerRole="owner"
                initialMessages={initialMessages}
                initialOtherReadId={claim.claimantLastReadId}
                placeholder="پاسخ یا سؤال خود را بنویسید…"
              />
            </CardContent>
          </Card>
          );
        })}
      </section>

      <p className="text-center text-xs text-muted-foreground">
        مشاهدهٔ آگهی عمومی:{" "}
        <Link
          href={`/listings/${listing.id}`}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          صفحهٔ آگهی
        </Link>
      </p>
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
