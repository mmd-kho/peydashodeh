import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { db } from "@/lib/db";
import { sendClaimantMessageAction } from "@/app/actions/claims";
import { ChatForm } from "@/components/listings/chat-form";
import {
  ClaimThread,
  InvalidTokenState,
  ManageListingSummary,
} from "@/components/listings/private-thread";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata = { title: "گفتگوی پیگیری" };

export default async function ClaimThreadPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const claim = await db.claimRequest.findUnique({
    where: { claimToken: token },
    include: {
      listing: true,
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!claim) {
    return (
      <InvalidTokenState
        title="این گفتگو پیدا نشد."
        description="لینک گفتگو ناموجود است یا حذف شده. لینک خصوصی‌ای که هنگام ثبت درخواست دریافت کردید را بررسی کنید."
      />
    );
  }

  async function sendMessage(
    prev: { error?: string; success?: boolean },
    formData: FormData,
  ) {
    "use server";
    return sendClaimantMessageAction(prev, formData);
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <div className="rounded-xl border border-warning/25 bg-warning-soft p-4">
        <p className="text-xs leading-6 text-warning">
          این صفحهٔ خصوصی گفتگوی شماست — آن را فقط برای خودتان نگه دارید.
        </p>
      </div>

      <ManageListingSummary listing={claim.listing} />

      {claim.status === "pending" && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm leading-7 text-foreground">
              درخواست شما در انتظار بررسی ثبت‌کنندهٔ آگهی است. می‌توانید از
              همین‌جا گفتگو را شروع کنید یا اطلاعات بیشتری به شواهدتان اضافه
              کنید.
            </p>
          </CardContent>
        </Card>
      )}
      {claim.status === "accepted" && (
        <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-soft p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
          <p className="text-sm leading-7 text-success">
            درخواست شما تأیید شد! جزئیات تحویل وسیله را در همین گفتگو
            هماهنگ کنید.
          </p>
        </div>
      )}
      {claim.status === "rejected" && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/25 bg-danger-soft p-4">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
          <p className="text-sm leading-7 text-destructive">
            این درخواست رد شده است. اگر فکر می‌کنید اشتباهی رخ داده، در گفتگو
            توضیح دهید.
          </p>
        </div>
      )}

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-sm font-bold text-foreground">
            گفتگوی خصوصی با ثبت‌کنندهٔ آگهی
          </h2>
          <ClaimThread messages={claim.messages} viewerRole="claimant" />
          <ChatForm
            action={sendMessage}
            hidden={{ claimToken: token }}
            placeholder="پیام خود را بنویسید…"
          />
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        مشاهدهٔ آگهی عمومی:{" "}
        <Link
          href={`/listings/${claim.listing.id}`}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          صفحهٔ آگهی
        </Link>
      </p>
    </div>
  );
}
