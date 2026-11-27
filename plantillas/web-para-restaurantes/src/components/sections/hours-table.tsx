"use client";

import { useEffect, useState } from "react";
import { weekdayOf, zonedNow, type HoursRow } from "@/lib/hours";
import { cn } from "@/lib/format";

/** Tabla de horarios que resalta el día de hoy (en la zona horaria del restaurante). */
export function HoursTable({ rows, closedLabel, todayLabel, tone = "dark" }: { rows: HoursRow[]; closedLabel: string; todayLabel: string; tone?: "dark" | "light" }) {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(weekdayOf(zonedNow().date)), []);
  return (
    <dl className="text-[15px]">
      {rows.map((row) => {
        const isToday = today != null && row.days.includes(today as HoursRow["days"][number]);
        return (
          <div key={row.label} className={cn("flex items-baseline justify-between gap-6 border-b py-3", tone === "dark" ? "border-paper/10" : "border-ink/10")}>
            <dt className={cn("capitalize", isToday ? "text-accent" : tone === "dark" ? "text-paper/70" : "text-ink/70")}>
              {row.label}
              {isToday && <span className="ml-2 text-[10px] tracking-[0.2em] uppercase">· {todayLabel}</span>}
            </dt>
            <dd className="text-right">
              {row.windows.length ? row.windows.map((w) => <span key={w} className="block">{w}</span>) : <span className={tone === "dark" ? "text-paper/60" : "text-ink/65"}>{closedLabel}</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
