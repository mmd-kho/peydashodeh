import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingsView } from "@/components/listings/listings-view";

export const metadata: Metadata = {
  title: "فهرست آگهی‌ها",
};

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <div className="h-8 w-40 animate-pulse rounded-md bg-muted" />
        </div>
      }
    >
      <ListingsView />
    </Suspense>
  );
}
