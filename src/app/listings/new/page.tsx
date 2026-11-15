import type { Metadata } from "next";
import { Suspense } from "react";
import { CreateListingView } from "@/components/listings/create-listing-view";

export const metadata: Metadata = {
  title: "ثبت آگهی جدید",
};

export default function CreateListingPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
          <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
        </div>
      }
    >
      <CreateListingView />
    </Suspense>
  );
}
