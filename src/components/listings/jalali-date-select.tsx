"use client";

import { useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  JALALI_MONTHS,
  jalaliFromISO,
  jalaliMonthLength,
  jalaliToday,
  jalaliToISO,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

type PartialJalali = { jy?: number; jm?: number; jd?: number };

/**
 * Persian-first date selector: day / month / year selects on the Jalali
 * calendar. The canonical value is a Gregorian ISO `YYYY-MM-DD` string,
 * so stored data never gets corrupted by localization (Phase 4 will add
 * a full calendar popover; the conversion logic is already shared).
 */
export function JalaliDateSelect({
  value,
  onChange,
  id,
  className,
  yearFrom,
  yearTo,
  "aria-label": ariaLabel,
}: {
  value: string | undefined;
  onChange: (isoDate: string) => void;
  id?: string;
  className?: string;
  /** Inclusive Jalali year range, defaults 1380 → current year. */
  yearFrom?: number;
  yearTo?: number;
  "aria-label"?: string;
}) {
  const today = useMemo(() => jalaliToday(), []);
  const yFrom = yearFrom ?? 1380;
  const yTo = yearTo ?? today.jy;

  // While the user has only picked part of the date, selections accumulate
  // here until all three fields are chosen (better RTL form ergonomics).
  const [partial, setPartial] = useState<PartialJalali | null>(null);
  const parts = useMemo(() => {
    if (value) {
      try {
        return jalaliFromISO(value);
      } catch {
        /* fall through */
      }
    }
    return partial ?? { jy: undefined, jm: undefined, jd: undefined };
  }, [value, partial]);

  const years = useMemo(
    () => Array.from({ length: yTo - yFrom + 1 }, (_, i) => yTo - i),
    [yFrom, yTo],
  );

  const monthLen =
    parts.jy && parts.jm ? jalaliMonthLength(parts.jy, parts.jm) : 31;
  const days = useMemo(
    () => Array.from({ length: monthLen }, (_, i) => i + 1),
    [monthLen],
  );

  const update = (next: PartialJalali) => {
    const jy = next.jy ?? parts.jy;
    const jm = next.jm ?? parts.jm;
    const jdRaw = next.jd ?? parts.jd;
    if (!jy || !jm || !jdRaw) {
      // Not all three chosen yet — accumulate locally.
      setPartial({ jy, jm, jd: jdRaw });
      return;
    }
    const jd = Math.min(jdRaw, jalaliMonthLength(jy, jm));
    setPartial(null);
    onChange(jalaliToISO(jy, jm, jd));
  };

  const triggerClass =
    "w-full min-h-11 justify-between gap-1 px-3 text-sm font-normal";

  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabel ?? "انتخاب تاریخ (تقویم جلالی)"}
      className={cn("grid grid-cols-3 gap-2", className)}
    >
      {/* Day */}
      <Select
        value={parts.jd ? String(parts.jd) : undefined}
        onValueChange={(v) => update({ jd: Number(v) })}
      >
        <SelectTrigger aria-label="روز" className={triggerClass}>
          <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <SelectValue placeholder="روز" />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {days.map((d) => (
            <SelectItem key={d} value={String(d)}>
              {toPersianDigits(d)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Month */}
      <Select
        value={parts.jm ? String(parts.jm) : undefined}
        onValueChange={(v) => update({ jm: Number(v) })}
      >
        <SelectTrigger aria-label="ماه" className={triggerClass}>
          <SelectValue placeholder="ماه" />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {JALALI_MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1)}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Year */}
      <Select
        value={parts.jy ? String(parts.jy) : undefined}
        onValueChange={(v) => update({ jy: Number(v) })}
      >
        <SelectTrigger aria-label="سال" className={triggerClass}>
          <SelectValue placeholder="سال" />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {years.map((y) => (
            <SelectItem key={y} value={String(y)}>
              {toPersianDigits(y)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
