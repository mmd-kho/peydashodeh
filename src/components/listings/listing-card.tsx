import Link from "next/link";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import type { Listing } from "@/lib/types";
import { categoryLabel } from "@/lib/constants";
import { formatJalaliDate, toPersianDigits } from "@/lib/format";
import { ItemTypeBadge, StatusBadge } from "./listing-badges";
import { ListingVisual, getCategoryVisual } from "./listing-visual";
import { TimeAgo } from "./time-ago";
import { cn } from "@/lib/utils";

export function ListingCard({ listing }: { listing: Listing }) {
  const visual = getCategoryVisual(listing.category);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-info/40 hover:shadow-xl focus-within:border-info/40 focus-within:shadow-lg">
      <div className="relative">
        <ListingVisual
          category={listing.category}
          hasImage={listing.hasImage}
          imageUrl={listing.imageUrl}
          className="rounded-none border-b border-border/60"
        />
        <div className="absolute top-2 start-2 flex flex-wrap gap-1.5">
          <ItemTypeBadge type={listing.itemType} className="shadow-sm" />
          <StatusBadge status={listing.status} className="shadow-sm" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-foreground">
          <Link
            href={`/listings/${listing.id}`}
            className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {listing.title}
          </Link>
        </h3>

        <dl className="grid gap-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{listing.locationText}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {formatJalaliDate(listing.eventDate)}
              <span aria-hidden="true"> • </span>
              <TimeAgo iso={listing.createdAt} />
            </span>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between pt-1.5">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium",
              visual.tile,
              visual.iconColor,
            )}
          >
            {categoryLabel(listing.category)}
          </span>
          <Link
            href={`/listings/${listing.id}`}
            className="inline-flex items-center gap-1 rounded-md text-xs font-medium text-info transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            aria-label={`مشاهدهٔ جزئیات آگهی ${listing.title}`}
          >
            مشاهدهٔ جزئیات
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <p className="sr-only">
          شناسهٔ آگهی: {toPersianDigits(listing.id)}
        </p>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="aspect-[16/10] w-full animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
        <div className="h-3.5 w-1/2 animate-pulse rounded-md bg-muted" />
        <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}
