import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  FileLock2,
  MessageSquareLock,
  PackageCheck,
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

export const metadata: Metadata = {
  title: "راهنمای سامانه",
};

const FAQ = [
  {
    q: "آیا برای مشاهده یا جست‌وجوی آگهی‌ها باید وارد شوم؟",
    a: "نه. مشاهده و جست‌وجوی همهٔ آگهی‌های عمومی بدون ورود آزاد است. فقط برای ثبت آگهی و پیگیری، در نسخهٔ نهایی با شمارهٔ موبایل و کد پیامکی (OTP) وارد می‌شوید.",
  },
  {
    q: "شمارهٔ تلفن من کجا نمایش داده می‌شود؟",
    a: "هیچ‌جا. شمارهٔ تلفن فقط برای احراز هویت استفاده می‌شود و هرگز در آگهی، کارت‌ها یا گفتگوها برای طرف مقابل نمایش داده نمی‌شود.",
  },
  {
    q: "اگر وسیله‌ام را در سامانه پیدا کردم، چطور مطمئن شوم مالک واقعی است؟",
    a: "هنگام ثبت آگهی، چند «ویژگی پنهان» برای وسیله تعریف می‌کنید؛ چیزی که فقط صاحب واقعی می‌داند (مثل محتوای جیب کیف یا حاشیه‌نویسی جزوه). مدعی باید در گفتگوی خصوصی این ویژگی‌ها را درست توضیح دهد.",
  },
  {
    q: "چه اطلاعاتی را نباید در توضیحات عمومی بنویسم؟",
    a: "شمارهٔ تماس، نشانی دقیق، شمارهٔ سریال، اطلاعات هویتی و هر نشانهٔ محرمانهٔ مالکیت. این‌ها را فقط در بخش «ویژگی‌های پنهان» یا گفتگوی خصوصی ذکر کنید.",
  },
  {
    q: "برای دستهٔ «مدارک و کارت‌ها» چرا تصویر نمایش داده نمی‌شود؟",
    a: "تصاویر کارت دانشجویی یا مدارک معمولاً شامل اطلاعات حساس (نام، شمارهٔ دانشجویی، عکس) هستند. به همین دلیل تصویر این دسته عمومی نمی‌شود تا حریم خصوصی حفظ شود.",
  },
  {
    q: "آگهی‌ها چقدر در سامانه می‌مانند؟",
    a: "آگهی‌های فعال ۹۰ روز نگه داشته می‌شوند و پس از آن به‌صورت خودکار بایگانی می‌شوند. اگر وسیله قبل از آن تحویل داده شود، وضعیت آگهی به «تحویل‌شده» تغییر می‌کند.",
  },
  {
    q: "اگر کسی آگهی نامناسب یا غیرواقعی ثبت کند چه می‌شود؟",
    a: "از صفحهٔ هر آگهی می‌توانید آن را گزارش کنید. مدیر سامانه آگهی‌های گزارش‌شده را بررسی و در صورت تخلف، آگهی را رد یا بسته می‌کند.",
  },
];

const SAFETY_TIPS = [
  "در متن عمومی آگهی هیچ اطلاعات خصوصی (شمارهٔ تماس، سریال، هویتی) ننویسید.",
  "تحویل وسیله را فقط پس از پاسخ درست مدعی به ویژگی‌های پنهان انجام دهید.",
  "ترجیحاً تحویل را در محل رسمی دانشگاه مثل حراست انجام دهید.",
  "اگر مدعی هستید وسیلهٔ شماست، عجله نکنید؛ نشانه‌های دقیق را در گفتگو بگویید.",
  "به پرداخت پول برای بازگرداندن وسیله از طریق افراد ناشناس اعتماد نکنید؛ هماهنگی تحویل فقط از مسیر سامانه است.",
];

