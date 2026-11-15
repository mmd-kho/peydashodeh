import Image from "next/image";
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

/** Soft per-category tint used behind the icon tile. */
const CATEGORY_VISUALS: Record<
  CategoryValue,
  { icon: LucideIcon; tile: string; iconColor: string }
> = {
  documents: {
    icon: CreditCard,
    tile: "bg-slate-100",
    iconColor: "text-slate-500",
  },
  bags: { icon: Backpack, tile: "bg-amber-50", iconColor: "text-amber-600" },
  electronics: {
    icon: Laptop,
    tile: "bg-sky-50",
    iconColor: "text-sky-600",
  },
  mobile: {
    icon: Smartphone,
    tile: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  keys: { icon: KeyRound, tile: "bg-violet-50", iconColor: "text-violet-600" },
  stationery: {
    icon: BookOpen,
    tile: "bg-rose-50",
    iconColor: "text-rose-600",
  },
  clothing: { icon: Shirt, tile: "bg-cyan-50", iconColor: "text-cyan-600" },
  glasses: { icon: Glasses, tile: "bg-lime-50", iconColor: "text-lime-600" },
  other: { icon: Package, tile: "bg-stone-100", iconColor: "text-stone-500" },
};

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
        <Image
          src={imageUrl}
          alt={`تصویر آگهی ${categoryLabel(category)}`}
          fill
          unoptimized
          className="object-cover"
          sizes={isLarge ? "(max-width: 1024px) 100vw, 576px" : "(max-width: 640px) 100vw, 320px"}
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
        <span className="absolute bottom-2 start-2 rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          بدون تصویر عمومی
        </span>
      )}
    </div>
  );
}
