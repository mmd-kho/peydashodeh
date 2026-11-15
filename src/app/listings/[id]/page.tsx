import type { Metadata } from "next";
import { ListingDetailsView } from "@/components/listings/listing-details-view";
import { db } from "@/lib/db";
import { toPublicListing } from "@/lib/listing-mapper";
import type { Listing } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getListing(id: string): Promise<Listing | null> {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;
  try {
    const row = await db.listing.findUnique({ where: { id: numericId } });
    return row ? toPublicListing(row) : null;
  } catch (err) {
    console.error("Failed to load listing:", err);
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListing(id);
  return {
    title: listing ? listing.title : "آگهی پیدا نشد",
  };
}

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = await getListing(id);
  return <ListingDetailsView listing={listing} />;
}
