import Link from "next/link";
import type { TenantSettings } from "@/lib/tenant-types";
import { cn } from "@/lib/cn";

/** Logo del gimnasio: imagen subida o logotipo tipográfico (texto + sufijo). */
export function Logo({ brand, href = "/", className, size = "md" }: { brand: TenantSettings["brand"]; href?: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const h = size === "sm" ? "text-[17px]" : size === "lg" ? "text-3xl" : "text-xl";
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label={`${brand.name} — inicio`}>
      {brand.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoUrl} alt={brand.name} className="h-8 w-auto" />
      ) : (
        <>
          <LogoMark className={size === "lg" ? "size-9" : size === "sm" ? "size-6" : "size-7"} />
          <span className={cn("display leading-none tracking-tight", h)}>
            {brand.logoText}
            {brand.logoSuffix && <span className="ml-1.5 font-sans text-[0.55em] font-semibold tracking-[0.28em] text-muted align-middle">{brand.logoSuffix}</span>}
          </span>
        </>
      )}
    </Link>
  );
}

/** Isotipo: un pico/flecha ascendente dentro de un cuadrado redondeado (dibujo propio). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--c-accent)" />
      <path d="M7 23.5 14.2 9.5h3.6L25 23.5h-4.1l-1.6-3.3h-6.6l-1.6 3.3Zm7.2-6.6h3.6L16 13.1Z" fill="var(--c-accent-fg)" />
    </svg>
  );
}
