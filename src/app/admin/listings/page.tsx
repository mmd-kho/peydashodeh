import Link from "next/link";
import { db } from "@/lib/db";
import { STATUS_CONFIG } from "@/lib/constants";
import { formatJalaliDate, toPersianDigits } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import {
  DeleteListingButton,
  StatusActionButtons,
} from "@/components/admin/admin-actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "مدیریت آگهی‌ها" };

export default async function AdminListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const where = status ? { status } : {};
  const listings = await db.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { claims: true, reports: true } } },
  });

  const filters = [
    { value: "", label: "همه" },
    ...Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({
      value,
      label: cfg.label,
    })),
  ];

  return (
    <div className="space-y-4">
      <nav aria-label="فیلتر وضعیت" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/listings?status=${f.value}` : "/admin/listings"}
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

      <div className="space-y-3">
        {listings.map((l) => (
          <Card key={l.id}>
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/listings/${l.id}`}
                    className="text-sm font-bold text-foreground underline-offset-4 hover:underline"
                  >
                    {l.title}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    شناسه {toPersianDigits(l.id)} • {formatJalaliDate(l.eventDate)} •{" "}
                    {toPersianDigits(l._count.claims)} درخواست •{" "}
                    {toPersianDigits(l._count.reports)} گزارش
                    {l.hiddenDetails ? " • دارای ویژگی پنهان" : ""}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_CONFIG[l.status as keyof typeof STATUS_CONFIG]?.className ?? ""}`}
                >
                  {STATUS_CONFIG[l.status as keyof typeof STATUS_CONFIG]?.label ?? l.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <StatusActionButtons
                  listingId={l.id}
                  disabled={l.status === "handed_over"}
                />
                <DeleteListingButton listingId={l.id} />
              </div>
            </CardContent>
          </Card>
        ))}
        {listings.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              آگهی‌ای با این وضعیت وجود ندارد.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
