import Link from "next/link";
import { categoryById } from "@/data/categories";
import { getFromPrice, platforms, type Product } from "@/data/products";
import { cn, formatPrice } from "@/lib/format";
import { ProductTags } from "../ui/tag";
import { ProductStage } from "./product-media";

export function PriceLabel({ product, className }: { product: Product; className?: string }) {
  const from = getFromPrice(product.slug);
  if (product.status === "coming-soon") return <span className={cn("text-muted", className)}>Próximamente</span>;
  if (from === 0) return <span className={className}>Gratis</span>;
  return <span className={cn("tabular-nums", className)}>{formatPrice(from)}</span>;
}

export function ProductCard({ product, priority = false, size = "card" }: { product: Product; priority?: boolean; size?: "card" | "large" }) {
  return (
    <article className="group relative">
      <Link href={`/plantillas/${product.slug}`} className="block rounded-[18px] focus-visible:outline-offset-4" aria-label={`${product.name} — plantilla para ${product.industry.toLowerCase()}`}>
        <div className="relative">
          <ProductStage product={product} priority={priority} size={size} />
          <ProductTags tags={product.tags} status={product.status} className="absolute left-4 top-4" />
        </div>
        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-muted">
              N.º {product.number} · {categoryById[product.categories[0]!].name}
            </p>
            <h3 className={cn("mt-2 font-medium tracking-[-0.03em]", size === "large" ? "text-[28px]" : "text-[22px]")}>{product.name}</h3>
            <p className="mt-1 line-clamp-1 text-[14px] text-muted">
              {product.industry} · {platforms[product.platform].name}
            </p>
          </div>
          <p className="shrink-0 pt-6 text-[17px] font-medium">
            <PriceLabel product={product} />
          </p>
        </div>
      </Link>
    </article>
  );
}