export default function GuidePage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">
        راهنمای سامانهٔ پیداشده
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-8 text-muted-foreground">
        این راهنما گام‌به‌گام توضیح می‌دهد که چطور وسیلهٔ گم‌شده یا پیداشده را
        ثبت کنید، چطور امن پیگیری کنید و حریم خصوصی شما چگونه حفظ می‌شود.
      </p>

      {/* How it works */}
      <section aria-labelledby="how-title" className="mt-10">
        <h2 id="how-title" className="mb-4 text-lg font-bold text-foreground">
          چطور کار می‌کند؟
        </h2>
        <ol className="space-y-3">
          {[
            {
              icon: Search,
              title: "۱. جست‌وجو کنید",
              text: "در فهرست آگهی‌ها با نام وسیله، دسته یا محل جست‌وجو کنید. شاید وسیلهٔ شما قبلاً توسط یابنده ثبت شده باشد.",
            },
            {
              icon: ClipboardList,
              title: "۲. آگهی ثبت کنید",
              text: "اگر چیزی پیدا نشد، از «ثبت آگهی» استفاده کنید و نوع آگهی (گم‌شده یا پیداشده) را انتخاب و اطلاعات عمومی وسیله را وارد کنید.",
            },
            {
              icon: MessageSquareLock,
              title: "۳. گفتگوی خصوصی را پیگیری کنید",
              text: "برای هر آگهی یک گفتگوی خصوصی درون‌سامانه‌ای وجود دارد. مدعی و ثبت‌کننده بدون دیدن شمارهٔ تماس همدیگر، ویژگی‌های پنهان را بررسی می‌کنند.",
            },
            {
              icon: PackageCheck,
              title: "۴. تحویل را ثبت کنید",
              text: "پس از احراز مالکیت، آگهی به وضعیت «تحویل‌شده» تغییر می‌کند تا دیگران بدانند وسیله به صاحبش رسیده است.",
            },
          ].map((s) => (
            <li
              key={s.title}
              className="flex items-start gap-4 rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-info-soft">
                <s.icon className="h-5 w-5 text-info" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm leading-7 text-muted-foreground">
                  {s.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Ownership verification */}
      <section aria-labelledby="ownership-title" className="mt-10">
        <h2 id="ownership-title" className="mb-4 text-lg font-bold text-foreground">
          احراز مالکیت چگونه انجام می‌شود؟
        </h2>
        <div className="rounded-xl border border-success/25 bg-success-soft p-5">
          <div className="flex items-start gap-3">
            <FileLock2
              className="mt-0.5 h-6 w-6 shrink-0 text-success"
              aria-hidden="true"
            />
            <div className="space-y-2.5 text-sm leading-7 text-foreground/90">
              <p>
                هنگام ثبت آگهی می‌توانید چند «ویژگی پنهان» برای وسیله تعریف
                کنید؛ اطلاعاتی که فقط صاحب واقعی می‌داند و در آگهی عمومی
                نمایش داده نمی‌شود.
              </p>
              <p>
                مدعی مالکیت در گفتگوی خصوصی باید این ویژگی‌ها را درست توضیح
                دهد. اگر پاسخ‌ها درست بود، ثبت‌کننده آگهی را «تحویل‌شده»
                می‌کند. تا قبل از آن، هیچ‌کس از روی اطلاعات عمومی مالکیت
                ندارد.
              </p>
              <p className="text-xs leading-6 text-muted-foreground">
                نمونه: برای جزوه گم‌شده بنویسید «صفحهٔ ۱۲ حاشیه‌نویسی با خودکار
                قرمز دارد» — چنین چیزی را فقط صاحب جزوه می‌داند.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety tips */}
      <section aria-labelledby="safety-title" className="mt-10">
        <h2 id="safety-title" className="mb-4 text-lg font-bold text-foreground">
          نکات امنیتی
        </h2>
        <ul className="space-y-2.5 rounded-xl border border-border bg-card p-5 shadow-sm">
          {SAFETY_TIPS.map((tip) => (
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
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="mt-10">
        <h2 id="faq-title" className="mb-4 text-lg font-bold text-foreground">
          پرسش‌های متداول
        </h2>
        <Accordion
          type="single"
          collapsible
          className="rounded-xl border border-border bg-card px-4 shadow-sm"
        >
          {FAQ.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`faq-${i}`}
              className={i === FAQ.length - 1 ? "border-b-0" : ""}
            >
              <AccordionTrigger className="text-right text-sm font-medium hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-8 text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <div className="mt-10 rounded-xl bg-primary p-6 text-primary-foreground">
        <p className="text-sm font-semibold">وسیله‌ای گم کرده‌اید؟</p>
        <p className="mt-1 text-xs leading-6 text-primary-foreground/80">
          همین حالا آگهی خود را ثبت کنید تا سریع‌تر به صاحبش برسد.
        </p>
        <Button
          asChild
          variant="secondary"
          className="mt-4 min-h-11 gap-2 bg-white text-primary hover:bg-white/90"
        >
          <Link href="/listings/new">
            ثبت آگهی
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
