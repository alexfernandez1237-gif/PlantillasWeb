import type { Product } from "@/data/products";
import { cn } from "@/lib/format";
import { getPreviews } from "@/lib/previews";
import { BrowserFrame, PhoneFrame } from "./frames";

/** Shown when screenshots have not been generated yet. */
export function PosterFallback({ product, compact = false }: { product: Product; compact?: boolean }) {
  const [a, b] = product.swatch;
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-[6%]" style={{ background: a, color: b }}>
      <span className="eyebrow opacity-70">N.º {product.number}</span>
      <span className={cn("serif-accent leading-[0.9]", compact ? "text-[clamp(1.5rem,5vw,2.5rem)]" : "text-[clamp(2.5rem,7vw,5.5rem)]")}>{product.name}</span>
    </div>
  );
}

/**
 * Card composition: desktop screenshot in a browser frame, mobile screenshot in a phone frame,
 * staged on a soft "plinth" backdrop tinted with the product swatch.
 */
export function ProductStage({
  product,
  priority = false,
  size = "card",
}: {
  product: Product;
  priority?: boolean;
  size?: "card" | "large";
}) {
  const previews = getPreviews(product.slug);
  const large = size === "large";
  return (
    <div className="grain relative aspect-[5/4] overflow-hidden rounded-[18px] bg-mist">
      <div
        className="absolute inset-0 opacity-70 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: `radial-gradient(120% 90% at 85% 100%, ${product.swatch[0]} 0%, transparent 60%)` }}
        aria-hidden
      />
      {/* plinth */}
      <div className="absolute inset-x-[8%] bottom-[5%] h-[10%] rounded-[50%] bg-ink/[0.12] blur-2xl" aria-hidden />
      <div className="absolute left-[7%] top-[11%] w-[80%] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1.5">
        <BrowserFrame image={previews.desktop} alt={`${product.name} template — desktop preview`} sizes={large ? "(min-width: 1024px) 50vw, 90vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw"} priority={priority}>
          <PosterFallback product={product} />
        </BrowserFrame>
      </div>
      <div className="absolute bottom-[7%] right-[6%] w-[19%] transition-transform delay-75 duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-3">
        <PhoneFrame image={previews.mobile} alt={`${product.name} template — mobile preview`} sizes="(min-width: 1024px) 8vw, 20vw">
          <PosterFallback product={product} compact />
        </PhoneFrame>
      </div>
    </div>
  );
}
