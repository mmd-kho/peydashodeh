/**
 * تولید عکس دسته‌بندی‌ها برای صفحهٔ اصلی — سبک یکدست محصول روی پس‌زمینهٔ پاستلی.
 * رنگ پس‌زمینه هر عکس با tint همون دسته در UI هماهنگ است.
 * خروجی: public/categories/<value>.png (مربع 1024) → فشرده‌سازی jpg جداگانه.
 * اجرا: node scripts/gen-category-images.mjs
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const OUT_DIR = path.join(process.cwd(), "public", "categories");
const SIZE = "1024x1024";

const STYLE =
  "clean minimal product photograph, single object centered, soft pastel solid color background, soft studio lighting, gentle soft shadow, slightly angled view, no text, no watermark, high quality, detailed";

const JOBS = [
  {
    value: "documents",
    bg: "soft gray-blue",
    prompt: `${STYLE}, a generic blank plastic ID card and a few bank cards fanned out, no readable text on cards, ${"soft gray-blue"} background`,
  },
  {
    value: "bags",
    bg: "soft warm amber",
    prompt: `${STYLE}, a small blue backpack with black side pocket, ${"soft warm amber"} background`,
  },
  {
    value: "electronics",
    bg: "soft light sky blue",
    prompt: `${STYLE}, white wireless over-ear headphones with a gray carrying case, ${"soft light sky blue"} background`,
  },
  {
    value: "mobile",
    bg: "soft mint green",
    prompt: `${STYLE}, a modern smartphone lying flat with white charging cable neatly coiled beside it, screen off, no visible text, ${"soft mint green"} background`,
  },
  {
    value: "keys",
    bg: "soft lavender",
    prompt: `${STYLE}, a bunch of three metal keys on a keyring with a small rectangular fob, ${"soft lavender"} background`,
  },
  {
    value: "stationery",
    bg: "soft rose pink",
    prompt: `${STYLE}, a green-cover notebook with two pens and a small stack of paper, handwriting unreadable, ${"soft rose pink"} background`,
  },
  {
    value: "clothing",
    bg: "soft cyan",
    prompt: `${STYLE}, a neatly folded gray knitted scarf and a pair of gray knitted gloves, ${"soft cyan"} background`,
  },
  {
    value: "glasses",
    bg: "soft light lime green",
    prompt: `${STYLE}, brown-framed rectangular eyeglasses folded, ${"soft light lime green"} background`,
  },
  {
    value: "other",
    bg: "soft warm gray",
    prompt: `${STYLE}, a small closed cardboard parcel box tied with twine, ${"soft warm gray"} background`,
  },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const zai = await ZAI.create();

  const pending = JOBS.filter((j) => {
    const p = path.join(OUT_DIR, `${j.value}.png`);
    if (fs.existsSync(p) && fs.statSync(p).size > 10_000) {
      console.log(`skip (exists): ${j.value}.png`);
      return false;
    }
    return true;
  });

  let ok = 0;
  for (const job of pending) {
    const out = path.join(OUT_DIR, `${job.value}.png`);
    let done = false;
    for (let attempt = 1; attempt <= 3 && !done; attempt++) {
      try {
        const res = await zai.images.generations.create({
          prompt: job.prompt,
          size: SIZE,
        });
        const b64 = res?.data?.[0]?.base64;
        if (!b64) throw new Error("empty base64");
        const buf = Buffer.from(b64, "base64");
        if (buf.length < 10_000) throw new Error("suspiciously small image");
        fs.writeFileSync(out, buf);
        console.log(`ok: ${job.value}.png (${(buf.length / 1024).toFixed(0)} KB)`);
        ok++;
        done = true;
      } catch (e) {
        console.error(`attempt ${attempt} failed for ${job.value}: ${e.message}`);
        if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
    if (!done) console.error(`FAILED permanently: ${job.value}`);
  }

  console.log(`\nGenerated ${ok}/${pending.length} images into ${OUT_DIR}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
