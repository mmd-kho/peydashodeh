/**
 * Seed — آگهی‌های نمونهٔ اولیه برای شروع کار سامانه.
 * اجرا: bun db/seed.ts
 */
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;

function daysAgoISO(n: number): string {
  return new Date(Date.now() - n * DAY).toISOString();
}

function daysAgoDate(n: number): string {
  return daysAgoISO(n).slice(0, 10);
}

const SEED = [
  {
    id: 1024,
    title: "کیف پول چرمی قهوه‌ای",
    descriptionPublic:
      "یک کیف پول چرمی قهوه‌ای حاوی چند کارت، بین صندلی‌های سالن مطالعهٔ کتابخانهٔ مرکزی پیدا شد. صاحب محترم لطفاً از طریق سامانه پیگیری کند و نام کارت‌های داخل کیف را ذکر کند.",
    itemType: "found",
    category: "documents",
    eventDate: daysAgoDate(1),
    locationText: "کتابخانهٔ مرکزی",
    status: "active",
    createdAt: daysAgoISO(1),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1023,
    title: "هدفون بی‌سیم سفید",
    descriptionPublic:
      "هدفون بی‌سیم سفید رنگ با کیف نگهدارندهٔ خاکستری، روز گذشته در دانشکدهٔ فنی و مهندسی گم کرده‌ام. احتمالاً بین کلاس‌های طبقهٔ دوم جا مانده باشد.",
    itemType: "lost",
    category: "electronics",
    eventDate: daysAgoDate(2),
    locationText: "دانشکدهٔ فنی و مهندسی",
    status: "active",
    createdAt: daysAgoISO(2),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1022,
    title: "کلید با زنجیر فلزی و آویز",
    descriptionPublic:
      "یک دسته کلید با زنجیر فلزی و آویز مستطیلی، در محوطهٔ جلوی سلف دانشجویی پیدا شد. در اختیار حراست دانشگاه قرار گرفته و پس از احراز مالکیت تحویل داده می‌شود.",
    itemType: "found",
    category: "keys",
    eventDate: daysAgoDate(2),
    locationText: "سلف دانشجویی",
    status: "active",
    createdAt: daysAgoISO(2),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1021,
    title: "کوله‌پشتی آبی‌رنگ",
    descriptionPublic:
      "کوله‌پشتی آبی‌رنگ با جیب کناری مشکی، حاوی جزوه و لوازم شخصی، ظهر امروز در اتوبوس بین‌کمپس جا مانده است. اگر کسی پیدا کرده لطفاً از طریق سامانه اطلاع دهد.",
    itemType: "lost",
    category: "bags",
    eventDate: daysAgoDate(1),
    locationText: "محوطهٔ دانشگاه",
    status: "active",
    createdAt: daysAgoISO(1.5),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1020,
    title: "جزوهٔ دست‌نویس فیزیک ۲",
    descriptionPublic:
      "پوشه‌ای حاوی جزوهٔ دست‌نویس درس فیزیک ۲ و چند برگ فرمول، احتمالاً در کلاس‌های دانشکدهٔ علوم پایه جا مانده است. جزوه دارای جلد سبز رنگ است.",
    itemType: "lost",
    category: "stationery",
    eventDate: daysAgoDate(3),
    locationText: "دانشکدهٔ علوم پایه",
    status: "active",
    createdAt: daysAgoISO(3),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1019,
    title: "شارژر و کابل موبایل",
    descriptionPublic:
      "یک شارژر همراه با کابل، در یکی از پریزهای سالن ورزشی پیدا شد. تا زمان مراجعهٔ صاحب وسیله، نزد مسئول سالن نگهداری می‌شود.",
    itemType: "found",
    category: "mobile",
    eventDate: daysAgoDate(4),
    locationText: "سالن ورزشی",
    status: "under_review",
    createdAt: daysAgoISO(4),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1018,
    title: "عینک طبی قهوه‌ای",
    descriptionPublic:
      "یک عینک طبی با فریم قهوه‌ای در آمفی‌تئاتر مرکزی پیدا شد. صاحب محترم لطفاً شمارهٔ پایین فریم یا ویژگی‌های عدسی را در گفتگوی خصوصی ذکر کند.",
    itemType: "found",
    category: "glasses",
    eventDate: daysAgoDate(5),
    locationText: "آمفی‌تئاتر",
    status: "active",
    createdAt: daysAgoISO(5),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1017,
    title: "دستکش زمستانی خاکستری",
    descriptionPublic:
      "یک دستکش تک (سمت راست) خاکستری رنگ، در مسیر خوابگاه دانشجویی به ساختمان مرکزی گم شده است. اگر هم‌اتاقی پیدا کرد، ممنون می‌شوم اطلاع دهد.",
    itemType: "lost",
    category: "clothing",
    eventDate: daysAgoDate(6),
    locationText: "خوابگاه دانشجویی",
    status: "active",
    createdAt: daysAgoISO(6),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1016,
    title: "ماگ استیل چای",
    descriptionPublic:
      "یک ماگ استیل دو جداره در اتاق مطالعهٔ خوابگاه پیدا شد. ظاهراً نو است؛ برای تحویل، ویژگی‌های ظاهری آن در گفتگوی خصوصی بررسی می‌شود.",
    itemType: "found",
    category: "other",
    eventDate: daysAgoDate(7),
    locationText: "خوابگاه دانشجویی",
    status: "handed_over",
    createdAt: daysAgoISO(7),
    hiddenDetails: "",
    acceptsFollowUpChat: false,
  },
  {
    id: 1015,
    title: "ماشین‌حساب مهندسی",
    descriptionPublic:
      "ماشین‌حساب علمی با درپوش مشکی، روز امتحان میان‌ترم در سالن دانشکدهٔ فنی و مهندسی جا مانده است. داخل آن یک برگهٔ یادداشت کوچک وجود دارد.",
    itemType: "lost",
    category: "electronics",
    eventDate: daysAgoDate(8),
    locationText: "دانشکدهٔ فنی و مهندسی",
    status: "closed",
    createdAt: daysAgoISO(8),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1014,
    title: "کیف لپ‌تاپ مشکی",
    descriptionPublic:
      "یک کیف لپ‌تاپ مشکی حاوی لپ‌تاپ و شارژر، بعدازظهر در ساختمان مرکزی پیدا شد. تحویل فقط پس از احراز مالکیت (ذکر مدل لپ‌تاپ و محتوای جیب‌ها) انجام می‌شود.",
    itemType: "found",
    category: "bags",
    eventDate: daysAgoDate(9),
    locationText: "ساختمان مرکزی",
    status: "active",
    createdAt: daysAgoISO(9),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
  {
    id: 1013,
    title: "کارت دانشجویی",
    descriptionPublic:
      "یک کارت دانشجویی در پارکینگ ورودی دانشگاه پیدا شد. به دلیل حریم خصوصی، تصویر کارت منتشر نمی‌شود. صاحب محترم از طریق درخواست پیگیری و ذکر شمارهٔ دانشجویی آن را دریافت کند.",
    itemType: "found",
    category: "documents",
    eventDate: daysAgoDate(10),
    locationText: "پارکینگ و ورودی",
    status: "active",
    createdAt: daysAgoISO(10),
    hiddenDetails: "",
    acceptsFollowUpChat: true,
  },
];

const SEED_IMAGE_DIR = path.join(process.cwd(), "db", "seed-images");

const SEED_IMAGE_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

/** اتصال تصاویر db/seed-images/<listingId>.<ext> به آگهی‌های همان شناسه. */
async function attachSeedImages(): Promise<void> {
  if (!fs.existsSync(SEED_IMAGE_DIR)) return;
  const files = fs
    .readdirSync(SEED_IMAGE_DIR)
    .filter((f) => SEED_IMAGE_MIME[path.extname(f).toLowerCase()]);

  let attached = 0;
  for (const file of files) {
    const listingId = parseInt(path.basename(file, path.extname(file)), 10);
    if (!Number.isFinite(listingId)) continue;
    const listing = await db.listing.findUnique({
      where: { id: listingId },
      select: { id: true, imagePath: true },
    });
    if (!listing || listing.imagePath) continue;

    const bytes = fs.readFileSync(path.join(SEED_IMAGE_DIR, file));
    const mime = SEED_IMAGE_MIME[path.extname(file).toLowerCase()];
    const id = randomUUID();
    await db.image.create({ data: { id, mime, bytes } });
    await db.listing.update({
      where: { id: listingId },
      data: { imagePath: `db:${id}` },
    });
    attached++;
  }
  if (attached > 0) console.log(`${attached} تصویر نمونه به آگهی‌ها متصل شد.`);
}

async function main() {
  const count = await db.listing.count();
  if (count > 0) {
    console.log(`دیتابیس از قبل ${count} آگهی دارد — seed رد شد.`);
    await attachSeedImages();
    return;
  }
  for (const row of SEED) {
    await db.listing.create({ data: row });
  }
  console.log(`${SEED.length} آگهی نمونه درج شد.`);
  await attachSeedImages();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
