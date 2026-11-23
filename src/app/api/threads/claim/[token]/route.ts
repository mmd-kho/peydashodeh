import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { readThread, postThreadMessage } from "@/lib/thread";

export const dynamic = "force-dynamic";

/**
 * GET /api/threads/claim/{claimToken}?after=123
 * گفتگو از دید درخواست‌کننده — برای polling زنده.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const after = Number(new URL(request.url).searchParams.get("after") ?? "0") || 0;

  try {
    const claim = await db.claimRequest.findUnique({
      where: { claimToken: token },
      select: { id: true },
    });
    if (!claim) {
      return NextResponse.json({ error: "گفتگو پیدا نشد." }, { status: 404 });
    }

    const snapshot = await readThread(claim.id, "claimant", after);
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("GET claim thread failed:", err);
    return NextResponse.json(
      { error: "خطا در دریافت پیام‌ها." },
      { status: 500 },
    );
  }
}

/**
 * POST /api/threads/claim/{claimToken}  body: { body: string }
 * ارسال پیام از سوی درخواست‌کننده.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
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

  try {
    const claim = await db.claimRequest.findUnique({
      where: { claimToken: token },
      select: { id: true },
    });
    if (!claim) {
      return NextResponse.json({ error: "گفتگو پیدا نشد." }, { status: 404 });
    }

    const message = await postThreadMessage(claim.id, "claimant", body);
    if (!message) {
      return NextResponse.json({ error: "ارسال پیام ممکن نشد." }, { status: 400 });
    }
    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    console.error("POST claim thread failed:", err);
    return NextResponse.json(
      { error: "ارسال پیام ممکن نشد. دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}
