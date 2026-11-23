"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

const POLL_MS = 20000;

interface NotificationItem {
  id: number;
  type: string;
  title: string;
  body: string;
  linkUrl: string;
  readAt: string | null;
  createdAt: string;
}

/**
 * زنگ اعلان هدر — برای کاربران واردشده.
 * هر ۲۰ ثانیه تعداد خوانده‌نشده‌ها را می‌گیرد و روی بازکردن، همه را خوانده‌شده علامت می‌زند.
 */
export function NotificationBell() {
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const prevUnreadRef = useRef(0);
  const [justArrived, setJustArrived] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items ?? []);
      const next = Number(data.unreadCount ?? 0);
      setUnread(next);
      setLoadedOnce(true);
      if (next > prevUnreadRef.current) {
        setJustArrived(true);
        window.setTimeout(() => setJustArrived(false), 1200);
      }
      prevUnreadRef.current = next;
    } catch {
      // قطع موقت شبکه — در دور بعد دوباره تلاش می‌شود
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    // اولین واکشی بعد از mounting تا رندر اول بدون رفت‌وبرگشت شبکه باشد
    const first = window.setTimeout(() => {
      if (!cancelled) void load();
    }, 0);
    const timer = window.setInterval(load, POLL_MS);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.clearTimeout(first);
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const openMenu = async (open: boolean) => {
    if (open) {
      setLoading(true);
      await load();
      setLoading(false);
      if (prevUnreadRef.current > 0) {
        try {
          await fetch("/api/notifications", { method: "POST" });
        } catch {
          /* بی‌اهمیت */
        }
        prevUnreadRef.current = 0;
        setUnread(0);
        setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? "" })));
      }
    }
  };

  return (
    <DropdownMenu onOpenChange={(open) => void openMenu(open)}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative size-9 shrink-0 rounded-full"
          aria-label={
            unread > 0
              ? `اعلان‌ها — ${toPersianDigits(unread)} خوانده‌نشده`
              : "اعلان‌ها"
          }
        >
          <Bell
            className={cn(
              "h-4 w-4 transition-transform",
              justArrived && "animate-bell",
            )}
            aria-hidden="true"
          />
          {unread > 0 && (
            <span className="absolute -end-1 -top-1 flex h-4.5 min-w-4.5 animate-pop-in items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-none text-white shadow-sm">
              {unread > 9 ? "+۹" : toPersianDigits(unread)}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        <DropdownMenuLabel className="flex items-center justify-between border-b border-border px-3 py-2.5 text-xs">
          اعلان‌ها
          {loading && (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
          )}
        </DropdownMenuLabel>

        <div className="max-h-80 overflow-y-auto">
          {!loadedOnce ? (
            <p className="p-4 text-center text-xs text-muted-foreground">
              در حال دریافت…
            </p>
          ) : items.length === 0 ? (
            <p className="p-6 text-center text-xs leading-6 text-muted-foreground">
              هنوز اعلانی ندارید. وقتی پیام یا درخواست پیگیری جدیدی داشته باشید،
              این‌جا می‌بینید.
            </p>
          ) : (
            <ul>
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      router.push(n.linkUrl || "/");
                    }}
                    className="block w-full border-b border-border/60 px-3 py-2.5 text-right transition-colors last:border-0 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="flex-1">
                        <span className="block text-xs font-semibold leading-6 text-foreground">
                          {n.title}
                        </span>
                        {n.body && (
                          <span className="mt-0.5 line-clamp-2 block text-[11px] leading-5 text-muted-foreground">
                            {n.body}
                          </span>
                        )}
                      </span>
                      {!n.readAt && (
                        <span
                          aria-label="خوانده‌نشده"
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-info"
                        />
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="flex items-center justify-center gap-1.5 border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
          <CheckCheck className="h-3 w-3" aria-hidden="true" />
          با بازکردن این فهرست، همه اعلان‌ها خوانده‌شده می‌شوند
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
