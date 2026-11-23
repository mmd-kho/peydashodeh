import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readThread, postThreadMessage } from "@/lib/thread";

export const dynamic = "force-dynamic";

/**
 * GET /api/threads/owner/{manageToken}/{claimId}?after=123
 * گفتگو از دید ثبت‌کنندهٔ آگهی — برای polling زنده.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ manageToken: string; claimId: string }> },
) {
  const { manageToken, claimId } = await params;
  const after = Number(new URL(request.url).searchParams.get("after") ?? "0") || 0;
  const claimIdNum = Number(claimId);

  if (!Number.isInteger(claimIdNum) || claimIdNum <= 0) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  try {
    const listing = await db.listing.findUnique({
      where: { manageToken },
      select: { id: true },
    });
    if (!listing) {
      return NextResponse.json({ error: "آگهی پیدا نشد." }, { status: 404 });
    }

    const claim = await db.claimRequest.findFirst({
      where: { id: claimIdNum, listingId: listing.id },
      select: { id: true },
    });
    if (!claim) {
      return NextResponse.json({ error: "گفتگو پیدا نشد." }, { status: 404 });
    }

    const snapshot = await readThread(claim.id, "owner", after);
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("GET owner thread failed:", err);
    return NextResponse.json(
      { error: "خطا در دریافت پیام‌ها." },
      { status: 500 },
    );
  }
}

/**
 * POST /api/threads/owner/{manageToken}/{claimId}  body: { body: string }
 * ارسال پیام از سوی ثبت‌کنندهٔ آگهی.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ manageToken: string; claimId: string }> },
) {
  const { manageToken, claimId } = await params;
  const claimIdNum = Number(claimId);

  let payload: { body?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const body = String(payload.body ?? "").trim();
  if (body.length < 1 || body.length > 2000) {
    return NextResponse.json(
      { error: "متن پیام باید بین ۱ تا ۲۰۰۰ نویسه باشد." },
      { status: 400 },
    );
  }

  if (!Number.isInteger(claimIdNum) || claimIdNum <= 0) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  try {
    const listing = await db.listing.findUnique({
      where: { manageToken },
      select: { id: true },
    });
    if (!listing) {
      return NextResponse.json({ error: "آگهی پیدا نشد." }, { status: 404 });
    }

    const claim = await db.claimRequest.findFirst({
      where: { id: claimIdNum, listingId: listing.id },
      select: { id: true },
    });
    if (!claim) {
      return NextResponse.json({ error: "گفتگو پیدا نشد." }, { status: 404 });
    }

    const message = await postThreadMessage(claim.id, "owner", body);
    if (!message) {
      return NextResponse.json({ error: "ارسال پیام ممکن نشد." }, { status: 400 });
    }
    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    console.error("POST owner thread failed:", err);
    return NextResponse.json(
      { error: "ارسال پیام ممکن نشد. دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}
