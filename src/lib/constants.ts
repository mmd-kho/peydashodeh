import type { CategoryValue, ListingStatus } from "./types";

export const SITE = {
  name: "پیداشده",
  university: "دانشگاه سمنان",
  tagline: "سامانهٔ وسایل گم‌شده و پیداشده",
} as const;

/** Categories per Master Prompt (the agreed single source for the list). */
export const CATEGORIES: { value: CategoryValue; label: string }[] = [
  { value: "documents", label: "مدارک و کارت‌ها" },
  { value: "bags", label: "کیف و کوله‌پشتی" },
  { value: "electronics", label: "وسایل دیجیتال" },
  { value: "mobile", label: "موبایل و لوازم جانبی" },
  { value: "keys", label: "کلید و سوییچ" },
  { value: "stationery", label: "لوازم‌التحریر و جزوه" },
  { value: "clothing", label: "پوشاک و اکسسوری" },
  { value: "glasses", label: "عینک" },
  { value: "other", label: "سایر وسایل" },
];

export function categoryLabel(value: CategoryValue): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? "سایر وسایل";
}

/** Categories whose public image is hidden for privacy (e.g. student cards). */
export const SENSITIVE_IMAGE_CATEGORIES: CategoryValue[] = ["documents"];

/** Approximate campus locations — generic, non-sensitive. */
export const LOCATIONS: string[] = [
  "دانشکدهٔ فنی و مهندسی",
  "دانشکدهٔ علوم پایه",
  "دانشکدهٔ ادبیات و علوم انسانی",
  "کتابخانهٔ مرکزی",
  "سلف دانشجویی",
  "سالن ورزشی",
  "خوابگاه دانشجویی",
  "ساختمان مرکزی",
  "آمفی‌تئاتر",
  "حراست دانشگاه",
  "پارکینگ و ورودی",
  "محوطهٔ دانشگاه",
];

/** Status model — internal values per spec, Persian labels for display. */
export const STATUS_CONFIG: Record<
  ListingStatus,
  { label: string; className: string; dotClassName: string }
> = {
  active: {
    label: "فعال",
    className: "bg-success-soft text-success border-success/25",
    dotClassName: "bg-success",
  },
  under_review: {
    label: "در حال بررسی",
    className: "bg-warning-soft text-warning border-warning/25",
    dotClassName: "bg-warning",
  },
  handed_over: {
    label: "تحویل‌شده",
    className: "bg-info-soft text-info border-info/25",
    dotClassName: "bg-info",
  },
  closed: {
    label: "بسته‌شده",
    className: "bg-muted text-muted-foreground border-border",
    dotClassName: "bg-muted-foreground",
  },
  rejected: {
    label: "ردشده",
    className: "bg-danger-soft text-destructive border-destructive/25",
    dotClassName: "bg-destructive",
  },
  expired: {
    label: "منقضی‌شده",
    className: "bg-muted text-muted-foreground border-border",
    dotClassName: "bg-muted-foreground",
  },
};

/** وضعیت‌هایی که در فهرست عمومی نمایش داده می‌شوند. */
export const PUBLIC_LISTING_STATUSES: ListingStatus[] = [
  "active",
  "under_review",
  "handed_over",
];

/** آگهی‌های قدیمی‌تر از این مقدار روز، خودکار منقضی می‌شوند. */
export const LISTING_EXPIRY_DAYS = 90;

/** دلایل گزارش آگهی نامناسب. */
export const REPORT_REASONS = [
  { value: "spam", label: "تبلیغاتی یا مزاحم" },
  { value: "duplicate", label: "تکراری" },
  { value: "fake", label: "غیرواقعی" },
  { value: "inappropriate", label: "نامناسب" },
  { value: "other", label: "دلیل دیگر" },
] as const;

export const ITEM_TYPE_CONFIG = {
  lost: {
    label: "گم‌شده",
    longLabel: "وسیلهٔ گم‌شده",
    className: "bg-warning-soft text-warning border-warning/25",
  },
  found: {
    label: "پیداشده",
    longLabel: "وسیلهٔ پیداشده",
    className: "bg-success-soft text-success border-success/25",
  },
} as const;

export const TYPE_TABS = [
  { value: "all", label: "همه" },
  { value: "lost", label: "گم‌شده" },
  { value: "found", label: "پیداشده" },
] as const;
