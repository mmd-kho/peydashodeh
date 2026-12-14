"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search, Inbox, CircleAlert, Loader2 } from "lucide-react";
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
  type FiltersState,
} from "@/components/listings/listings-filters";
import {
  ListingCard,
  ListingCardSkeleton,
} from "@/components/listings/listing-card";
import { CATEGORIES } from "@/lib/constants";
import { toPersianDigits } from "@/lib/format";
import type { Listing } from "@/lib/types";

const PAGE_SIZE = 12;

interface ApiResponse {
  items: Listing[];
  total: number;
  lostCount: number;
  foundCount: number;
}

function buildQuery(
  type: string,
  q: string,
  filters: FiltersState,
  sort: string,
  page: number,
): string {
  const params = new URLSearchParams();
  if (type !== "all") params.set("type", type);
  if (q.trim()) params.set("q", q.trim());
  if (filters.category !== "all") params.set("category", filters.category);
  if (filters.location !== "all") params.set("location", filters.location);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (sort !== "newest") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  params.set("pageSize", String(PAGE_SIZE));
  return params.toString();
}

export function ListingsView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialType = searchParams.get("type");
  const initialQ = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";
  const initialLocation = searchParams.get("location") ?? "all";
  const initialFrom = searchParams.get("from") ?? "";
  const initialTo = searchParams.get("to") ?? "";
  const initialSort = searchParams.get("sort") === "oldest" ? "oldest" : "newest";

  const [qInput, setQInput] = useState(initialQ);
  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState<string>(
    initialType === "lost" || initialType === "found" ? initialType : "all",
  );
  const [filters, setFilters] = useState<FiltersState>(() => ({
    category: initialCategory,
    location: initialLocation,
    from: initialFrom,
    to: initialTo,
  }));
  const [sort, setSort] = useState<"newest" | "oldest">(initialSort);

  const [items, setItems] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [lostCount, setLostCount] = useState(0);
  const [foundCount, setFoundCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refetching, setRefetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const firstLoad = useRef(true);
  const abortRef = useRef<AbortController | null>(null);

  // Debounce the free-text query.
  useEffect(() => {
    const t = window.setTimeout(() => setQ(qInput), 300);
    return () => window.clearTimeout(t);
  }, [qInput]);

  // وقتی URL از بیرون عوض می‌شود (مثلاً کلیک روی لینک‌های «وسایل گم‌شده/پیداشده»
  // در منوی بالا)، تب نوع آگهی و صفحه با آن هم‌گام می‌شود.
  const urlType = searchParams.get("type");
  useEffect(() => {
    const t = urlType === "lost" || urlType === "found" ? urlType : "all";
    setType((prev) => (prev === t ? prev : t));
    setPage(1);
  }, [urlType]);

  // Keep the URL shareable (updates the address bar without reloading).
  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (q.trim()) params.set("q", q.trim());
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.location !== "all") params.set("location", filters.location);
    if (filters.from) params.set("from", filters.from);
    if (filters.to) params.set("to", filters.to);
    if (sort !== "newest") params.set("sort", sort);
    const qs = params.toString();
    router.replace(qs ? `/listings?${qs}` : "/listings", { scroll: false });
  }, [type, q, filters, sort, router]);

  // Fetch from the API whenever filters/page change. Page > 1 appends.
  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const load = async () => {
      if (firstLoad.current || page === 1) {
        if (firstLoad.current) setLoading(true);
        else setRefetching(true);
      }
      setError(null);
      try {
        const res = await fetch(`/api/listings?${buildQuery(type, q, filters, sort, page)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("request failed");
        const data: ApiResponse = await res.json();
        setTotal(data.total);
        setLostCount(data.lostCount);
        setFoundCount(data.foundCount);
        setItems((prev) =>
          page > 1 && !firstLoad.current ? [...prev, ...data.items] : data.items,
        );
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("خطا در دریافت آگهی‌ها. اتصال اینترنت را بررسی کنید.");
        }
      } finally {
        setLoading(false);
        setRefetching(false);
        firstLoad.current = false;
      }
    };

    void load();
    return () => controller.abort();
  }, [type, q, filters, sort, page]);

  const resetAll = useCallback(() => {
    setQInput("");
    setQ("");
    setType("all");
    setFilters(EMPTY_FILTERS);
    setSort("newest");
    setPage(1);
  }, []);

  const hasQueryState =
    type !== "all" ||
    q.trim() !== "" ||
    filters.category !== "all" ||
    filters.location !== "all" ||
    filters.from !== "" ||
    filters.to !== "";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-5">
        <h1 className="text-2xl font-bold text-foreground">فهرست آگهی‌ها</h1>
        <p className="mt-1.5 text-sm text-muted-foreground" aria-live="polite">
          {loading ? (
            "در حال بارگذاری…"
          ) : error ? (
            "—"
          ) : (
            <>
              {toPersianDigits(items.length)} از {toPersianDigits(total)} آگهی
              {type === "lost" && ` — مجموع ${toPersianDigits(lostCount)} آگهی گم‌شده`}
              {type === "found" && ` — مجموع ${toPersianDigits(foundCount)} آگهی پیداشده`}
            </>
          )}
        </p>
      </header>

      {/* Search + type tabs + sort */}
      <div className="mb-4 space-y-3">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(qInput);
            setPage(1);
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
              value={qInput}
              onChange={(e) => {
                setQInput(e.target.value);
                setPage(1);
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
              setPage(1);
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
            <Select
              value={sort}
              onValueChange={(v) => {
                setSort(v as "newest" | "oldest");
                setPage(1);
              }}
            >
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
            setPage(1);
          }}
          onReset={() => setFilters(EMPTY_FILTERS)}
          activeCount={[
            filters.category !== "all",
            filters.location !== "all",
            filters.from !== "",
            filters.to !== "",
          ].filter(Boolean).length}
          onClearAll={resetAll}
        />
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-destructive/40 bg-card p-12 text-center">
          <CircleAlert className="h-12 w-12 text-destructive" aria-hidden="true" />
          <p className="text-base font-semibold text-foreground">{error}</p>
          <Button onClick={resetAll} variant="outline" className="min-h-11">
            تلاش دوباره
          </Button>
        </div>
      ) : items.length === 0 ? (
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
            {hasQueryState && (
              <Button variant="outline" onClick={resetAll} className="min-h-11">
                پاک‌کردن همهٔ فیلترها
              </Button>
            )}
            <Button asChild className="min-h-11">
              <a href="/listings/new">ثبت آگهی جدید</a>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div
            className={`grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
              refetching ? "opacity-60" : "opacity-100"
            }`}
          >
            {items.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          {items.length < total && (
            <div className="mt-6 flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPage((p) => p + 1)}
                disabled={refetching}
                className="min-h-11 gap-2"
              >
                {refetching && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                بارگذاری بیشتر ({toPersianDigits(total - items.length)} آگهی
                دیگر)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
