import { randomUUID } from "crypto";
import { db } from "@/lib/db";

/**
 * ذخیره‌سازی تصاویر با دو درایور:
 *  - "db": خود دیتابیس (پیش‌فرض — بدون نیاز به تنظیم اضافه)
 *  - "supabase": Supabase Storage (در صورت تنظیم متغیرهای محیطی)
 * کلیدهای محرمانه فقط سمت سرور استفاده می‌شوند.
 */

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = "listing-images";

export const IMAGE_MAX_MB = 5;
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function driver(): "db" | "supabase" {
  return SUPABASE_URL && SUPABASE_KEY ? "supabase" : "db";
}

export interface StoredImage {
  /** مقداری که در ستون imagePath ذخیره می‌شود. */
  imagePath: string;
  /** آدرس عمومی نمایش تصویر. */
  imageUrl: string;
}

export async function saveListingImage(file: File): Promise<StoredImage> {
  const ext = IMAGE_TYPES[file.type];
  const bytes = Buffer.from(await file.arrayBuffer());

  if (driver() === "supabase" && SUPABASE_URL && SUPABASE_KEY) {
    const path = `${randomUUID()}.${ext}`;
    const res = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": file.type,
        },
        body: new Uint8Array(bytes),
      },
    );
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`storage upload failed: ${res.status} ${detail.slice(0, 200)}`);
    }
    return {
      imagePath: `supabase:${BUCKET}/${path}`,
      imageUrl: `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`,
    };
  }

  const id = randomUUID();
  await db.image.create({ data: { id, mime: file.type, bytes } });
  return { imagePath: `db:${id}`, imageUrl: `/api/images/${id}` };
}

/** آدرس عمومی از روی مقدار ذخیره‌شدهٔ imagePath. */
export function publicImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  if (imagePath.startsWith("db:")) return `/api/images/${imagePath.slice(3)}`;
  if (imagePath.startsWith("supabase:")) {
    const p = imagePath.slice("supabase:".length);
    return SUPABASE_URL
      ? `${SUPABASE_URL}/storage/v1/object/public/${p}`
      : null;
  }
  // مسیر قدیمی فایل روی دیسک
  const name = imagePath.split("/").pop();
  return name ? `/api/images/${encodeURIComponent(name)}` : null;
}
