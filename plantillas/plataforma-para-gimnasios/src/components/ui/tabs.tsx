import Link from "next/link";
import { cn } from "@/lib/cn";

/** Pestañas por URL (?tab=…): funcionan sin JavaScript y se pueden compartir. */
export function UrlTabs({ tabs, current, base }: { tabs: { key: string; label: string }[]; current: string; base: string }) {
  return (
    <nav aria-label="Secciones" className="no-scrollbar -mx-4 mb-6 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="inline-flex gap-1 rounded-full border border-line bg-surface p-1">
        {tabs.map((t) => (
          <li key={t.key}>
            <Link href={`${base}?tab=${t.key}`} scroll={false} aria-current={current === t.key ? "page" : undefined} className={cn("block whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors", current === t.key ? "bg-accent text-accent-fg" : "text-fg/70 hover:text-fg")}>
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
