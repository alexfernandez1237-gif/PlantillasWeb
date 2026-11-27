import type { ProductStatus, ProductTag as Tag } from "@/data/products";
import { cn } from "@/lib/format";

const styles: Record<Tag | "coming-soon", string> = {
  new: "bg-lime text-ink",
  featured: "bg-ink text-paper",
  free: "bg-vermilion text-ink",
  "coming-soon": "border border-line-strong bg-paper/80 text-ink backdrop-blur",
};
const labels: Record<Tag | "coming-soon", string> = {
  new: "Nueva",
  featured: "Destacada",
  free: "Gratis",
  "coming-soon": "Próximamente",
};

export function ProductTags({ tags, status, className }: { tags: Tag[]; status: ProductStatus; className?: string }) {
  const list: (Tag | "coming-soon")[] = [...(status === "coming-soon" ? (["coming-soon"] as const) : []), ...tags];
  if (list.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {list.map((t) => (
        <span key={t} className={cn("eyebrow rounded-full px-2.5 py-1.5", styles[t])}>
          {labels[t]}
        </span>
      ))}
    </div>
  );
}

export function Eyebrow({ children, className, dot = false }: { children: React.ReactNode; className?: string; dot?: boolean }) {
  return (
    <p className={cn("eyebrow flex items-center gap-2 text-muted", className)}>
      {dot && <span className="size-1.5 rounded-full bg-vermilion" aria-hidden />}
      {children}
    </p>
  );
}
