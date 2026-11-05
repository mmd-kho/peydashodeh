import type { Metadata } from "next";
import { ListingDetailsView } from "@/components/listings/listing-details-view";

export const metadata: Metadata = {
  title: "جزئیات آگهی",
};

export default function ListingDetailsPage() {
  return <ListingDetailsView />;
}
