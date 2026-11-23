import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BellRing,
  ClipboardList,
  GraduationCap,
  Handshake,
  Inbox,
  PackageSearch,
  Search,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CategoryIcon,
  getCategoryVisual,
} from "@/components/listings/listing-visual";
import { RecentListings } from "@/components/listings/recent-listings";
import { Reveal } from "@/components/site/reveal";
import { CATEGORIES, SITE, PUBLIC_LISTING_STATUSES } from "@/lib/constants";
import { db } from "@/lib/db";
import { toPersianDigits } from "@/lib/format";
import { toPublicListing } from "@/lib/listing-mapper";
import { maybeExpireOldListings } from "@/lib/expiry";
import type { Listing } from "@/lib/types";
import { cn } from "@/lib/utils";

const FAQ_TEASERS = [
  {
    q: "آیا استفاده از سامانه نیاز به ثبت‌نام دارد؟",
    a: "مشاهده و جست‌وجوی آگهی‌ها بدون ورود آزاد است. برای ثبت آگهی و پیگیری، با ایمیل و رمز عبور وارد می‌شوید.",
  },
  {
    q: "اطلاعات تماس من نمایش داده می‌شود؟",
    a: "خیر. شمارهٔ تلفن هرگز در آگهی عمومی نمایش داده نمی‌شود و همهٔ ارتباط‌ها از مسیر گفتگوی خصوصی داخل سامانه انجام می‌شود.",
  },
  {
    q: "مالکیت وسیله چگونه احراز می‌شود؟",
    a: "ثبت‌کننده هنگام ثبت آگهی، چند ویژگی پنهان برای وسیله تعریف می‌کند. مدعی مالکیت باید در گفتگوی خصوصی آن ویژگی‌ها را درست توضیح دهد تا وسیله تحویل شود.",
  },
];

const STEPS = [
  {
    icon: Search,
    title: "جست‌وجو کنید",
    text: "اول در فهرست آگهی‌ها با نام وسیله، دسته یا محل جست‌وجو کنید؛ شاید وسیله‌تان قبلاً ثبت شده باشد.",
  },
  {
    icon: ClipboardList,
    title: "آگهی ثبت کنید",
    text: "اگر پیدا نشد، آگهی گم‌شده یا پیداشده با توضیح عمومی و مکان تقریبی ثبت کنید.",
  },
  {
    icon: ShieldCheck,
    title: "امن پیگیری کنید",
    text: "در گفتگوی خصوصی همان آگهی، ویژگی‌های پنهان را بررسی و در صورت احراز مالکیت، وسیله را تحویل بگیرید.",
  },
];

/** نوار مزایا — سبک نوار پایینی طرح مرجع. */
const STRIP_ITEMS = [
  { icon: ShieldCheck, title: "حریم خصوصی", text: "اطلاعات تماس هرگز عمومی نمی‌شود" },
  { icon: BadgeCheck, title: "احراز مالکیت", text: "ویژگی پنهان پیش از تحویل بررسی می‌شود" },
  { icon: Handshake, title: "تحویل امن", text: "فقط با تأیید پیداکننده انجام می‌شود" },
  { icon: BellRing, title: "پیگیری آسان", text: "گفتگوی خصوصی درون‌سایتی تا لحظه تحویل" },
];

/** کاشی‌های عکس شناور تزئینی هیرو — فقط دسکتاپ. */
const HERO_FLOATERS: {
  src: string;
  className: string;
  delay: string;
}[] = [
  {
    src: "/categories/mobile.jpg",
    className: "top-24 left-[3%] h-28 w-28",
    delay: "anim-delay-1",
  },
  {
    src: "/categories/glasses.jpg",
    className: "bottom-24 left-[4%] h-24 w-24",
    delay: "anim-delay-4",
  },
  {
    src: "/categories/bags.jpg",
    className: "top-12 left-[16%] h-36 w-36 rounded-3xl",
    delay: "anim-delay-2",
  },
  {
    src: "/categories/stationery.jpg",
    className: "top-[15.5rem] left-[17%] h-16 w-16",
    delay: "anim-delay-5",
  },
  {
    src: "/categories/electronics.jpg",
    className: "bottom-14 left-[19%] h-28 w-28",
    delay: "anim-delay-3",
  },
  {
    src: "/categories/keys.jpg",
    className: "top-8 left-[29%] h-24 w-24",
    delay: "anim-delay-1",
  },
  {
    src: "/categories/clothing.jpg",
    className: "top-64 left-[28%] h-20 w-20",
    delay: "anim-delay-4",
  },
];

export const dynamic = "force-dynamic";

async function getHomeData(): Promise<{
  recent: Listing[];
  activeCount: number;
  handedCount: number;
}> {
  try {
    await maybeExpireOldListings();
    const [rows, activeCount, handedCount] = await Promise.all([
      db.listing.findMany({
        where: { status: { in: PUBLIC_LISTING_STATUSES } },
        orderBy: { createdAt: "desc" },
        take: 18,
      }),
      db.listing.count({ where: { status: "active" } }),
      db.listing.count({ where: { status: "handed_over" } }),
    ]);
    return { recent: rows.map(toPublicListing), activeCount, handedCount };
  } catch (err) {
    console.error("Failed to load home data:", err);
    return { recent: [], activeCount: 0, handedCount: 0 };
  }
}

