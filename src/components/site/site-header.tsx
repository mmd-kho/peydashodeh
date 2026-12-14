"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogIn, LogOut, Menu, Package, Plus, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/app/actions/auth";
import { ThemeToggle } from "./theme-toggle";
import { NotificationBell } from "./notification-bell";
import { Logo } from "./logo";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/lib/auth";

type NavItem =
  | { href: string; label: string; exact: true }
  | { href: string; label: string; listingType: "lost" | "found" }
  | { href: string; label: string; match: string };

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "صفحهٔ اصلی", exact: true },
  { href: "/listings?type=lost", label: "وسایل گم‌شده", listingType: "lost" },
  { href: "/listings?type=found", label: "وسایل پیداشده", listingType: "found" },
  { href: "/guide", label: "راهنما", match: "/guide" },
];

export function SiteHeader({ user }: { user: SessionUser | null }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (item: NavItem) => {
    if ("exact" in item) return pathname === "/";
    // لینک‌های گم‌شده/پیداشده فقط وقتی فعال‌اند که دقیقاً روی فهرست آگهی‌ها با همان
    // نوع باشیم؛ صفحهٔ ثبت آگهی یا جزئیات یک آگهی هیچ‌کدام را روشن نمی‌کند.
    if ("listingType" in item) {
      return (
        pathname === "/listings" &&
        searchParams.get("type") === item.listingType
      );
    }
    return pathname.startsWith(item.match);
  };

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full border border-border/70 bg-card/90 px-3 shadow-lg shadow-navy/10 backdrop-blur sm:px-4">
        <Link
          href="/"
          aria-label="پیداشده — صفحهٔ اصلی"
          onClick={() => setMobileOpen(false)}
          className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="ناوبری اصلی" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActive(item)
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user && <NotificationBell />}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden min-h-9 gap-2 px-3 sm:inline-flex"
                  aria-label="منوی حساب کاربری"
                >
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  <span className="max-w-28 truncate">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel className="text-xs text-muted-foreground" dir="ltr">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/my/listings">
                    <Package className="h-4 w-4" aria-hidden="true" />
                    آگهی‌های من
                  </Link>
                </DropdownMenuItem>
                {user.role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      پنل مدیریت
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <form action={logoutAction} className="w-full">
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2 rounded-sm text-destructive outline-none focus:bg-muted"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      خروج از حساب
                    </button>
                  </form>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden min-h-9 gap-1.5 px-3 sm:inline-flex"
            >
              <Link href="/login">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                ورود
              </Link>
            </Button>
          )}

          <Button
            asChild
            size="sm"
            className="hidden min-h-9 gap-1.5 rounded-full px-4 sm:inline-flex"
          >
            <Link href="/listings/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              ثبت آگهی
            </Link>
          </Button>

          {/* Mobile menu button */}
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "بستن منو" : "بازکردن منو"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="mx-auto mt-2 max-w-6xl rounded-2xl border border-border bg-card shadow-xl md:hidden"
        >
          <nav aria-label="ناوبری موبایل" className="px-4 py-3">
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "block rounded-lg px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-muted",
                      isActive(item) && "bg-muted text-primary",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                {user ? (
                  <div className="flex flex-col gap-2">
                    <Button asChild variant="outline" className="w-full gap-1.5">
                      <Link
                        href="/my/listings"
                        onClick={() => setMobileOpen(false)}
                      >
                        <Package className="h-4 w-4" aria-hidden="true" />
                        آگهی‌های من
                      </Link>
                    </Button>
                    {user.role === "admin" && (
                      <Button asChild variant="outline" className="w-full gap-1.5">
                        <Link
                          href="/admin"
                          onClick={() => setMobileOpen(false)}
                        >
                          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                          پنل مدیریت
                        </Link>
                      </Button>
                    )}
                    <form action={logoutAction}>
                      <Button
                        type="submit"
                        variant="outline"
                        className="w-full gap-1.5 text-destructive"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        خروج از حساب
                      </Button>
                    </form>
                  </div>
                ) : (
                  <Button asChild variant="outline" className="w-full gap-1.5">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      ورود به حساب
                    </Link>
                  </Button>
                )}
              </li>
              <li>
                <Button asChild className="w-full gap-1.5">
                  <Link
                    href="/listings/new"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    ثبت آگهی
                  </Link>
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
