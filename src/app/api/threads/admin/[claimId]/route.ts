import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { readThread, postThreadMessage } from "@/lib/thread";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getSessionUser();
  return user?.role === "admin" ? user : null;
}

/**
 * GET /api/threads/admin/{claimId}?after=123
 * گفتگو از دید مدیر سامانه — برای polling زنده.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ claimId: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی مجاز نیست." }, { status: 403 });
  }

  const { claimId } = await params;
  const claimIdNum = Number(claimId);
  if (!Number.isInteger(claimIdNum) || claimIdNum <= 0) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
  const after = Number(new URL(request.url).searchParams.get("after") ?? "0") || 0;

  try {
    const claim = await db.claimRequest.findUnique({
      where: { id: claimIdNum },
      select: { id: true },
    });
    if (!claim) {
      return NextResponse.json({ error: "گفتگو پیدا نشد." }, { status: 404 });
    }

    const snapshot = await readThread(claim.id, "admin", after);
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("GET admin thread failed:", err);
    return NextResponse.json(
      { error: "خطا در دریافت پیام‌ها." },
      { status: 500 },
    );
  }
}

/**
 * POST /api/threads/admin/{claimId}  body: { body: string }
 * ارسال پیام از سوی مدیر سامانه.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ claimId: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی مجاز نیست." }, { status: 403 });
  }

  const { claimId } = await params;
  const claimIdNum = Number(claimId);
  if (!Number.isInteger(claimIdNum) || claimIdNum <= 0) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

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
      where: { id: claimIdNum },
      select: { id: true },
    });
    if (!claim) {
      return NextResponse.json({ error: "گفتگو پیدا نشد." }, { status: 404 });
    }

    const message = await postThreadMessage(claim.id, "admin", body);
    if (!message) {
      return NextResponse.json({ error: "ارسال پیام ممکن نشد." }, { status: 400 });
    }
    return NextResponse.json({ message }, { status: 201 });
  } catch (err) {
    console.error("POST admin thread failed:", err);
    return NextResponse.json(
      { error: "ارسال پیام ممکن نشد. دوباره تلاش کنید." },
      { status: 500 },
    );
  }
}
