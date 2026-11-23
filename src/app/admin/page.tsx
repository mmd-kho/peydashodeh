import Link from "next/link";
import { db } from "@/lib/db";
import { toPersianDigits } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, BellRing, CheckCircle2, Handshake, Inbox, ClipboardList, ShieldAlert, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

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

  const stats: {
    label: string;
    value: number;
    href: string;
    icon: LucideIcon;
    tone: string;
  }[] = [
    {
      label: "کل آگهی‌ها",
      value: totalListings,
      href: "/admin/listings",
      icon: Inbox,
      tone: "bg-info-soft text-info",
    },
    {
      label: "آگهی فعال",
      value: activeListings,
      href: "/admin/listings",
      icon: ClipboardList,
      tone: "bg-success-soft text-success",
    },
    {
      label: "تحویل‌شده",
      value: handedListings,
      href: "/admin/listings",
      icon: Handshake,
      tone: "bg-info-soft text-info",
    },
    {
      label: "درخواست در انتظار",
      value: pendingClaims,
      href: "/admin/claims",
      icon: BellRing,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "گزارش باز",
      value: openReports,
      href: "/admin/reports",
      icon: ShieldAlert,
      tone: "bg-danger-soft text-destructive",
    },
    {
      label: "کاربران",
      value: totalUsers,
      href: "/admin/listings",
      icon: Users,
      tone: "bg-muted text-foreground",
    },
  ];

  const tasks: { text: string; href: string; linkText: string }[] = [];
  if (pendingClaims > 0)
    tasks.push({
      text: `${toPersianDigits(pendingClaims)} درخواست پیگیری در انتظار بررسی`,
      href: "/admin/claims",
      linkText: "بررسی درخواست‌ها",
    });
  if (openReports > 0)
    tasks.push({
      text: `${toPersianDigits(openReports)} گزارش آگهی باز`,
      href: "/admin/reports",
      linkText: "بررسی گزارش‌ها",
    });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group">
            <Card className="h-full transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardContent className="flex h-full flex-col gap-2 p-4">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.tone}`}
                >
                  <s.icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <p className="text-xl font-extrabold leading-7 text-foreground">
                  {toPersianDigits(s.value)}
                </p>
                <p className="text-[11px] leading-4 text-muted-foreground">
                  {s.label}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-foreground">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
            کارهای در انتظار
          </h2>
          {tasks.length === 0 ? (
            <p className="text-sm leading-7 text-muted-foreground">
              همه‌چیز بررسی شده است. چیزی در انتظار نیست.
            </p>
          ) : (
            <ul className="space-y-2">
              {tasks.map((t) => (
                <li
                  key={t.href}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-sm text-foreground"
                >
                  <span>{t.text}</span>
                  <Link
                    href={t.href}
                    className="inline-flex items-center gap-1 text-xs font-medium text-info transition-colors hover:text-primary"
                  >
                    {t.linkText}
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
