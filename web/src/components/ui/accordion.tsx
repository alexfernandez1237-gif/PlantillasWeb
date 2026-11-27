import { cn } from "@/lib/format";
import { IconPlus } from "./icons";

export function Accordion({ items, className }: { items: { q: string; a: string }[]; className?: string }) {
  return (
    <div className={cn("border-t border-line", className)}>
      {items.map((item) => (
        <details key={item.q} data-accordion className="group border-b border-line">
          <summary className="flex list-none items-center justify-between gap-6 py-6 text-[17px] font-medium tracking-[-0.01em] transition-colors hover:text-graphite md:text-lg">
            {item.q}
            <span className="accordion-icon grid size-8 shrink-0 place-items-center rounded-full border border-line text-ink">
              <IconPlus size={16} />
            </span>
          </summary>
          <div className="accordion-body">
            <div>
              <p className="max-w-2xl pb-7 pr-12 text-[15px] leading-relaxed text-muted">{item.a}</p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
