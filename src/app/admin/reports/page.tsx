import Link from "next/link";
import { db } from "@/lib/db";
import { formatJalaliDateTime, toPersianDigits } from "@/lib/format";
import { resolveReportAction } from "@/app/actions/admin";
import { SubmitButton } from "@/components/site/submit-button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata = { title: "گزارش‌های آگهی" };

const REASON_LABELS: Record<string, string> = {
  spam: "تبلیغاتی یا مزاحم",
  duplicate: "تکراری",
  fake: "غیرواقعی",
  inappropriate: "نامناسب",
  other: "دلیل دیگر",
};

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const reports = await db.report.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    include: {
      listing: { select: { id: true, title: true } },
    },
  });

  const filters = [
    { value: "", label: "همه" },
    { value: "open", label: "باز" },
    { value: "resolved", label: "بررسی‌شده" },
  ];

  return (
    <div className="space-y-4">
      <nav aria-label="فیلتر وضعیت گزارش" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/reports?status=${f.value}` : "/admin/reports"}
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

      {reports.map((r) => (
        <Card key={r.id}>
          <CardContent className="space-y-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {REASON_LABELS[r.reason] ?? r.reason}
                </h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  آگهی{" "}
                  <Link
                    href={`/listings/${r.listing.id}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    «{r.listing.title}»
                  </Link>{" "}
                  — شناسه {toPersianDigits(r.listing.id)} •{" "}
                  {formatJalaliDateTime(r.createdAt.toISOString())}
                </p>
              </div>
              {r.status === "open" ? (
                <span className="inline-flex items-center rounded-full border border-warning/25 bg-warning-soft px-2.5 py-0.5 text-[11px] font-medium text-warning">
                  باز
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                  بررسی‌شده
                </span>
              )}
            </div>

            {r.details && (
              <p className="rounded-lg bg-muted/60 p-3 text-sm leading-7 text-foreground">
                {r.details}
              </p>
            )}

            {r.status === "open" && (
              <form
                action={async (formData: FormData) => {
                  "use server";
                  await resolveReportAction({}, formData);
                }}
              >
                <input type="hidden" name="reportId" value={r.id} />
                <SubmitButton size="sm" variant="outline" className="min-h-9">
                  علامت‌زدن به‌عنوان بررسی‌شده
                </SubmitButton>
              </form>
            )}
          </CardContent>
        </Card>
      ))}

      {reports.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            گزارشی با این وضعیت وجود ندارد.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
