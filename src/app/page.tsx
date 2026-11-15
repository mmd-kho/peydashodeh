import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  ClipboardList,
  PackageSearch,
  Search,
  ShieldCheck,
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
} from "@/components/listings/listing-visual";
import { RecentListings } from "@/components/listings/recent-listings";
import { CATEGORIES, SITE } from "@/lib/constants";
import { db } from "@/lib/db";
import { toPublicListing } from "@/lib/listing-mapper";
import type { Listing } from "@/lib/types";

const FAQ_TEASERS = [
  {
    q: "آیا استفاده از سامانه نیاز به ثبت‌نام دارد؟",
    a: "مشاهده و جست‌وجوی آگهی‌ها بدون ورود آزاد است. برای ثبت آگهی و پیگیری، در نسخهٔ نهایی با شمارهٔ موبایل و کد پیامکی وارد می‌شوید.",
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

export const dynamic = "force-dynamic";

async function getRecentListings(): Promise<Listing[]> {
  try {
    const rows = await db.listing.findMany({
      orderBy: { createdAt: "desc" },
      take: 18,
    });
    return rows.map(toPublicListing);
  } catch (err) {
    console.error("Failed to load recent listings:", err);
    return [];
  }
}

export default async function HomePage() {
  const recentListings = await getRecentListings();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
              {SITE.university}
            </p>
            <h1 className="text-2xl font-bold leading-snug sm:text-3xl md:text-4xl">
              وسیله‌ای گم کرده‌اید یا چیزی پیدا کرده‌اید؟
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-8 text-primary-foreground/85 sm:text-base">
              «پیداشده» مرجع مرکزی ثبت و جست‌وجوی وسایل گم‌شده و پیداشده در
              دانشگاه است. به‌جای گشتن ساعت‌ها در کلاس‌ها و گروه‌های
              پیام‌رسان، یک‌جا ثبت کنید، یک‌جا جست‌وجو کنید — بدون افشای
              اطلاعات خصوصی.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="min-h-12 flex-1 gap-2 bg-white text-primary hover:bg-white/90 sm:flex-none sm:px-6"
              >
                <Link href="/listings/new?type=lost">
                  <PackageSearch className="h-5 w-5" aria-hidden="true" />
                  ثبت وسیلهٔ گم‌شده
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="min-h-12 flex-1 gap-2 border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white sm:flex-none sm:px-6"
              >
                <Link href="/listings/new?type=found">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  ثبت وسیلهٔ پیداشده
                </Link>
              </Button>
            </div>

            {/* Search bar — plain GET form, works even before JS loads */}
            <form
              action="/listings"
              method="get"
              role="search"
              className="mt-8"
            >
              <label htmlFor="home-search" className="sr-only">
                جست‌وجو در آگهی‌ها
              </label>
              <div className="flex overflow-hidden rounded-xl border border-white/25 bg-card shadow-lg">
                <span className="flex items-center ps-4 text-muted-foreground">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <input
                  id="home-search"
                  name="q"
                  type="search"
                  placeholder="نام وسیله، دسته‌بندی یا محل را جست‌وجو کنید"
                  className="min-h-12 w-full bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <Button type="submit" className="m-1.5 shrink-0 px-5">
                  جست‌وجو
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="categories-title" className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <h2 id="categories-title" className="text-xl font-bold text-foreground">
              دسته‌بندی‌های پرکاربرد
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              آگهی‌ها را بر اساس نوع وسیله ببینید.
            </p>
          </div>
        </div>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {CATEGORIES.map((c) => (
            <li key={c.value}>
              <Link
                href={`/listings?category=${c.value}`}
                className="group flex h-full flex-col items-center gap-2 rounded-xl border border-border bg-card p-3 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-info/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted transition-colors group-hover:bg-info-soft">
                  <CategoryIcon
                    category={c.value}
                    className="h-5.5 w-5.5 text-primary"
                  />
                </span>
                <span className="text-xs font-medium leading-5 text-foreground">
                  {c.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Recent listings */}
      <section aria-labelledby="recent-title" className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6">
        <h2 id="recent-title" className="mb-5 text-xl font-bold text-foreground">
          آگهی‌های تازه
        </h2>
        <Suspense fallback={null}>
          <RecentListings listings={recentListings} />
        </Suspense>
      </section>

      {/* Three-step guide */}
      <section aria-labelledby="steps-title" className="mx-auto w-full max-w-6xl px-4 pt-12 sm:px-6">
        <h2 id="steps-title" className="mb-5 text-xl font-bold text-foreground">
          چطور کار می‌کند؟ سه مرحلهٔ ساده
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="relative rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <span
                aria-hidden="true"
                className="absolute end-4 top-4 text-4xl font-bold text-muted/80"
              >
                {new Intl.NumberFormat("fa-IR").format(i + 1)}
              </span>
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-info-soft">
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

      {/* Safety + FAQ */}
      <section aria-labelledby="safety-title" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 id="safety-title" className="mb-4 text-xl font-bold text-foreground">
              نکات امنیتی
            </h2>
            <ul className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-sm">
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
            <Accordion type="single" collapsible className="rounded-xl border border-border bg-card px-4 shadow-sm">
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
    </div>
  );
}
