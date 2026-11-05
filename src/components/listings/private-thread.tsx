import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ItemTypeBadge, StatusBadge } from "@/components/listings/listing-badges";
import { formatJalaliDate, formatJalaliDateTime, toPersianDigits } from "@/lib/format";

export interface ThreadMessageView {
  id: number;
  senderRole: string;
  body: string;
  createdAt: Date;
}

const ROLE_LABEL: Record<string, string> = {
  claimant: "درخواست‌کننده",
  owner: "ثبت‌کننده",
  admin: "مدیر سامانه",
};

/** نمایش گفتگوی خصوصی یک درخواست پیگیری. */
export function ClaimThread({
  messages,
  viewerRole,
}: {
  messages: ThreadMessageView[];
  viewerRole: "owner" | "claimant" | "admin";
}) {
  if (messages.length === 0) {
    return (
      <p className="rounded-lg bg-muted p-3 text-xs leading-6 text-muted-foreground">
        هنوز پیامی رد و بدل نشده است. گفتگو را شروع کنید.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {messages.map((m) => {
        const mine = m.senderRole === viewerRole;
        return (
          <li
            key={m.id}
            className={`flex ${mine ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`max-w-[85%] rounded-xl border p-3 ${
                mine
                  ? "border-primary/25 bg-primary/5"
                  : "border-border bg-muted/50"
              }`}
            >
              <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                <span className="font-medium text-foreground">
                  {ROLE_LABEL[m.senderRole] ?? "کاربر"}
                </span>
                <span>
                  {formatJalaliDateTime(m.createdAt.toISOString())}
                </span>
              </p>
              <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                {m.body}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** خلاصهٔ آگهی در صفحات خصوصی مدیریت/پیگیری. */
export function ManageListingSummary({
  listing,
}: {
  listing: {
    id: number;
    title: string;
    itemType: string;
    status: string;
    eventDate: string;
    locationText: string;
  };
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-foreground">
            {listing.title}
          </h2>
          <div className="flex items-center gap-2">
            <ItemTypeBadge type={listing.itemType as "lost" | "found"} />
            <StatusBadge status={listing.status as never} />
          </div>
        </div>
        <p className="text-xs leading-6 text-muted-foreground">
          شناسهٔ آگهی: {toPersianDigits(listing.id)} • مکان:{" "}
          {listing.locationText} • تاریخ: {formatJalaliDate(listing.eventDate)}
        </p>
      </CardContent>
    </Card>
  );
}

/** حالت لینک نامعتبر — مشترک میان صفحات خصوصی. */
export function InvalidTokenState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6">
      <Card>
        <CardContent className="p-8">
          <h1 className="text-lg font-bold text-foreground">{title}</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            {description}
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button variant="outline" asChild className="min-h-11">
              <Link href="/listings">فهرست آگهی‌ها</Link>
            </Button>
            <Button asChild className="min-h-11">
              <Link href="/">صفحهٔ اصلی</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
