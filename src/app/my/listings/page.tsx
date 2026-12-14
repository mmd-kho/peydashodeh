import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Inbox, Settings2, Plus, MessageSquareText } from "lucide-react";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { categoryLabel } from "@/lib/constants";
import { formatJalaliDate, formatTimeAgo, toPersianDigits } from "@/lib/format";
import {
  ItemTypeBadge,
  StatusBadge,
} from "@/components/listings/listing-badges";
import { CloseListingForm } from "@/components/listings/close-listing-form";
import { Button } from "@/components/ui/button";
import type { CategoryValue, ListingStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "آگهی‌های من",
};

export default async function MyListingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/my/listings");

  const listings = await db.listing.findMany({
    where: { createdByUserId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { claims: true } } },
  });

  const activeCount = listings.filter((l) => l.status === "active").length;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">آگهی‌های من</h1>
        <p className="mt-1.5 text-sm text-muted-foreground" aria-live="polite">
          {listings.length === 0
            ? "هنوز آگهی‌ای ثبت نکرده‌اید."
            : `${toPersianDigits(listings.length)} آگهی — ${toPersianDigits(activeCount)} فعال`}
        </p>
      </header>

      {listings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <Inbox className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <p className="text-base font-semibold text-foreground">
            هنوز آگهی‌ای برای شما ثبت نشده است.
          </p>
          <p className="max-w-md text-sm leading-7 text-muted-foreground">
            وقتی وسیله‌ای گم کنید یا پیدا کنید، آگهی‌تان این‌جا با وضعیتش دیده
            می‌شود و می‌توانید آن را مدیریت کنید.
          </p>
          <Button asChild className="mt-1 min-h-11">
            <Link href="/listings/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              ثبت آگهی جدید
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {listings.map((l) => (
            <li
              key={l.id}
              className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-foreground">
                  <Link
                    href={`/listings/${l.id}`}
                    className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {l.title}
                  </Link>
                </h2>
                <ItemTypeBadge type={l.itemType as "lost" | "found"} />
                <StatusBadge status={l.status as ListingStatus} />
              </div>

              <p className="mt-2 text-xs leading-6 text-muted-foreground">
                {categoryLabel(l.category as CategoryValue)} · {l.locationText} ·{" "}
                {formatJalaliDate(l.eventDate)}
                <span aria-hidden="true"> — </span>
                {formatTimeAgo(l.createdAt.toISOString())}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {l.manageToken && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="min-h-9 gap-1.5"
                    >
                      <Link href={`/manage/${l.manageToken}`}>
                        <Settings2 className="h-4 w-4" aria-hidden="true" />
                        مدیریت و پیگیری
                      </Link>
                    </Button>
                  )}
                  {l._count.claims > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageSquareText
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      {toPersianDigits(l._count.claims)} درخواست پیگیری
                    </span>
                  )}
                </div>
                {l.status === "active" && (
                  <CloseListingForm listingId={l.id} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
