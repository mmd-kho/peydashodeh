import { db } from "@/lib/db";
import { toPersianDigits } from "@/lib/format";
import { categoryLabel, CATEGORIES } from "@/lib/constants";
import { tehranToJalali, JALALI_MONTHS } from "@/lib/jalali";
import { Card, CardContent } from "@/components/ui/card";
import {
  CategoryChart,
  StatusDonut,
  TrendChart,
} from "@/components/admin/stats-charts";
import {
  CalendarClock,
  ClipboardList,
  Flag,
  Handshake,
  MapPin,
  MessagesSquare,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = { title: "آمار و تحلیل" };

const DAY = 86_400_000;
/** تهران = UTC+3:30 (بدون ساعت تابستانی) — برای سبد روزها کافی است. */
const TEHRAN_OFFSET = 210 * 60_000;

/**
 * اجرای امن کوئری‌های آماری — اگر دیتابیس موقتاً در دسترس نباشد
 * (مثلاً قطعی گذرای استخر اتصال)، به‌جای خطای ۵۰۰، مقدار جایگزین
 * نمایش داده می‌شود تا داشبورد همیشه بالا بیاید.
 */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error("stats: query failed:", err);
    return fallback;
  }
}

/** عدد اعشاری با ممیز فارسی — مثلاً 3.5 → «۳/۵». */
function faDecimal(n: number): string {
  return toPersianDigits(n.toFixed(1)).replace(".", "/");
}

function dayKey(d: Date): string {
  return new Date(d.getTime() + TEHRAN_OFFSET).toISOString().slice(0, 10);
}

/** برچسب کوتاه جلالی برای یک روز — «۳ آبان». */
function dayLabel(key: string): string {
  const p = tehranToJalali(new Date(`${key}T12:00:00Z`));
  return `${toPersianDigits(p.jd)} ${JALALI_MONTHS[p.jm - 1]}`;
}

