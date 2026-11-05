"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ListingsFilters,
  EMPTY_FILTERS,
  hasActiveFilters,
  type FiltersState,
} from "@/components/listings/listings-filters";
import {
  ListingCard,
  ListingCardSkeleton,
} from "@/components/listings/listing-card";
import { DemoBanner } from "@/components/listings/demo-banner";
import { useListings } from "@/lib/listings-store";
import { CATEGORIES } from "@/lib/constants";
import { toLatinDigits, toPersianDigits } from "@/lib/format";
import type { ItemType } from "@/lib/types";

const PAGE_SIZE = 9;

/** Light Persian text normalization for client-side demo search. */
function normalize(text: string): string {
  return toLatinDigits(text)
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c+/g, " ")
    .toLowerCase()
    .trim();
}

export function ListingsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { listings, ready } = useListings();

  const initialType = searchParams.get("type");
  const initialQ = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";

  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState<string>(
    initialType === "lost" || initialType === "found" ? initialType : "all",
  );
  const [filters, setFilters] = useState<FiltersState>(() => ({
    ...EMPTY_FILTERS,
    category: initialCategory,
  }));
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Keep URL shareable (updates address bar without reloading).
  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (q.trim()) params.set("q", q.trim());
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.location !== "all") params.set("location", filters.location);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    const qs = params.toString();
    router.replace(qs ? `/listings?${qs}` : "/listings", { scroll: false });
  }, [type, q, filters, router]);

  const filtered = useMemo(() => {
    const nq = normalize(q);
    let result = listings.filter((l) => {
      if (type !== "all" && l.itemType !== (type as ItemType)) return false;
      if (filters.category !== "all" && l.category !== filters.category)
        return false;
      if (filters.location !== "all" && l.locationText !== filters.location)
        return false;
      if (filters.from && l.eventDate < filters.from) return false;
      if (filters.to && l.eventDate > filters.to) return false;
      if (nq) {
        const haystack = normalize(
          [
            l.title,
            l.descriptionPublic,
            l.locationText,
            CATEGORIES.find((c) => c.value === l.category)?.label ?? "",
          ].join(" "),
        );
        // every whitespace-separated token must appear somewhere
        if (!nq.split(/\s+/).every((tok) => haystack.includes(tok)))
          return false;
      }
      return true;
    });
    result = [...result].sort((a, b) =>
      sort === "newest"
        ? b.createdAt.localeCompare(a.createdAt)
        : a.createdAt.localeCompare(b.createdAt),
    );
    return result;
  }, [listings, q, type, filters, sort]);

  const resetAll = useCallback(() => {
    setQ("");
    setType("all");
    setFilters(EMPTY_FILTERS);
    setSort("newest");
    setVisible(PAGE_SIZE);
  }, []);

  const lostCount = listings.filter((l) => l.itemType === "lost").length;
  const foundCount = listings.filter((l) => l.itemType === "found").length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">فهرست آگهی‌ها</h1>
        <p className="mt-1.5 text-sm text-muted-foreground" aria-live="polite">
          {ready ? (
            <>
              {toPersianDigits(filtered.length)} آگهی یافت شد
              {type === "lost" && ` — از ${toPersianDigits(lostCount)} آگهی گم‌شده`}
              {type === "found" && ` — از ${toPersianDigits(foundCount)} آگهی پیداشده`}
            </>
          ) : (
            "در حال بارگذاری…"
          )}
        </p>
      </header>

      <DemoBanner className="mb-5" />

      {/* Search + type tabs + sort */}
      <div className="mb-4 space-y-3">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setVisible(PAGE_SIZE);
          }}
          className="flex gap-2"
        >
          <label htmlFor="listings-search" className="sr-only">
            جست‌وجو در آگهی‌ها
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="listings-search"
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="نام وسیله، دسته‌بندی یا محل را جست‌وجو کنید"
              className="min-h-11 bg-card ps-9"
            />
          </div>
          <Button type="submit" className="min-h-11 px-5">
            جست‌وجو
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={type}
            onValueChange={(v) => {
              setType(v);
              setVisible(PAGE_SIZE);
            }}
          >
            <TabsList aria-label="فیلتر نوع آگهی">
              <TabsTrigger value="all">همه</TabsTrigger>
              <TabsTrigger value="lost">گم‌شده</TabsTrigger>
              <TabsTrigger value="found">پیداشده</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <label
              htmlFor="listings-sort"
              className="whitespace-nowrap text-sm text-muted-foreground"
            >
              مرتب‌سازی:
            </label>
            <Select value={sort} onValueChange={(v) => setSort(v as "newest" | "oldest")}>
              <SelectTrigger
                id="listings-sort"
                className="min-h-11 w-36 justify-between bg-card px-3 text-sm font-normal"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">جدیدترین</SelectItem>
                <SelectItem value="oldest">قدیمی‌ترین</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <ListingsFilters
          value={filters}
          onChange={(next) => {
            setFilters(next);
            setVisible(PAGE_SIZE);
          }}
          onReset={() => setFilters(EMPTY_FILTERS)}
          open={filtersOpen}
          onToggleOpen={() => setFiltersOpen((v) => !v)}
          activeCount={[
            filters.category !== "all",
            filters.location !== "all",
            filters.from !== "",
            filters.to !== "",
          ].filter(Boolean).length}
        />
      </div>

      {/* Results */}
      {!ready ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-12 text-center">
          <Inbox className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <p className="text-base font-semibold text-foreground">
            آگهی‌ای مطابق جست‌وجوی شما پیدا نشد.
          </p>
          <p className="max-w-md text-sm leading-7 text-muted-foreground">
            می‌توانید فیلترها را پاک کنید، عبارت دیگری را امتحان کنید یا برای
            وسیلهٔ خود آگهی ثبت کنید تا در صورت پیدا شدن، دیگران بتوانند
            پیگیری کنند.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={resetAll} className="min-h-11">
              پاک‌کردن همهٔ فیلترها
            </Button>
            <Button asChild className="min-h-11">
              <a href="/listings/new">ثبت آگهی جدید</a>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, visible).map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="min-h-11"
              >
                بارگذاری بیشتر ({toPersianDigits(filtered.length - visible)}{" "}
                آگهی دیگر)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
