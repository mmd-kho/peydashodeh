/**
 * تولید تصویر برای آگهی‌های بدون عکس — سبک عکس واقعی موبایلی.
 * خروجی: db/seed-images/<listingId>.png (landscape 1344x768 متناسب با کارت 16/10)
 * اجرا: node scripts/gen-listing-images.mjs
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const OUT_DIR = path.join(process.cwd(), "db", "seed-images");
const SIZE = "1344x768";

/**
 * برای هر آگهی بدون عکس — پرامپت بر اساس عنوان و توضیح همان آگهی.
 * دستهٔ documents (کیف پول، کارت دانشجویی) هم تولید می‌شود؛ عکس‌شان در UI
 * عمومی به‌دلیل حریم خصوصی مخفی است ولی در دیتابیس و پنل مدیریت می‌ماند.
 */
const JOBS = [
  {
    id: 1024,
    prompt:
      "Realistic casual smartphone photo of a brown leather wallet with a few cards slightly sticking out, lying on a wooden library desk, natural window light, slightly angled top-down view, no readable text on cards, high quality, detailed",
  },
  {
    id: 1023,
    prompt:
      "Realistic casual smartphone photo of white wireless over-ear headphones placed next to a gray fabric carrying case on a university classroom wooden desk, natural window light, high quality, detailed",
  },
  {
    id: 1022,
    prompt:
      "Realistic casual smartphone photo of a bunch of three keys on a metal key chain with a small rectangular metal fob, lying on a stone ledge outdoors, daylight, high quality, detailed",
  },
  {
    id: 1021,
    prompt:
      "Realistic casual smartphone photo of a plain blue backpack with a black side pocket, standing upright on a city bus seat, indoor light, high quality, detailed",
  },
  {
    id: 1020,
    prompt:
      "Realistic casual smartphone photo of a green-cover notebook with handwritten physics formulas on open pages, with a few loose papers, on a lecture hall wooden desk, natural light, handwriting slightly blurred and unreadable, high quality",
  },
  {
    id: 1019,
    prompt:
      "Realistic casual smartphone photo of a white USB phone charger adapter with a neatly coiled white charging cable, on a cafeteria plastic table, natural light, high quality, detailed",
  },
  {
    id: 1018,
    prompt:
      "Realistic casual smartphone photo of brown-framed rectangular prescription eyeglasses folded, resting on a study desk next to stacked books, warm indoor light, high quality, detailed",
  },
  {
    id: 1017,
    prompt:
      "Realistic casual smartphone photo of a pair of gray knitted winter gloves placed side by side on an outdoor wooden bench, cool overcast daylight, high quality, detailed",
  },
  {
    id: 1016,
    prompt:
      "Realistic casual smartphone photo of a stainless steel tea mug with a metal lid, standing on a cafeteria tray, indoor light, high quality, detailed",
  },
  {
    id: 1015,
    prompt:
      "Realistic casual smartphone photo of a black scientific engineering calculator with many small buttons, lying on a lecture hall desk, natural light, display slightly blurred, high quality",
  },
  {
    id: 1014,
    prompt:
      "Realistic casual smartphone photo of a slim black laptop sleeve bag with zipper, lying flat on a chair seat, indoor soft light, high quality, detailed",
  },
  {
    id: 1013,
    prompt:
      "Realistic casual smartphone photo of a generic blank student ID card with rounded corners and a small photo silhouette icon, no readable text, lying on a desk, natural light, high quality",
  },
];

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const zai = await ZAI.create();

  const pending = JOBS.filter((j) => {
    const p = path.join(OUT_DIR, `${j.id}.png`);
    if (fs.existsSync(p) && fs.statSync(p).size > 10_000) {
      console.log(`skip (exists): ${j.id}.png`);
      return false;
    }
    return true;
  });

  let ok = 0;
  for (const job of pending) {
    const out = path.join(OUT_DIR, `${job.id}.png`);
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
        console.log(`ok: ${job.id}.png (${(buf.length / 1024).toFixed(0)} KB)`);
        ok++;
        done = true;
      } catch (e) {
        console.error(`attempt ${attempt} failed for ${job.id}: ${e.message}`);
        if (attempt < 3) await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
    if (!done) console.error(`FAILED permanently: ${job.id}`);
  }

  console.log(`\nGenerated ${ok}/${pending.length} images into ${OUT_DIR}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