function SectionHeading({
  titleId,
  icon: Icon,
  title,
  description,
  action,
}: {
  titleId: string;
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-info-soft text-info shadow-sm">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id={titleId} className="text-xl font-bold text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  );
}

export default async function HomePage() {
  const { recent: recentListings, activeCount, handedCount } = await getHomeData();

  return (
    <div className="flex flex-col">
      {/* ---------- Hero ---------- */}
      <section className="hero-grad relative overflow-hidden">
        <div aria-hidden="true" className="hero-dots absolute inset-0" />

        {/* کاشی‌های عکس شناور — فقط دسکتاپ */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
          {/* هاله‌های نور ملایم پشت خوشه */}
          <span className="absolute left-[6%] top-[14%] h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
          <span className="absolute bottom-[10%] left-[20%] h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />
          {HERO_FLOATERS.map((f, i) => (
            <span
              key={i}
              className={cn(
                "animate-float absolute overflow-hidden rounded-2xl shadow-lg shadow-navy/10 ring-1 ring-border",
                f.className,
                f.delay,
              )}
            >
              <Image
                src={f.src}
                alt=""
                width={288}
                height={288}
                unoptimized
                className="h-full w-full object-cover"
              />
            </span>
          ))}
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="animate-fade-up mb-4 inline-flex items-center gap-2 rounded-full border border-info/30 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              <GraduationCap className="h-4 w-4 text-info" aria-hidden="true" />
              {SITE.university}
            </p>

            <h1 className="animate-fade-up anim-delay-1 text-3xl font-extrabold leading-[1.4] text-foreground sm:text-4xl">
              چیزی گم کرده‌اید؟
              <br />
              شاید کسی{" "}
              <span className="text-blue-600 dark:text-blue-400">
                پیدا کرده باشد!
              </span>
            </h1>

            <p className="animate-fade-up anim-delay-2 mt-4 max-w-xl text-sm leading-8 text-muted-foreground sm:text-base">
              «پیداشده» مرجع مرکزی ثبت و جست‌وجوی وسایل گم‌شده و پیداشده در
              دانشگاه است. به‌جای گشتن ساعت‌ها در کلاس‌ها و گروه‌های پیام‌رسان،
              یک‌جا ثبت کنید، یک‌جا جست‌وجو کنید — بدون افشای اطلاعات خصوصی.
            </p>

            <div className="animate-fade-up anim-delay-3 mt-7 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="min-h-12 flex-1 gap-2 rounded-full bg-blue-600 px-7 text-white shadow-lg shadow-blue-600/30 transition-all hover:-translate-y-0.5 hover:bg-blue-700 sm:flex-none"
              >
                <Link href="/listings">
                  <Search className="h-5 w-5" aria-hidden="true" />
                  جست‌وجو در آگهی‌ها
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="min-h-12 flex-1 gap-2 rounded-full border-border bg-card px-7 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent sm:flex-none"
              >
                <Link href="/listings/new">
                  <PackageSearch className="h-5 w-5" aria-hidden="true" />
                  ثبت آگهی جدید
                </Link>
              </Button>
            </div>

            {/* نوار جست‌وجو — فرم GET ساده؛ حتی پیش از بارگذاری جاوااسکریپت کار می‌کند */}
            <form
              action="/listings"
              method="get"
              role="search"
              className="animate-fade-up anim-delay-4 mt-8 max-w-xl"
            >
              <label htmlFor="home-search" className="sr-only">
                جست‌وجو در آگهی‌ها
              </label>
              <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1.5 shadow-xl shadow-navy/10 transition-shadow duration-300 focus-within:shadow-2xl focus-within:shadow-blue-600/10">
                <span className="flex items-center ps-3 text-muted-foreground">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <input
                  id="home-search"
                  name="q"
                  type="search"
                  placeholder="نام وسیله، دسته‌بندی یا محل را جست‌وجو کنید"
                  className="min-h-11 w-full bg-transparent px-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <Button type="submit" className="m-0.5 shrink-0 rounded-full px-5">
                  جست‌وجو
                </Button>
              </div>
            </form>

            {/* آمار زنده */}
            <div className="animate-fade-up anim-delay-5 mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" aria-hidden="true" />
                <span className="text-lg font-bold text-foreground">
                  {toPersianDigits(activeCount)}
                </span>
                آگهی فعال
              </span>
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-info" aria-hidden="true" />
                <span className="text-lg font-bold text-foreground">
                  {toPersianDigits(handedCount)}
                </span>
                وسیله تحویل‌شده
              </span>
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 text-warning" aria-hidden="true" />
                <span className="text-lg font-bold text-foreground">
                  {toPersianDigits(CATEGORIES.length)}
                </span>
                دسته‌بندی
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- دسته‌بندی‌ها ---------- */}
      <Reveal>
        <section
          aria-labelledby="categories-title"
          className="mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6"
        >
          <SectionHeading
            titleId="categories-title"
            icon={ClipboardList}
            title="دسته‌بندی وسایل"
            description="آگهی‌ها را بر اساس نوع وسیله ببینید."
            action={
              <Link
                href="/listings"
                className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-info transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                مشاهدهٔ همه
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {CATEGORIES.map((c) => {
              const v = getCategoryVisual(c.value);
              return (
                <li key={c.value}>
                  <Link
                    href={`/listings?category=${c.value}`}
                    className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-transparent bg-card p-2.5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-border hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="relative aspect-square w-full overflow-hidden rounded-xl ring-1 ring-black/5 dark:ring-white/10">
                      <Image
                        src={`/categories/${c.value}.jpg`}
                        alt=""
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 30vw, (max-width: 1024px) 18vw, 120px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 shadow-sm backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 dark:bg-black/60">
                        <CategoryIcon
                          category={c.value}
                          className={cn("h-4 w-4", v.iconColor)}
                        />
                      </span>
                    </span>
                    <span className="pb-1 text-xs font-semibold leading-5 text-foreground">
                      {c.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </Reveal>

      {/* ---------- آگهی‌های تازه ---------- */}
      <Reveal>
        <section
          aria-labelledby="recent-title"
          className="mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6"
        >
          <SectionHeading
            titleId="recent-title"
            icon={Inbox}
            title="آگهی‌های تازه"
            description="آخرین وسایل ثبت‌شده در سامانه"
            action={
              <Link
                href="/listings"
                className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-info transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                مشاهدهٔ همهٔ آگهی‌ها
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <Suspense fallback={null}>
            <RecentListings listings={recentListings} />
          </Suspense>
        </section>
      </Reveal>

      {/* ---------- چطور کار می‌کند ---------- */}
      <Reveal>
        <section
          aria-labelledby="steps-title"
          className="mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6"
        >
          <SectionHeading
            titleId="steps-title"
            icon={BadgeCheck}
            title="چطور کار می‌کند؟"
            description="سه مرحلهٔ ساده تا رسیدن وسیله به صاحب واقعی‌اش"
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="relative rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span
                  aria-hidden="true"
                  className="absolute end-4 top-4 text-5xl font-extrabold text-muted/70"
                >
                  {new Intl.NumberFormat("fa-IR").format(i + 1)}
                </span>
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-info-soft">
                  <step.icon className="h-5.5 w-5.5 text-info" aria-hidden="true" />
                </span>
                <h3 className="mb-1.5 text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      {/* ---------- نوار مزایا ---------- */}
      <Reveal>
        <section
          aria-labelledby="strip-title"
          className="mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6"
        >
          <h2 id="strip-title" className="sr-only">
            مزایای سامانه پیداشده
          </h2>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-navy via-[#1d3f66] to-[#2563eb] p-6 text-white shadow-xl shadow-navy/20 sm:p-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STRIP_ITEMS.map((s) => (
                <div key={s.title} className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
                    <s.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold">{s.title}</p>
                    <p className="mt-1 text-xs leading-6 text-white/75">
                      {s.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* ---------- نکات امنیتی + پرسش‌های متداول ---------- */}
      <Reveal>
        <section
          aria-labelledby="safety-title"
          className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6"
        >
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <h2 id="safety-title" className="mb-4 text-xl font-bold text-foreground">
                نکات امنیتی
              </h2>
              <ul className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
                {[
                  "شمارهٔ تماس، شمارهٔ سریال یا اطلاعات هویتی را در متن عمومی آگهی ننویسید.",
                  "تحویل وسیله فقط پس از احراز مالکیت در گفتگوی خصوصی انجام شود.",
                  "ویژگی‌های پنهان وسیله (مثل حاشیه‌نویسی داخل جزوه) را فقط در همان گفتگو بگویید.",
                  "برای وسایل ارزشمند، تحویل را در حراست دانشگاه انجام دهید.",
                ].map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm leading-7 text-muted-foreground"
                  >
                    <ShieldCheck
                      className="mt-1 h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    {tip}
                  </li>
                ))}
              </ul>
              <Button asChild variant="ghost" className="mt-3 gap-1.5">
                <Link href="/guide">
                  راهنمای کامل امنیت و حریم خصوصی
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div className="lg:col-span-3">
              <h2 className="mb-4 text-xl font-bold text-foreground">
                پرسش‌های متداول
              </h2>
              <Accordion
                type="single"
                collapsible
                className="rounded-2xl border border-border bg-card px-4 shadow-sm"
              >
                {FAQ_TEASERS.map((f, i) => (
                  <AccordionItem
                    key={f.q}
                    value={`faq-${i}`}
                    className={i === FAQ_TEASERS.length - 1 ? "border-b-0" : ""}
                  >
                    <AccordionTrigger className="text-right text-sm font-medium hover:no-underline">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-7 text-muted-foreground">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <Button asChild variant="ghost" className="mt-3 gap-1.5">
                <Link href="/guide">
                  همهٔ پرسش‌های متداول
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
