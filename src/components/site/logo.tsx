import { SITE } from "@/lib/constants";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-sm"
      >
        <svg viewBox="0 0 48 48" className="h-7 w-7">
          <circle
            cx="21.5"
            cy="21.5"
            r="9.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <path
            d="M29 29 L36.5 36.5"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M17.2 21.6 L20.4 24.8 L26.2 18.4"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-bold text-primary">{SITE.name}</span>
        {!compact && (
          <span className="text-[11px] font-medium text-muted-foreground">
            {SITE.university}
          </span>
        )}
      </span>
    </span>
  );
}
