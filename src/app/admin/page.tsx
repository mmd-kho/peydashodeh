import Link from "next/link";
import { db } from "@/lib/db";
import { toPersianDigits } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata = { title: "پنل مدیریت" };

export default async function AdminDashboardPage() {
  const [totalListings, activeListings, handedListings, pendingClaims, openReports, totalUsers] =
    await Promise.all([
      db.listing.count(),
      db.listing.count({ where: { status: "active" } }),
      db.listing.count({ where: { status: "handed_over" } }),
      db.claimRequest.count({ where: { status: "pending" } }),
      db.report.count({ where: { status: "open" } }),
      db.user.count(),
    ]);

  const stats = [
    { label: "کل آگهی‌ها", value: totalListings, href: "/admin/listings" },
    { label: "آگهی فعال", value: activeListings, href: "/admin/listings" },
    { label: "تحویل‌شده", value: handedListings, href: "/admin/listings" },
    { label: "درخواست در انتظار", value: pendingClaims, href: "/admin/claims" },
    { label: "گزارش باز", value: openReports, href: "/admin/reports" },
    { label: "کاربران", value: totalUsers, href: "/admin/listings" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group">
            <Card className="transition-colors group-hover:border-primary/40">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-extrabold text-primary">
                  {toPersianDigits(s.value)}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  {s.label}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="mb-2 text-sm font-bold text-foreground">
            کارهای در انتظار
          </h2>
          {pendingClaims === 0 && openReports === 0 ? (
            <p className="text-sm leading-7 text-muted-foreground">
              همه‌چیز بررسی شده است. چیزی در انتظار نیست.
            </p>
          ) : (
            <ul className="space-y-1.5 text-sm leading-7 text-foreground">
              {pendingClaims > 0 && (
                <li>
                  • {toPersianDigits(pendingClaims)} درخواست پیگیری در انتظار
                  بررسی —{" "}
                  <Link
                    href="/admin/claims"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    بررسی درخواست‌ها
                  </Link>
                </li>
              )}
              {openReports > 0 && (
                <li>
                  • {toPersianDigits(openReports)} گزارش آگهی باز —{" "}
                  <Link
                    href="/admin/reports"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    بررسی گزارش‌ها
                  </Link>
                </li>
              )}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
