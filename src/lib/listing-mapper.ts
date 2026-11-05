import type { Prisma } from "@prisma/client";
import type { Listing } from "./types";

/**
 * Maps a Prisma `Listing` row to the public API shape.
 * Private columns (hiddenDetails) are intentionally never mapped here.
 */
export function toPublicListing(row: Prisma.ListingGetPayload<object>): Listing {
  const fileName = row.imagePath?.split("/").pop() ?? null;
  return {
    id: String(row.id),
    title: row.title,
    descriptionPublic: row.descriptionPublic,
    itemType: row.itemType as Listing["itemType"],
    category: row.category as Listing["category"],
    eventDate: row.eventDate,
    locationText: row.locationText,
    status: row.status as Listing["status"],
    createdAt: row.createdAt.toISOString(),
    hasImage: Boolean(row.imagePath),
    imageUrl: fileName ? `/api/images/${encodeURIComponent(fileName)}` : null,
    acceptsFollowUpChat: row.acceptsFollowUpChat,
  };
}
