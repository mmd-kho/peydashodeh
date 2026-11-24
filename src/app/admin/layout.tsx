import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ChartColumn,
  ClipboardList,
  Flag,
  KeyRound,
  LayoutDashboard,
  ListChecks,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center sm:px-6">
        <h1 className="text-lg font-bold text-foreground">
          دسترسی مجاز نیست.
        </h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          این بخش فقط برای مدیر سامانه است. با حساب مدیر وارد شوید.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          بازگشت به صفحهٔ اصلی
        </Link>
      </div>
    );
  }

  const links = [
    { href: "/admin", label: "نمای کلی", icon: LayoutDashboard },
    { href: "/admin/stats", label: "آمار و تحلیل", icon: ChartColumn },
    { href: "/admin/listings", label: "آگهی‌ها", icon: ListChecks },
    { href: "/admin/claims", label: "درخواست‌ها", icon: ClipboardList },
    { href: "/admin/reports", label: "گزارش‌ها", icon: Flag },
    { href: "/admin/password", label: "تغییر رمز", icon: KeyRound },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">پنل مدیریت</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          خوش آمدید، {user.name}
        </p>
      </div>

      <nav
        aria-label="ناوبری پنل مدیریت"
        className="mb-6 flex flex-wrap gap-2"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <l.icon className="h-4 w-4" aria-hidden="true" />
            {l.label}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}
