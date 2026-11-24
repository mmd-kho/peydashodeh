"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toPersianDigits } from "@/lib/format";

/**
 * نمودارهای داشبورد آمار مدیر — همهٔ داده‌ها به‌صورت سریالizable از سرور
 * می‌آید و اینجا فقط رندر می‌شود. رنگ‌ها با متغیرهای تم (var(--*)) خوانده
 * می‌شوند تا در حالت تیره هم خودکار درست نمایش داده شوند.
 */

const AXIS_STYLE = { fontSize: 11, fill: "var(--muted-foreground)" };

function StatsTooltip({
  active,
  payload,
  label,
  suffix,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number | string; color?: string }[];
  label?: string;
  suffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 font-semibold text-foreground">{label}</p>}
      <ul className="space-y-0.5">
        {payload.map((p, i) => (
          <li key={i} className="flex items-center gap-1.5 text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            <span>{p.name}:</span>
            <span className="font-medium text-foreground">
              {toPersianDigits(p.value ?? 0)}
              {suffix}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** روند ثبت آگهی در بازهٔ اخیر — نمودار سطحی با دو سری گم‌شده/پیداشده. */
export function TrendChart({
  data,
}: {
  data: { label: string; lost: number; found: number }[];
}) {
  return (
    <div dir="ltr" className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="grad-found" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--success)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--success)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="grad-lost" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--warning)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--warning)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="label" tick={AXIS_STYLE} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tick={AXIS_STYLE} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
          <Tooltip content={<StatsTooltip />} cursor={{ stroke: "var(--border)" }} />
          <Area
            name="پیداشده"
            dataKey="found"
            stackId="1"
            stroke="var(--success)"
            strokeWidth={2}
            fill="url(#grad-found)"
          />
          <Area
            name="گم‌شده"
            dataKey="lost"
            stackId="1"
            stroke="var(--warning)"
            strokeWidth={2}
            fill="url(#grad-lost)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** توزیع آگهی‌ها بر اساس دسته‌بندی — نمودار میله‌ای افقی. */
export function CategoryChart({
  data,
}: {
  data: { label: string; count: number }[];
}) {
  return (
    <div dir="ltr" className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 8, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tick={AXIS_STYLE}
            tickLine={false}
            axisLine={false}
            width={104}
            orientation="right"
          />
          <Tooltip
            content={<StatsTooltip />}
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
          />
          <Bar name="آگهی" dataKey="count" fill="var(--info)" radius={[0, 6, 6, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** ترکیب وضعیت آگهی‌ها — نمودار دونات. */
export function StatusDonut({
  data,
}: {
  data: { label: string; value: number; color: string }[];
}) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="flex flex-col items-center gap-4">
      <div dir="ltr" className="relative h-56 w-full max-w-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<StatsTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={2}
              strokeWidth={2}
              stroke="var(--card)"
            >
              {data.map((d) => (
                <Cell key={d.label} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-foreground">
            {toPersianDigits(total)}
          </span>
          <span className="text-xs text-muted-foreground">آگهی</span>
        </div>
      </div>
      <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: d.color }}
            />
            {d.label}
            <span className="font-medium text-foreground">
              ({toPersianDigits(d.value)})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
