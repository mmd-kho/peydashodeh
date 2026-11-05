"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toPersianDigits } from "@/lib/format";
import type { ItemType, Listing } from "@/lib/types";
import { ListingCard } from "./listing-card";
import { cn } from "@/lib/utils";

const TAB_VALUES = ["all", "lost", "found"] as const;
type TabValue = (typeof TAB_VALUES)[number];

/**
 * «آگهی‌های تازه» در صفحهٔ اصلی.
 * داده اولیه از دیتابیس (سرور) می‌آید؛ تب‌ها روی همین مجموعه فیلتر می‌کنند.
 */
export function RecentListings({
  listings,
  pageSize = 6,
}: {
  listings: Listing[];
  pageSize?: number;
}) {
  const [tab, setTab] = useState<TabValue>("all");
  const [visible, setVisible] = useState(pageSize);

  const filtered = listings.filter(
    (l) => tab === "all" || l.itemType === (tab as ItemType),
  );
  const shown = filtered.slice(0, visible);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as TabValue);
            setVisible(pageSize);
          }}
        >
          <TabsList aria-label="فیلتر تب آگهی‌های تازه">
            <TabsTrigger value="all">همه</TabsTrigger>
            <TabsTrigger value="lost">گم‌شده</TabsTrigger>
            <TabsTrigger value="found">پیداشده</TabsTrigger>
          </TabsList>
        </Tabs>

        <Link
          href="/listings"
          className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-info transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          مشاهدهٔ همهٔ آگهی‌ها
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Inbox className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            هنوز آگهی‌ای در این بخش ثبت نشده است.
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/listings/new">ثبت نخستین آگهی</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisible((v) => v + pageSize)}
                className="min-h-11"
              >
                بارگذاری بیشتر ({toPersianDigits(filtered.length - visible)}{" "}
                آگهی دیگر)
              </Button>
            </div>
          )}
        </>
      )}

      <p className="sr-only" aria-live="polite">
        {cn(toPersianDigits(filtered.length), "آگهی در تب انتخاب‌شده")}
      </p>
    </div>
  );
}
