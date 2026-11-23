/**
 * اتصال تصاویر تولیدشده به آگهی‌ها — با همان درایور ذخیره‌سازی پروژه.
 * هر عکس در جدول Image (uuid, mime, bytes) ذخیره و imagePath آگهی = "db:<uuid>" می‌شود.
 * اجرا: node scripts/attach-seed-images.mjs
 */
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const DIR = path.join(process.cwd(), "db", "seed-images");

const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

async function main() {
  const files = fs.readdirSync(DIR).filter((f) => MIME[path.extname(f)]);
  let attached = 0;

  for (const f of files) {
    const listingId = parseInt(path.basename(f, path.extname(f)), 10);
    if (!Number.isFinite(listingId)) continue;

    const listing = await db.listing.findUnique({
      where: { id: listingId },
      select: { id: true, title: true, imagePath: true },
    });
    if (!listing) {
      console.log(`skip (no listing ${listingId})`);
      continue;
    }
    if (listing.imagePath) {
      console.log(`skip (already has image): ${listingId} ${listing.title}`);
      continue;
    }

    const bytes = fs.readFileSync(path.join(DIR, f));
    const mime = MIME[path.extname(f)];
    const id = randomUUID();
    await db.image.create({ data: { id, mime, bytes } });
    await db.listing.update({
      where: { id: listingId },
      data: { imagePath: `db:${id}` },
    });
    attached++;
    console.log(`attached: ${listingId} ${listing.title} -> db:${id.slice(0, 8)}…`);
  }

  console.log(`\nAttached ${attached} images.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
