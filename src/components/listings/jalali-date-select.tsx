"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  JALALI_MONTHS,
  jalaliFromISO,
  jalaliMonthLength,
  jalaliToday,
  jalaliToISO,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

const WEEKDAY_LETTERS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

/**
 * تقویم شمسی بازشو: با کلیک روی دکمه، تقویم ماهانه در پنجرهٔ کوچک باز می‌شود.
 * مقدار کانونی همان رشتهٔ ISO میلادی است تا داده‌ها همیشه سالم بمانند.
 */
export function JalaliDateSelect({
  value,
  onChange,
  id,
  className,
  yearFrom,
  yearTo,
  "aria-label": ariaLabel,
  clearable,
}: {
  value: string | undefined;
  onChange: (isoDate: string) => void;
  id?: string;
  className?: string;
  /** Inclusive Jalali year range, defaults 1380 → current year. */
  yearFrom?: number;
  yearTo?: number;
  "aria-label"?: string;
  /** Show a «پاک‌کردن» button inside the popover (for date-range filters). */
  clearable?: boolean;
}) {
  const today = useMemo(() => jalaliToday(), []);
  const yFrom = yearFrom ?? 1380;
  const yTo = yearTo ?? today.jy;

  const selected = useMemo(() => {
    if (!value) return null;
    try {
      return jalaliFromISO(value);
    } catch {
      return null;
    }
  }, [value]);

  // The month the popover grid is currently showing.
  const [view, setView] = useState<{ jy: number; jm: number }>(() =>
    selected ? { jy: selected.jy, jm: selected.jm } : { jy: today.jy, jm: today.jm },
  );
  const [open, setOpen] = useState(false);

  const clampYear = (y: number) => Math.min(yTo, Math.max(yFrom, y));

  const stepMonth = (delta: number) => {
    setView((v) => {
      let jm = v.jm + delta;
      let jy = v.jy;
      if (jm < 1) {
        jm = 12;
        jy = clampYear(jy - 1);
      } else if (jm > 12) {
        jm = 1;
        jy = clampYear(jy + 1);
      }
      return { jy: jy, jm };
    });
  };

  const monthLen = jalaliMonthLength(view.jy, view.jm);

  // Weekday column (0 = Saturday) of the 1st day of the viewed month.
  const firstCol = useMemo(() => {
    const iso = jalaliToISO(view.jy, view.jm, 1);
    const d = new Date(`${iso}T00:00:00Z`);
    return (d.getUTCDay() + 1) % 7;
  }, [view]);

  const cells: (number | null)[] = [
    ...Array.from({ length: firstCol }, () => null),
    ...Array.from({ length: monthLen }, (_, i) => i + 1),
  ];

  const isToday = (jd: number) =>
    today.jy === view.jy && today.jm === view.jm && today.jd === jd;
  const isSelected = (jd: number) =>
    Boolean(selected) &&
    selected!.jy === view.jy &&
    selected!.jm === view.jm &&
    selected!.jd === jd;

  const pick = (jd: number) => {
    onChange(jalaliToISO(view.jy, view.jm, jd));
    setOpen(false);
  };

  const years = useMemo(
    () => Array.from({ length: yTo - yFrom + 1 }, (_, i) => yTo - i),
    [yFrom, yTo],
  );

  const summary = selected
    ? `${toPersianDigits(selected.jd)} ${JALALI_MONTHS[selected.jm - 1]} ${toPersianDigits(selected.jy)}`
    : "";

  return (
    <div id={id} className={className}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            setView(
              selected
                ? { jy: selected.jy, jm: selected.jm }
                : { jy: today.jy, jm: today.jm },
            );
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={ariaLabel ?? "انتخاب تاریخ"}
            className={cn(
              "min-h-11 w-full justify-between gap-2 bg-card px-3 text-sm font-normal",
              !selected && "text-muted-foreground",
            )}
          >
            <span className="truncate" dir="rtl">
              {selected ? summary : "انتخاب تاریخ"}
            </span>
            <CalendarDays
              className="h-4 w-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[19rem] p-3" dir="rtl">
          {/* Month / year navigation */}
          <div className="mb-2 flex items-center justify-between gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="ماه قبل"
              onClick={() => stepMonth(1)}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <div className="flex items-center gap-1">
              <select
                aria-label="ماه"
                value={view.jm}
                onChange={(e) => setView((v) => ({ ...v, jm: Number(e.target.value) }))}
                className="h-8 cursor-pointer rounded-md border-none bg-transparent px-1 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {JALALI_MONTHS.map((m, i) => (
                  <option key={m} value={i + 1} className="bg-popover text-popover-foreground">
                    {m}
                  </option>
                ))}
              </select>
              <select
                aria-label="سال"
                value={view.jy}
                onChange={(e) => setView((v) => ({ ...v, jy: clampYear(Number(e.target.value)) }))}
                className="h-8 cursor-pointer rounded-md border-none bg-transparent px-1 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {years.map((y) => (
                  <option key={y} value={y} className="bg-popover text-popover-foreground">
                    {toPersianDigits(y)}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8"
              aria-label="ماه بعد"
              onClick={() => stepMonth(-1)}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          {/* Weekday header + day grid */}
          <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label="تقویم">
            {WEEKDAY_LETTERS.map((w) => (
              <span
                key={w}
                aria-hidden="true"
                className="flex h-7 items-center justify-center text-[11px] font-medium text-muted-foreground"
              >
                {w}
              </span>
            ))}
            {cells.map((jd, i) =>
              jd === null ? (
                <span key={`blank-${i}`} aria-hidden="true" />
              ) : (
                <button
                  key={jd}
                  type="button"
                  onClick={() => pick(jd)}
                  aria-pressed={isSelected(jd)}
                  aria-current={isToday(jd) ? "date" : undefined}
                  className={cn(
                    "flex h-8 items-center justify-center rounded-lg text-[13px] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                    isSelected(jd)
                      ? "bg-blue-600 font-semibold text-white shadow-sm"
                      : isToday(jd)
                        ? "bg-info-soft font-medium text-info hover:bg-accent"
                        : "text-foreground hover:bg-muted",
                  )}
                >
                  {toPersianDigits(jd)}
                </button>
              ),
            )}
          </div>

          {/* Footer actions */}
          <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 text-xs"
              onClick={() => {
                onChange(jalaliToISO(today.jy, today.jm, today.jd));
                setOpen(false);
              }}
            >
              امروز
            </Button>
            {clearable && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-muted-foreground"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                پاک‌کردن
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
