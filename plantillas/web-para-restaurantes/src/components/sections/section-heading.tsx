import { cn } from "@/lib/format";

/** Encabezado editorial de sección: número, etiqueta y título. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  id,
  className,
  tone = "dark",
}: {
  index: string;
  eyebrow: string;
  title: string;
  id?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
  return (
    <div className={className}>
      <p data-reveal className={cn("eyebrow flex items-center gap-4", tone === "light" ? "text-accent-ink" : "text-accent")}>
        <span className="numeral text-[13px] tracking-normal normal-case">{index}</span>
        <span className={cn("h-px w-10", tone === "light" ? "bg-accent-ink/50" : "bg-accent/60")} aria-hidden />
        {eyebrow}
      </p>
      <h2 id={id} data-reveal style={{ ["--d" as string]: "120ms" }} className="display mt-6 text-[clamp(2.5rem,5.4vw,5rem)]">
        {title}
      </h2>
    </div>
  );
}
