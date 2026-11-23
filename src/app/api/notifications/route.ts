import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * GET /api/notifications — فهرست آخرین اعلان‌ها + تعداد خوانده‌نشده
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 });
  }

  try {
    const [items, unreadCount] = await Promise.all([
      db.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
      db.notification.count({
        where: { userId: user.id, readAt: null },
      }),
    ]);

    return NextResponse.json(
      {
        unreadCount,
        items: items.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          body: n.body,
          linkUrl: n.linkUrl,
          readAt: n.readAt ? n.readAt.toISOString() : null,
          createdAt: n.createdAt.toISOString(),
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("GET /api/notifications failed:", err);
    return NextResponse.json(
      { error: "خطا در دریافت اعلان‌ها." },
      { status: 500 },
    );
  }
}

/**
 * POST /api/notifications — علامت‌گذاری همهٔ اعلان‌ها به‌عنوان خوانده‌شده
 */
export async function POST() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 });
  }

  try {
    await db.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/notifications failed:", err);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی اعلان‌ها." },
      { status: 500 },
    );
  }
}
