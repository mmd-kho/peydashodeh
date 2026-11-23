import {
  Backpack,
  BookOpen,
  CreditCard,
  Glasses,
  KeyRound,
  Laptop,
  Package,
  Shirt,
  Smartphone,
  Lock,
  type LucideIcon,
} from "lucide-react";
import type { CategoryValue } from "@/lib/types";
import { SENSITIVE_IMAGE_CATEGORIES, categoryLabel } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ListingPhoto } from "./listing-photo";

/** Soft per-category tint used behind the icon tile (light + dark). */
const CATEGORY_VISUALS: Record<
  CategoryValue,
  { icon: LucideIcon; tile: string; iconColor: string }
> = {
  documents: {
    icon: CreditCard,
    tile: "bg-slate-100 dark:bg-slate-400/10",
    iconColor: "text-slate-500 dark:text-slate-400",
  },
  bags: {
    icon: Backpack,
    tile: "bg-amber-50 dark:bg-amber-400/10",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  electronics: {
    icon: Laptop,
    tile: "bg-sky-50 dark:bg-sky-400/10",
    iconColor: "text-sky-600 dark:text-sky-400",
  },
  mobile: {
    icon: Smartphone,
    tile: "bg-emerald-50 dark:bg-emerald-400/10",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  keys: {
    icon: KeyRound,
    tile: "bg-violet-50 dark:bg-violet-400/10",
    iconColor: "text-violet-600 dark:text-violet-400",
  },
  stationery: {
    icon: BookOpen,
    tile: "bg-rose-50 dark:bg-rose-400/10",
    iconColor: "text-rose-600 dark:text-rose-400",
  },
  clothing: {
    icon: Shirt,
    tile: "bg-cyan-50 dark:bg-cyan-400/10",
    iconColor: "text-cyan-600 dark:text-cyan-400",
  },
  glasses: {
    icon: Glasses,
    tile: "bg-lime-50 dark:bg-lime-400/10",
    iconColor: "text-lime-600 dark:text-lime-400",
  },
  other: {
    icon: Package,
    tile: "bg-stone-100 dark:bg-stone-400/10",
    iconColor: "text-stone-500 dark:text-stone-400",
  },
};

export function getCategoryVisual(category: CategoryValue) {
  return CATEGORY_VISUALS[category];
}

export function CategoryIcon({
  category,
  className,
}: {
  category: CategoryValue;
  className: string;
}) {
  const Icon = CATEGORY_VISUALS[category].icon;
  return <Icon className={className} aria-hidden="true" />;
}

/**
 * Visual for a listing. When a public photo exists it is shown; for
 * sensitive categories (documents/cards) the photo is never displayed —
 * a privacy notice appears instead, even if a file was stored.
 * If the photo URL fails to load (dead/old disk-path reference),
 * ListingPhoto swaps in the category-icon placeholder.
 */
export function ListingVisual({
  category,
  hasImage,
  imageUrl,
  isLarge = false,
  className,
}: {
  category: CategoryValue;
  hasImage: boolean;
  imageUrl?: string | null;
  isLarge?: boolean;
  className?: string;
}) {
  const sensitive = SENSITIVE_IMAGE_CATEGORIES.includes(category);
  const showPhoto = hasImage && imageUrl && !sensitive;
  const visual = CATEGORY_VISUALS[category];

  return (
    <div
      role="img"
      aria-label={
        sensitive
          ? "تصویر این آگهی به دلیل حریم خصوصی نمایش داده نمی‌شود"
          : showPhoto
            ? `تصویر آگهی ${categoryLabel(category)}`
            : `آیکون دستهٔ ${categoryLabel(category)}`
      }
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-xl",
        isLarge ? "aspect-[16/10]" : "aspect-[16/10] h-auto",
        visual.tile,
        className,
      )}
    >
      {sensitive ? (
        <div className="flex flex-col items-center gap-2 p-4 text-center">
          <Lock
            className={cn(
              visual.iconColor,
              isLarge ? "h-12 w-12" : "h-8 w-8",
            )}
            aria-hidden="true"
          />
          <span className="max-w-56 text-xs leading-6 text-muted-foreground">
            تصویر این آگهی به‌دلیل احتمال وجود اطلاعات حساس، نمایش داده
            نمی‌شود.
          </span>
        </div>
      ) : showPhoto ? (
        <ListingPhoto
          src={imageUrl}
          alt={`تصویر آگهی ${categoryLabel(category)}`}
          className="object-cover"
          sizes={isLarge ? "(max-width: 1024px) 100vw, 576px" : "(max-width: 640px) 100vw, 320px"}
          fallback={
            <CategoryIcon
              category={category}
              className={cn(
                visual.iconColor,
                isLarge ? "h-16 w-16 opacity-80" : "h-10 w-10 opacity-80",
              )}
              aria-hidden="true"
            />
          }
        />
      ) : (
        <CategoryIcon
          category={category}
          className={cn(
            visual.iconColor,
            isLarge ? "h-16 w-16 opacity-80" : "h-10 w-10 opacity-80",
          )}
        />
      )}
      {!showPhoto && !sensitive && (
        <span className="absolute bottom-2 start-2 rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-black/60">
          بدون تصویر عمومی
        </span>
      )}
    </div>
  );
}
