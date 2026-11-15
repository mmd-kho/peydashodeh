import Link from "next/link";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import type { Listing } from "@/lib/types";
import { categoryLabel } from "@/lib/constants";
import { formatJalaliDate, toPersianDigits } from "@/lib/format";
import { ItemTypeBadge, StatusBadge } from "./listing-badges";
import { ListingVisual } from "./listing-visual";
import { TimeAgo } from "./time-ago";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md focus-within:shadow-md">
      <div className="p-3 pb-0">
        <ListingVisual
          category={listing.category}
          hasImage={listing.hasImage}
          imageUrl={listing.imageUrl}
        />
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <ItemTypeBadge type={listing.itemType} />
          <StatusBadge status={listing.status} />
        </div>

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
          <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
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
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-3 shadow-sm">
      <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-muted" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex gap-2">
          <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
          <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
        <div className="h-3.5 w-1/2 animate-pulse rounded-md bg-muted" />
        <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-muted" />
      </div>
    </div>
  );
}
