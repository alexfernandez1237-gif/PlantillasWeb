"use client";

import { useEffect, useState } from "react";
import { formatTime, openStatus, weekdayName, type OpenStatus as Status } from "@/lib/hours";
import { cn } from "@/lib/format";
import { fill } from "@/i18n/ui";
import type { Locale } from "@/lib/types";

interface Strings {
  openNow: string;
  closedNow: string;
  closesAt: string;
  opensAt: string;
  today: string;
  tomorrow: string;
}

/** "Abierto ahora · cierra 00:30" calculado en vivo con la zona horaria del restaurante. */
export function OpenStatus({ locale, strings, className }: { locale: Locale; strings: Strings; className?: string }) {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const update = () => setStatus(openStatus());
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, []);

  let text = "";
  if (status?.open) {
    text = `${strings.openNow} · ${fill(strings.closesAt, { time: formatTime(status.closesAt, locale) })}`;
  } else if (status && !status.open && status.next) {
    const { dayOffset, date, minutes } = status.next;
    const day = dayOffset === 0 ? strings.today : dayOffset === 1 ? strings.tomorrow : weekdayName(date, locale, "long");
    text = `${strings.closedNow} · ${fill(strings.opensAt, { day, time: formatTime(minutes, locale) })}`;
  } else if (status) {
    text = strings.closedNow;
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} aria-live="polite">
      <span className="relative flex size-2">
        {status?.open && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60" />}
        <span className={cn("relative size-2 rounded-full", status?.open ? "bg-emerald-400" : status ? "bg-paper/40" : "bg-transparent")} />
      </span>
      <span className={cn("transition-opacity duration-700", status ? "opacity-100" : "opacity-0")}>{text || " "}</span>
    </span>
  );
}
