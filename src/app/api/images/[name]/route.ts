import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "db", "uploads");

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** GET /api/images/[name] — تصویر از دیتابیس (id) یا فایل قدیمی روی دیسک. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  // فقط نام ساده — بدون مسیر و بدون traversal
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
    return NextResponse.json({ error: "نام فایل نامعتبر است." }, { status: 400 });
  }

  // ۱) تصاویر ذخیره‌شده در دیتابیس (شناسهٔ UUID)
  if (UUID_RE.test(name)) {
    const row = await db.image.findUnique({ where: { id: name } });
    if (!row) {
      return NextResponse.json({ error: "تصویر پیدا نشد." }, { status: 404 });
    }
    return new NextResponse(new Uint8Array(row.bytes), {
      headers: {
        "Content-Type": row.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  // ۲) فایل‌های قدیمی روی دیسک (سازگاری با داده‌های قبلی)
  const ext = path.extname(name).toLowerCase();
  const contentType = CONTENT_TYPES[ext];
  if (!contentType) {
    return NextResponse.json(
      { error: "نوع فایل پشتیبانی نمی‌شود." },
      { status: 400 },
    );
  }

  try {
    const file = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "تصویر پیدا نشد." }, { status: 404 });
  }
}