export default async function AdminStatsPage() {
  const now = new Date();
  const since30 = new Date(now.getTime() - 29 * DAY);
  const since7 = new Date(now.getTime() - 7 * DAY);
  const startOfTodayTehran = new Date(
    new Date(dayKey(now)).getTime() - TEHRAN_OFFSET,
  );

  const [
    totalListings,
    handedListings,
    recent7Listings,
    todayListings,
    statusGroups,
    categoryGroups,
    recentRows,
    handoverRows,
    topLocations,
    claimGroups,
    totalClaims,
    totalMessages,
    totalUsers,
    totalAdmins,
    totalReports,
    openReports,
  ] = await Promise.all([
    safe(() => db.listing.count(), 0),
    safe(() => db.listing.count({ where: { status: "handed_over" } }), 0),
    safe(() => db.listing.count({ where: { createdAt: { gte: since7 } } }), 0),
    safe(
      () => db.listing.count({ where: { createdAt: { gte: startOfTodayTehran } } }),
      0,
    ),
    safe(
      () => db.listing.groupBy({ by: ["status"], _count: { _all: true } }),
      [] as { status: string; _count: { _all: number } }[],
    ),
    safe(
      () => db.listing.groupBy({ by: ["category"], _count: { _all: true } }),
      [] as { category: string; _count: { _all: number } }[],
    ),
    safe(
      () =>
        db.listing.findMany({
          where: { createdAt: { gte: since30 } },
          select: { createdAt: true, itemType: true },
        }),
      [] as { createdAt: Date; itemType: string }[],
    ),
    safe(
      () =>
        db.listing.findMany({
          where: { handedOverAt: { not: null } },
          select: { createdAt: true, handedOverAt: true },
        }),
      [] as { createdAt: Date; handedOverAt: Date | null }[],
    ),
    safe(
      () =>
        db.listing.groupBy({
          by: ["locationText"],
          _count: { _all: true },
          orderBy: { _count: { locationText: "desc" } },
          take: 8,
        }),
      [] as { locationText: string | null; _count: { _all: number } }[],
    ),
    safe(
      () => db.claimRequest.groupBy({ by: ["status"], _count: { _all: true } }),
      [] as { status: string; _count: { _all: number } }[],
    ),
    safe(() => db.claimRequest.count(), 0),
    safe(() => db.threadMessage.count(), 0),
    safe(() => db.user.count(), 0),
    safe(() => db.user.count({ where: { role: "admin" } }), 0),
    safe(() => db.report.count(), 0),
    safe(() => db.report.count({ where: { status: "open" } }), 0),
  ]);

  // ---- روند ۳۰ روزه (سبد بر اساس روز تهران) ----
  const buckets = new Map<string, { lost: number; found: number }>();
  const keys: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const k = dayKey(new Date(now.getTime() - i * DAY));
    keys.push(k);
    buckets.set(k, { lost: 0, found: 0 });
  }
  for (const row of recentRows) {
    const b = buckets.get(dayKey(row.createdAt));
    if (!b) continue;
    if (row.itemType === "lost") b.lost += 1;
    else b.found += 1;
  }
  const trendData = keys.map((k) => ({
    label: dayLabel(k),
    ...buckets.get(k)!,
  }));

  // ---- میانگین روز تحویل ----
  let avgHandoverDays: number | null = null;
  if (handoverRows.length > 0) {
    const sum = handoverRows.reduce(
      (acc, r) =>
        acc + (r.handedOverAt!.getTime() - r.createdAt.getTime()) / DAY,
      0,
    );
    avgHandoverDays = Math.round((sum / handoverRows.length) * 10) / 10;
  }

  // ---- نرخ بازگشت ----
  const returnRate =
    totalListings > 0 ? Math.round((handedListings / totalListings) * 100) : 0;

  // ---- وضعیت‌ها ----
  const statusCount = (s: string) =>
    statusGroups.find((g) => g.status === s)?._count._all ?? 0;
  const statusData = [
    { key: "active", color: "var(--success)" },
    { key: "under_review", color: "var(--warning)" },
    { key: "handed_over", color: "var(--info)" },
    { key: "closed", color: "var(--muted-foreground)" },
    { key: "rejected", color: "var(--destructive)" },
    { key: "expired", color: "var(--muted-foreground)" },
  ]
    .map((s) => ({
      label:
        s.key === "active"
          ? "فعال"
          : s.key === "under_review"
            ? "در حال بررسی"
            : s.key === "handed_over"
              ? "تحویل‌شده"
              : s.key === "closed"
                ? "بسته‌شده"
                : s.key === "rejected"
                  ? "ردشده"
                  : "منقضی‌شده",
      value: statusCount(s.key),
      color: s.color,
    }))
    .filter((d) => d.value > 0);

  // ---- دسته‌بندی‌ها ----
  const categoryData = CATEGORIES.map((c) => ({
    label: categoryLabel(c.value),
    count: categoryGroups.find((g) => g.category === c.value)?._count._all ?? 0,
  })).sort((a, b) => b.count - a.count);

  // ---- درخواست‌های پیگیری ----
  const claimCount = (s: string) =>
    claimGroups.find((g) => g.status === s)?._count._all ?? 0;
  const pendingClaims = claimCount("pending");
  const acceptedClaims = claimCount("accepted");
  const rejectedClaims = claimCount("rejected");
  const acceptRate =
    totalClaims > 0
      ? Math.round(
          (acceptedClaims / (acceptedClaims + rejectedClaims || 1)) * 100,
        )
      : 0;

  // ---- نقاط داغ ----
  const maxLoc = Math.max(...topLocations.map((l) => l._count._all), 1);

  const kpis: {
    label: string;
    value: string;
    sub: string;
    icon: LucideIcon;
    tone: string;
  }[] = [
    {
      label: "نرخ بازگشت",
      value: `${toPersianDigits(returnRate)}٪`,
      sub: `${toPersianDigits(handedListings)} وسیله به صاحبش رسید`,
      icon: Handshake,
      tone: "bg-success-soft text-success",
    },
    {
      label: "میانگین روز تحویل",
      value: avgHandoverDays === null ? "—" : faDecimal(avgHandoverDays),
      sub: "از ثبت آگهی تا تحویل",
      icon: CalendarClock,
      tone: "bg-info-soft text-info",
    },
    {
      label: "آگهی هفتهٔ اخیر",
      value: toPersianDigits(recent7Listings),
      sub: `امروز: ${toPersianDigits(todayListings)}`,
      icon: TrendingUp,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "پیام‌های گفتگو",
      value: toPersianDigits(totalMessages),
      sub: "در گفتگوهای خصوصی پیگیری",
      icon: MessagesSquare,
      tone: "bg-info-soft text-info",
    },
    {
      label: "درخواست پیگیری",
      value: toPersianDigits(totalClaims),
      sub: `${toPersianDigits(pendingClaims)} در انتظار بررسی`,
      icon: ClipboardList,
      tone: "bg-warning-soft text-warning",
    },
    {
      label: "کاربران",
      value: toPersianDigits(totalUsers),
      sub: `${toPersianDigits(totalAdmins)} مدیر سامانه`,
      icon: Users,
      tone: "bg-muted text-foreground",
    },
  ];

  return (
    <div className="space-y-6">
      {/* ---------- کارت‌های کلیدی ---------- */}
      <section aria-labelledby="stats-kpi-title">
        <h2
          id="stats-kpi-title"
          className="mb-3 text-sm font-semibold text-foreground"
        >
          شاخص‌های کلیدی
        </h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {kpis.map((k) => (
            <li key={k.label}>
              <Card className="h-full">
                <CardContent className="flex items-start gap-3 p-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${k.tone}`}
                  >
                    <k.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{k.label}</p>
                    <p className="mt-0.5 text-xl font-bold text-foreground">
                      {k.value}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {k.sub}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- روند ۳۰ روزه ---------- */}
      <section aria-labelledby="stats-trend-title">
        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2
                id="stats-trend-title"
                className="text-sm font-semibold text-foreground"
              >
                روند ثبت آگهی در ۳۰ روز گذشته
              </h2>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-warning"
                  />
                  گم‌شده
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-success"
                  />
                  پیداشده
                </span>
              </div>
            </div>
            <TrendChart data={trendData} />
          </CardContent>
        </Card>
      </section>

      {/* ---------- دسته‌بندی + وضعیت ---------- */}
      <section
        className="grid gap-4 lg:grid-cols-2"
        aria-label="توزیع دسته‌بندی و وضعیت"
      >
        <Card>
          <CardContent className="p-4 sm:p-5">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              توزیع آگهی‌ها بر اساس دسته‌بندی
            </h2>
            <CategoryChart data={categoryData} />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-5">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              ترکیب وضعیت آگهی‌ها
            </h2>
            <StatusDonut data={statusData} />
          </CardContent>
        </Card>
      </section>

      {/* ---------- نقاط داغ + پیگیری‌ها ---------- */}
      <section
        className="grid gap-4 lg:grid-cols-2"
        aria-label="نقاط داغ و درخواست‌ها"
      >
        <Card>
          <CardContent className="p-4 sm:p-5">
            <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-foreground">
              <MapPin className="h-4 w-4 text-info" aria-hidden="true" />
              نقاط داغ گم‌کردن و پیداکردن
            </h2>
            <p className="mb-4 text-xs text-muted-foreground">
              بیشترین مکان‌های ثبت آگهی
            </p>
            {topLocations.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                هنوز آگهی‌ای ثبت نشده است.
              </p>
            ) : (
              <ul className="space-y-3">
                {topLocations.map((l) => {
                  const c = l._count._all;
                  return (
                    <li key={l.locationText}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-foreground">
                          {l.locationText}
                        </span>
                        <span className="shrink-0 text-muted-foreground">
                          {toPersianDigits(c)} آگهی
                        </span>
                      </div>
                      <div
                        role="presentation"
                        className="h-2 overflow-hidden rounded-full bg-muted"
                      >
                        <div
                          className="h-full rounded-full bg-info"
                          style={{ width: `${Math.max((c / maxLoc) * 100, 4)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <h2 className="mb-4 text-sm font-semibold text-foreground">
              درخواست‌های پیگیری و گزارش‌ها
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                {
                  label: "در انتظار",
                  value: pendingClaims,
                  cls: "bg-warning-soft text-warning",
                },
                {
                  label: "تأییدشده",
                  value: acceptedClaims,
                  cls: "bg-success-soft text-success",
                },
                {
                  label: "ردشده",
                  value: rejectedClaims,
                  cls: "bg-danger-soft text-destructive",
                },
              ].map((c) => (
                <div key={c.label} className={`rounded-xl py-3 ${c.cls}`}>
                  <p className="text-lg font-bold">{toPersianDigits(c.value)}</p>
                  <p className="mt-0.5 text-[11px] opacity-80">{c.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              نرخ تأیید درخواست‌های بررسی‌شده:{" "}
              <span className="font-medium text-foreground">
                {toPersianDigits(acceptRate)}٪
              </span>
            </p>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
              <Flag
                className="h-4 w-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <span className="text-muted-foreground">
                گزارش‌های آگهی:{" "}
                <span className="font-medium text-foreground">
                  {toPersianDigits(totalReports)}
                </span>{" "}
                کل —{" "}
                <span className="font-medium text-foreground">
                  {toPersianDigits(openReports)}
                </span>{" "}
                باز
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
