/** Core domain types — maps 1:1 to the Prisma `Listing` model. */

export type ItemType = "lost" | "found";

export type ListingStatus =
  | "active"
  | "under_review"
  | "handed_over"
  | "closed"
  | "rejected"
  | "expired";

export type CategoryValue =
  | "documents"
  | "bags"
  | "electronics"
  | "mobile"
  | "keys"
  | "stationery"
  | "clothing"
  | "glasses"
  | "other";

export interface Listing {
  /** Human-friendly short id, shown to users in Persian digits. */
  id: string;
  title: string;
  /** Public description only — never contains contact details or ownership clues. */
  descriptionPublic: string;
  itemType: ItemType;
  category: CategoryValue;
  /** Event date (lost/found day) as ISO `YYYY-MM-DD`. */
  eventDate: string;
  /** Approximate, non-sensitive location text. */
  locationText: string;
  status: ListingStatus;
  /** Creation timestamp, ISO UTC. Displayed in Asia/Tehran, Jalali calendar. */
  createdAt: string;
  /** Whether a public image file exists for this listing. */
  hasImage: boolean;
  /** URL of the stored image (never exposed for sensitive categories). */
  imageUrl: string | null;
  /** Whether the reporter accepts the in-app private follow-up chat. */
  acceptsFollowUpChat: boolean;
}
