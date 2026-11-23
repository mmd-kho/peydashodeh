"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";
import { toPersianDigits } from "@/lib/format";
import { JalaliDateSelect } from "./jalali-date-select";

export interface FiltersState {
  category: string; // 'all' | CategoryValue
  location: string; // 'all' | location text
  from: string; // ISO date | ''
  to: string; // ISO date | ''
}

export const EMPTY_FILTERS: FiltersState = {
  category: "all",
  location: "all",
  from: "",
  to: "",
};

export function hasActiveFilters(f: FiltersState): boolean {
  return (
    f.category !== "all" ||
    f.location !== "all" ||
    f.from !== "" ||
    f.to !== ""
  );
}

/**
 * پنل فیلترها — در دسکتاپ همیشه باز، در موبایل جمع‌شونده.
 */
export function ListingsFilters({
  value,
  onChange,
  onReset,
  activeCount,
  onClearAll,
}: {
  value: FiltersState;
  onChange: (next: FiltersState) => void;
  onReset: () => void;
  activeCount: number;
  onClearAll: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const selectTrigger =
    "w-full min-h-11 justify-between px-3 text-sm font-normal";

  return (
    <section aria-label="فیلترها" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="listings-filters-panel"
          className="min-h-11 gap-2 sm:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          فیلترها
          {activeCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-info px-1 text-[11px] font-semibold text-white">
              {toPersianDigits(activeCount)}
            </span>
          )}
        </Button>
        {hasActiveFilters(value) && (
          <Button
            type="button"
            variant="ghost"
            onClick={onReset}
            className="min-h-11 gap-1.5 text-muted-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            پاک‌کردن فیلترها
          </Button>
        )}
      </div>

      <div
        id="listings-filters-panel"
        className={`grid gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 ${
          mobileOpen ? "grid" : "hidden sm:grid"
        }`}
      >
        <div className="space-y-1.5">
          <label
            htmlFor="filter-category"
            className="text-sm font-medium text-foreground"
          >
            دسته‌بندی
          </label>
          <Select
            value={value.category}
            onValueChange={(v) => onChange({ ...value, category: v })}
          >
            <SelectTrigger id="filter-category" className={selectTrigger}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همهٔ دسته‌ها</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="filter-location"
            className="text-sm font-medium text-foreground"
          >
            مکان تقریبی
          </label>
          <Select
            value={value.location}
            onValueChange={(v) => onChange({ ...value, location: v })}
          >
            <SelectTrigger id="filter-location" className={selectTrigger}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همهٔ مکان‌ها</SelectItem>
              {LOCATIONS.map((l) => (
                <SelectItem key={l} value={l}>
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <span className="text-sm font-medium text-foreground">
            بازهٔ تاریخ
          </span>
          <div className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">از تاریخ</span>
              <JalaliDateSelect
                aria-label="از تاریخ"
                value={value.from || undefined}
                onChange={(iso) => onChange({ ...value, from: iso })}
                clearable
              />
            </div>
            <span
              aria-hidden="true"
              className="hidden justify-self-center text-muted-foreground sm:block"
            >
              تا
            </span>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground">تا تاریخ</span>
              <JalaliDateSelect
                aria-label="تا تاریخ"
                value={value.to || undefined}
                onChange={(iso) => onChange({ ...value, to: iso })}
                clearable
              />
            </div>
          </div>
        </div>

        {hasActiveFilters(value) && (
          <div className="sm:col-span-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClearAll}
              className="min-h-10 gap-1.5 text-muted-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              پاک‌کردن همهٔ فیلترها
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
