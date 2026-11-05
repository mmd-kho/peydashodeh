import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "درباره، قوانین و حریم خصوصی",
};

const RULES = [
  "آگهی فقط برای وسایل واقعی ثبت می‌شود؛ ثبت آگهی جعلی، تکراری یا مزاحم مجاز نیست.",
  "در توضیحات عمومی، شمارهٔ تماس، نشانی دقیق، شمارهٔ سریال یا اطلاعات هویتی ننویسید.",
  "تحویل وسیله فقط پس از احراز مالکیت (پاسخ درست مدعی به ویژگی‌های پنهان) انجام می‌شود.",
  "مالک وسیله بودن را نمی‌توان فقط با اطلاعات عمومی آگهی اثبات کرد.",
  "تصاویر نامناسب یا حاوی اطلاعات حساس دیگران مجاز نیست.",
  "مدیر سامانه می‌تواند آگهی‌های مغایر با قوانین را رد یا بسته کند.",
  "آگهی‌های فعال پس از ۹۰ روز به‌صورت خودکار بایگانی می‌شوند.",
];

const PRIVACY_TABLE: { info: string; visibility: string }[] = [
  {
    info: "عنوان، دسته، توضیح عمومی، مکان تقریبی، تاریخ و وضعیت آگهی",
    visibility: "عمومی — برای همه قابل مشاهده",
  },
  {
    info: "تصویر وسیله",
    visibility: "عمومی، به‌جز دستهٔ «مدارک و کارت‌ها» که به‌دلیل حریم خصوصی نمایش داده نمی‌شود",
  },
  {
    info: "شمارهٔ تلفن کاربران",
    visibility: "خصوصی — هرگز نمایش داده نمی‌شود؛ فقط برای ورود و اعلان‌ها",
  },
  {
    info: "ویژگی‌های پنهان وسیله",
    visibility: "خصوصی — فقط در گفتگوی احراز مالکیت استفاده می‌شود",
  },
  {
    info: "گفتگوهای پیگیری",
    visibility: "فقط برای دو طرف همان آگهی و مدیر سامانه",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-12 px-4 py-10 sm:px-6">
      {/* About */}
      <section aria-labelledby="about-title">
        <h1 id="about-title" className="text-2xl font-bold text-foreground">
          دربارهٔ سامانهٔ پیداشده
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-8 text-muted-foreground">
          «پیداشده» سامانهٔ ثبت و جست‌وجوی وسایل گم‌شده و پیداشدهٔ{" "}
          {SITE.university} است. هدف این سامانه، جایگزین‌کردن جست‌وجوی
          پراکنده و زمان‌بر در کلاس‌ها، اداره‌ها و گروه‌های پیام‌رسان با یک
          مرجع مرکزی، سریع و امن است؛ به‌طوری که اطلاعات خصوصی کاربران در
          هیچ مرحله‌ای افشا نشود.
        </p>
      </section>

      {/* Rules */}
      <section id="rules" aria-labelledby="rules-title" className="scroll-mt-24">
        <h2 id="rules-title" className="mb-4 text-lg font-bold text-foreground">
          قوانین استفاده
        </h2>
        <ol className="list-inside list-decimal space-y-2.5 rounded-xl border border-border bg-card p-5 text-sm leading-7 text-muted-foreground shadow-sm marker:font-semibold marker:text-primary">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </section>

      {/* Privacy */}
      <section id="privacy" aria-labelledby="privacy-title" className="scroll-mt-24">
        <h2 id="privacy-title" className="mb-4 text-lg font-bold text-foreground">
          حریم خصوصی — چه چیزی عمومی است؟
        </h2>
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-border bg-muted">
                <th scope="col" className="px-4 py-3 font-semibold text-foreground">
                  اطلاعات
                </th>
                <th scope="col" className="px-4 py-3 font-semibold text-foreground">
                  سطح دسترسی
                </th>
              </tr>
            </thead>
            <tbody>
              {PRIVACY_TABLE.map((row, i) => (
                <tr
                  key={row.info}
                  className={i % 2 === 0 ? "bg-card" : "bg-muted/40"}
                >
                  <td className="border-b border-border/60 px-4 py-3 leading-7 text-foreground/90">
                    {row.info}
                  </td>
                  <td className="border-b border-border/60 px-4 py-3 leading-7 text-muted-foreground">
                    {row.visibility}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-success"
            aria-hidden="true"
          />
          اصل کلی: هر اطلاعاتی که برای یافتن وسیله ضروری نیست، جمع‌آوری یا
          نمایش داده نمی‌شود.
        </p>
      </section>

      {/* Contact */}
      <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24">
        <h2 id="contact-title" className="mb-4 text-lg font-bold text-foreground">
          ارتباط با ما
        </h2>
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <ul className="space-y-2.5 text-sm leading-7 text-muted-foreground">
            <li>
              <strong className="font-semibold text-foreground">
                موارد فوری:
              </strong>{" "}
              به دفتر حراست {SITE.university} مراجعه کنید.
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                گزارش آگهی نامناسب:
              </strong>{" "}
              از دکمهٔ «گزارش آگهی» در صفحهٔ همان آگهی (در فازهای بعدی فعال
              می‌شود).
            </li>
            <li>
              <strong className="font-semibold text-foreground">
                پیشنهاد و اشکال سامانه:
              </strong>{" "}
              از طریق استاد درس یا راه‌های ارتباطی اعلام‌شدهٔ درس پروژه.
            </li>
          </ul>
        </div>
        <Button asChild className="mt-5 min-h-11">
          <Link href="/listings">مشاهدهٔ فهرست آگهی‌ها</Link>
        </Button>
      </section>
    </div>
  );
}
