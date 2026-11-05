import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { toPublicListing } from "@/lib/listing-mapper";

export const dynamic = "force-dynamic";

/** GET /api/listings/[id] — جزئیات یک آگهی (بدون فیلدهای خصوصی). */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "شناسهٔ آگهی نامعتبر است." }, { status: 400 });
  }

  try {
    const row = await db.listing.findUnique({ where: { id: numericId } });
    if (!row) {
      return NextResponse.json({ error: "آگهی پیدا نشد." }, { status: 404 });
    }
    return NextResponse.json(
      { listing: toPublicListing(row) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("GET /api/listings/[id] failed:", err);
    return NextResponse.json(
      { error: "خطا در خواندن آگهی. لطفاً دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}
