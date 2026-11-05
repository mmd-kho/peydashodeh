/** Core domain types — Phase 1 (UI foundation). Phase 2 maps these to Supabase. */

export type ItemType = "lost" | "found";

export type ListingStatus =
  | "active"
  | "under_review"
  | "handed_over"
  | "closed"
  | "rejected";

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
  /** Privacy rule: documents/cards never show a public image. */
  hasImage: boolean;
  /** Whether the reporter accepts the in-app private follow-up chat. */
  acceptsFollowUpChat: boolean;
  /** Demo-data marker (user-submitted demo listings are false). */
  isDemo: boolean;
}
