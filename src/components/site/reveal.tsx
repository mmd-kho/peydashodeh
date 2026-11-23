"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * ورود نرم بخش‌ها هنگام اسکرول (IntersectionObserver).
 * سرور و جاوااسکریپتِ غیرفعال، محتوا را کاملاً مرئی رندر می‌کنند؛
 * فقط بخش‌هایی که پایین‌تر از نمای اولیه‌اند بعد از مونت مخفی و با
 * اسکرول به‌نرمی نمایش داده می‌شوند.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const initiallyVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (initiallyVisible) return;

    el.classList.add("reveal-hidden");

    if (typeof IntersectionObserver === "undefined") {
      el.classList.remove("reveal-hidden");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.remove("reveal-hidden");
          el.classList.add("animate-fade-up");
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
