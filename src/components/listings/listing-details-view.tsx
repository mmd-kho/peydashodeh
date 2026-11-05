"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Clock,
  FileQuestion,
  Hash,
  MapPin,
  MessageSquareLock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ItemTypeBadge,
  StatusBadge,
} from "@/components/listings/listing-badges";
import { ListingVisual } from "@/components/listings/listing-visual";
import { DemoBanner } from "@/components/listings/demo-banner";
import { useListings } from "@/lib/listings-store";
import { categoryLabel } from "@/lib/constants";
import {
  formatJalaliDate,
  formatJalaliDateTime,
  toPersianDigits,
} from "@/lib/format";

export function ListingDetailsView() {
  const params = useParams<{ id: string }>();
  const { listings, ready } = useListings();
  const listing = listings.find((l) => l.id === params.id);

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <Skeleton className="mb-6 h-10 w-40" />
        <div className="grid gap-6 lg:grid-cols-5">
          <Skeleton className="aspect-[16/10] rounded-xl lg:col-span-3" />
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <FileQuestion className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-bold text-foreground">
          این آگهی پیدا نشد.
        </h1>
        <p className="max-w-md text-sm leading-7 text-muted-foreground">
          ممکن است شناسهٔ آگهی اشتباه باشد یا آگهی حذف شده باشد. از فهرست
          آگهی‌ها می‌توانید دوباره جست‌وجو کنید.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild variant="outline" className="min-h-11 gap-2">
            <Link href="/listings">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              بازگشت به فهرست آگهی‌ها
            </Link>
          </Button>
          <Button asChild className="min-h-11">
            <Link href="/">صفحهٔ اصلی</Link>
          </Button>
        </div>
      </div>
    );
  }

  const meta = [
    { icon: Tag, label: "دسته‌بندی", value: categoryLabel(listing.category) },
    { icon: MapPin, label: "مکان تقریبی", value: listing.locationText },
    {
      icon: Calendar,
      label: "تاریخ گم‌شدن / پیداشدن",
      value: formatJalaliDate(listing.eventDate),
    },
    {
      icon: Clock,
      label: "تاریخ ثبت آگهی",
      value: formatJalaliDateTime(listing.createdAt),
    },
    {
      icon: Hash,
      label: "شناسهٔ آگهی",
      value: toPersianDigits(listing.id),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Button
          asChild
          variant="ghost"
          className="min-h-10 gap-2 text-muted-foreground"
        >
          <Link href="/listings">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            بازگشت به فهرست
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <ItemTypeBadge type={listing.itemType} />
          <StatusBadge status={listing.status} />
        </div>
      </div>

      <DemoBanner className="mb-6" />

      <div className="grid items-start gap-6 lg:grid-cols-5">
        {/* Visual + description */}
        <div className="space-y-5 lg:col-span-3">
          <ListingVisual
            category={listing.category}
            hasImage={listing.hasImage}
            isLarge
            className="border border-border bg-card shadow-sm"
          />

          <section
            aria-label="توضیحات آگهی"
            className="rounded-xl border border-border bg-card p-5 shadow-sm"
          >
            <h1 className="mb-3 text-xl font-bold text-foreground sm:text-2xl">
              {listing.title}
            </h1>
            <p className="whitespace-pre-line text-sm leading-8 text-foreground/90">
              {listing.descriptionPublic}
            </p>
          </section>

          <section
            aria-label="راهنمای احراز مالکیت"
            className="rounded-xl border border-success/25 bg-success-soft p-5"
          >
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-success">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              پیگیری و احراز مالکیت چگونه است؟
            </h2>
            <p className="text-sm leading-7 text-foreground/85">
              برای پیگیری این آگهی، درخواست پیگیری ارسال کنید. در گفتگوی خصوصی
              همان آگهی، ثبت‌کننده چند نشانهٔ اختصاصی وسیله را از شما
              می‌پرسد؛ وسیله فقط پس از درست بودن پاسخ‌ها تحویل می‌شود.
            </p>
            <ul className="mt-3 list-inside list-disc space-y-1 text-xs leading-6 text-muted-foreground">
              <li>شمارهٔ تلفن شما هرگز به دیگری نمایش داده نمی‌شود.</li>
              <li>
                ارتباط فقط از مسیر سامانه انجام می‌شود؛ خارج از سامانه با
                احتیاط برخورد کنید.
              </li>
            </ul>
          </section>
        </div>

        {/* Meta sidebar */}
        <aside className="space-y-5 lg:col-span-2" aria-label="اطلاعات آگهی">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              اطلاعات آگهی
            </h2>
            <dl className="space-y-3.5">
              {meta.map((m) => (
                <div key={m.label} className="flex items-start gap-3">
                  <m.icon
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{m.label}</dt>
                    <dd className="text-sm font-medium text-foreground">
                      {m.value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            <Separator className="my-4" />

            {listing.status === "handed_over" ? (
              <p className="rounded-lg bg-info-soft p-3 text-xs leading-6 text-info">
                این وسیله تحویل داده شده است و پیگیری جدیدی پذیرفته نمی‌شود.
              </p>
            ) : listing.acceptsFollowUpChat ? (
              <div>
                <Button className="min-h-11 w-full gap-2" disabled>
                  <MessageSquareLock className="h-4 w-4" aria-hidden="true" />
                  ارسال درخواست پیگیری
                </Button>
                <p className="mt-2 text-center text-[11px] leading-5 text-muted-foreground">
                  این دکمه پس از فاز ۳ (ورود با کد پیامکی و گفتگوی خصوصی)
                  فعال می‌شود.
                </p>
              </div>
            ) : (
              <p className="rounded-lg bg-warning-soft p-3 text-xs leading-6 text-warning">
                ثبت‌کنندهٔ این آگهی پیگیری از طریق گفتگو را فعال نکرده است.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <h2 className="mb-2 text-sm font-semibold text-foreground">
              گزارش آگهی نامناسب
            </h2>
            <p className="mb-3 text-xs leading-6 text-muted-foreground">
              اگر این آگهی نامناسب، تکراری یا غیرواقعی است، به مدیر سامانه
              گزارش دهید.
            </p>
            <Button
              variant="outline"
              className="min-h-10 w-full"
              disabled
              title="در فاز‌های بعدی فعال می‌شود"
            >
              گزارش آگهی (به‌زودی)
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
