import Link from "next/link";
import { Logo } from "./logo";
import { SITE } from "@/lib/constants";

const QUICK_LINKS = [
  { href: "/", label: "صفحهٔ اصلی" },
  { href: "/listings", label: "فهرست آگهی‌ها" },
  { href: "/listings?type=lost", label: "وسایل گم‌شده" },
  { href: "/listings?type=found", label: "وسایل پیداشده" },
  { href: "/listings/new", label: "ثبت آگهی" },
];

const INFO_LINKS = [
  { href: "/guide", label: "راهنمای سامانه" },
  { href: "/about#rules", label: "قوانین استفاده" },
  { href: "/about#privacy", label: "حریم خصوصی" },
  { href: "/about#contact", label: "ارتباط با ما" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="text-sm leading-7 text-muted-foreground">
              سامانهٔ {SITE.name} برای ثبت و جست‌وجوی سریع وسایل گم‌شده و
              پیداشده در {SITE.university} طراحی شده است؛ با پیگیری امن و
              بدون افشای اطلاعات خصوصی کاربران.
            </p>
          </div>

          <nav aria-label="دسترسی سریع">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              دسترسی سریع
            </h2>
            <ul className="space-y-2">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="rounded text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="راهنما و قوانین">
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              راهنما و قوانین
            </h2>
            <ul className="space-y-2">
              {INFO_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="rounded text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-foreground">
              دربارهٔ نسخهٔ فعلی
            </h2>
            <p className="text-sm leading-7 text-muted-foreground">
              این نسخه، «فاز ۱» پروژه است و ظاهر و ساختار صفحات را نشان می‌دهد.
              داده‌های نمایشی هستند و در فاز ۲ به پایگاه‌دادهٔ واقعی
              (Supabase) متصل می‌شوند.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-right">
          <p>
            سامانهٔ {SITE.name} — {SITE.university}
          </p>
          <p>ارقام و تاریخ‌ها با تقویم جلالی و اعداد فارسی نمایش داده می‌شوند.</p>
        </div>
      </div>
    </footer>
  );
}
