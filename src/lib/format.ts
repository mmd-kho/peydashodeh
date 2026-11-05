import {
  JALALI_MONTHS,
  JALALI_WEEKDAYS,
  jalaliFromISO,
  tehranToJalali,
} from "./jalali";

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Convert all Latin/Arabic digits to Persian digits. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/** Normalize Persian/Arabic/Western digits to Latin (for processing input). */
export function toLatinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** «۱۴ آبان ۱۴۰۵» — event date stored as ISO `YYYY-MM-DD`. */
export function formatJalaliDate(isoDate: string): string {
  try {
    const { jy, jm, jd } = jalaliFromISO(isoDate);
    return `${toPersianDigits(jd)} ${JALALI_MONTHS[jm - 1]} ${toPersianDigits(jy)}`;
  } catch {
    return isoDate;
  }
}

/** «شنبه، ۱۴ آبان ۱۴۰۵» */
export function formatJalaliDateWithWeekday(isoDate: string): string {
  try {
    const [gy, gm, gd] = isoDate.split("-").map((n) => parseInt(n, 10));
    const d = new Date(Date.UTC(gy, gm - 1, gd));
    // 1399-01-01 (2020-03-20) was a Friday → anchor weekday via actual date
    const weekday = JALALI_WEEKDAYS[(d.getUTCDay() + 1) % 7];
    return `${weekday}، ${formatJalaliDate(isoDate)}`;
  } catch {
    return formatJalaliDate(isoDate);
  }
}

function tehranTimeParts(date: Date): { hh: string; mm: string } {
  const shifted = new Date(date.getTime() + 3.5 * 60 * 60 * 1000);
  return { hh: pad2(shifted.getUTCHours()), mm: pad2(shifted.getUTCMinutes()) };
}

/** «۱۴ آبان ۱۴۰۵، ساعت ۱۶:۴۵» — for timestamps (ISO UTC in, Tehran out). */
export function formatJalaliDateTime(isoDateTime: string): string {
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return isoDateTime;
  const { jy, jm, jd } = tehranToJalali(d);
  const { hh, mm } = tehranTimeParts(d);
  return `${toPersianDigits(jd)} ${JALALI_MONTHS[jm - 1]} ${toPersianDigits(jy)}، ساعت ${toPersianDigits(`${hh}:${mm}`)}`;
}

/** Relative Persian time: «۳ روز پیش» … falls back to Jalali date after 30 days. */
export function formatTimeAgo(isoDateTime: string): string {
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return isoDateTime;
  const diffMs = Date.now() - d.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "چند لحظه پیش";
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${toPersianDigits(hours)} ساعت پیش`;
  const days = Math.floor(hours / 24);
  if (days <= 30) return `${toPersianDigits(days)} روز پیش`;
  const { jy, jm, jd } = tehranToJalali(d);
  return `${toPersianDigits(jd)} ${JALALI_MONTHS[jm - 1]} ${toPersianDigits(jy)}`;
}

/** Plain number → Persian digits (counters, ids, pagination). */
export function faNum(n: number): string {
  return toPersianDigits(n);
}
