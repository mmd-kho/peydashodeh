"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Check, CheckCheck, CircleAlert, Loader2, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatJalaliDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const ROLE_LABEL: Record<string, string> = {
  claimant: "درخواست‌کننده",
  owner: "ثبت‌کننده",
  admin: "مدیر سامانه",
};

export interface LiveChatMessage {
  id: number;
  senderRole: string;
  body: string;
  createdAt: string;
}

interface PollResponse {
  messages?: LiveChatMessage[];
  otherLastReadId?: number;
  claimStatus?: string;
  error?: string;
}

const POLL_MS = 4000;
const NEAR_BOTTOM_PX = 120;

/**
 * گفتگوی خصوصی زنده:
 * - پیام‌های جدید هر ۴ ثانیه به‌صورت خودکار گرفته می‌شوند (بدون بارگذاری صفحه).
 * - ارسال با بهینه‌سازی فوری انجام می‌شود و تیک خوانده‌شده دارد.
 */
export function LiveChat({
  endpoint,
  viewerRole,
  initialMessages,
  initialOtherReadId,
  placeholder,
  disabled,
  disabledNote,
}: {
  endpoint: string;
  viewerRole: "claimant" | "owner" | "admin";
  initialMessages: LiveChatMessage[];
  initialOtherReadId: number;
  placeholder?: string;
  disabled?: boolean;
  disabledNote?: string;
}) {
  const [messages, setMessages] = useState<LiveChatMessage[]>(initialMessages);
  const [otherReadId, setOtherReadId] = useState(initialOtherReadId);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastIdRef = useRef<number>(
    initialMessages.length ? initialMessages[initialMessages.length - 1].id : 0,
  );
  const initialMaxId = useMemo(
    () =>
      initialMessages.length ? initialMessages[initialMessages.length - 1].id : 0,
    [initialMessages],
  );
  const boxRef = useRef<HTMLDivElement | null>(null);
  const stickBottomRef = useRef(true);
  const mountedRef = useRef(false);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = boxRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth && mountedRef.current ? "smooth" : "auto",
    });
  }, []);

  // بار اول: رفتن به آخر پیام‌ها بدون انیمیشن
  useEffect(() => {
    mountedRef.current = true;
    scrollToBottom(false);
  }, [scrollToBottom]);

  const appendMessages = useCallback((incoming: LiveChatMessage[]) => {
    if (incoming.length === 0) return;
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id));
      const fresh = incoming.filter((m) => !known.has(m.id));
      if (fresh.length === 0) return prev;
      return [...prev, ...fresh].sort((a, b) => a.id - b.id);
    });
    const max = incoming.reduce((acc, m) => Math.max(acc, m.id), 0);
    if (max > lastIdRef.current) lastIdRef.current = max;
  }, []);

  // Polling زنده
  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const tick = async () => {
      try {
        const res = await fetch(`${endpoint}?after=${lastIdRef.current}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data: PollResponse = await res.json();
        if (cancelled) return;
        if (data.messages?.length) {
          appendMessages(data.messages);
        }
        if (typeof data.otherLastReadId === "number") {
          setOtherReadId((v) => Math.max(v, data.otherLastReadId ?? 0));
        }
      } catch {
        // قطع موقت شبکه — در دور بعد دوباره تلاش می‌شود
      } finally {
        if (!cancelled) {
          timer = window.setTimeout(tick, POLL_MS);
        }
      }
    };

    timer = window.setTimeout(tick, POLL_MS);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [endpoint, appendMessages]);

  // پیام تازه: اگر کاربر نزدیک پایین است، خودکار پایین برو
  useEffect(() => {
    if (!mountedRef.current) return;
    if (stickBottomRef.current) scrollToBottom();
  }, [messages.length, scrollToBottom]);

  const onScroll = () => {
    const el = boxRef.current;
    if (!el) return;
    stickBottomRef.current =
      el.scrollTop + el.clientHeight >= el.scrollHeight - NEAR_BOTTOM_PX;
  };

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;

    setError(null);
    setDraft("");
    setSending(true);

    const temp: LiveChatMessage = {
      id: -Date.now(),
      senderRole: viewerRole,
      body,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, temp]);
    stickBottomRef.current = true;
    scrollToBottom();

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok || !data.message) {
        throw new Error(data.error ?? "ارسال پیام ممکن نشد.");
      }
      const real: LiveChatMessage = data.message;
      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m.id !== temp.id);
        if (withoutTemp.some((m) => m.id === real.id)) return withoutTemp;
        return [...withoutTemp, real].sort((a, b) => a.id - b.id);
      });
      lastIdRef.current = Math.max(lastIdRef.current, real.id);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== temp.id));
      setDraft(body);
      setError((err as Error).message || "ارسال پیام ممکن نشد.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={boxRef}
        onScroll={onScroll}
        className="max-h-80 space-y-3 overflow-y-auto rounded-xl bg-muted/40 p-3 scroll-smooth"
        aria-live="polite"
        aria-label="پیام‌های گفتگو"
      >
        {messages.length === 0 ? (
          <p className="py-6 text-center text-xs leading-6 text-muted-foreground">
            هنوز پیامی رد و بدل نشده است. گفتگو را شروع کنید.
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.senderRole === viewerRole;
            const read = otherReadId >= m.id;
            return (
              <div
                key={m.id}
                className={cn("flex", mine ? "justify-start" : "justify-end")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl border p-3",
                    mine
                      ? "border-primary/25 bg-primary/5"
                      : "border-border bg-card shadow-sm",
                  )}
                >
                  <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {ROLE_LABEL[m.senderRole] ?? "کاربر"}
                    </span>
                    <span>{formatJalaliDateTime(m.createdAt)}</span>
                  </p>
                  <p className="whitespace-pre-line text-sm leading-7 text-foreground">
                    {m.body}
                  </p>
                  {mine && (
                    <p className="mt-1 flex justify-start">
                      {m.id < 0 ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin text-muted-foreground"
                          aria-label="در حال ارسال"
                        />
                      ) : read ? (
                        <CheckCheck
                          className="h-3.5 w-3.5 text-info"
                          aria-label="خوانده شد"
                        />
                      ) : (
                        <Check
                          className="h-3.5 w-3.5 text-muted-foreground"
                          aria-label="ارسال شد"
                        />
                      )}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && (
        <p className="flex items-center gap-1.5 rounded-lg bg-danger-soft px-3 py-2 text-xs text-destructive">
          <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />
          {error}
        </p>
      )}

      {disabled ? (
        <p className="rounded-lg bg-muted p-3 text-xs leading-6 text-muted-foreground">
          {disabledNote ?? "گفتگو در حال حاضر فعال نیست."}
        </p>
      ) : (
        <div className="space-y-2">
          <label htmlFor={`chat-draft-${viewerRole}`} className="sr-only">
            متن پیام
          </label>
          <Textarea
            id={`chat-draft-${viewerRole}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={2}
            maxLength={2000}
            placeholder={placeholder ?? "پیام خود را بنویسید…"}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
          />
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              پیام‌ها هر چند ثانیه به‌صورت خودکار به‌روز می‌شوند.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => void send()}
              disabled={sending || draft.trim().length === 0}
              className="min-h-9 gap-1.5"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <SendHorizontal className="h-4 w-4" aria-hidden="true" />
              )}
              ارسال پیام
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
