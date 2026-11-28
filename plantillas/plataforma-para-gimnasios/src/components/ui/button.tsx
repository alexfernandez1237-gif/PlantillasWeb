import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg";

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition-[background-color,color,border-color,transform,opacity] duration-200 active:scale-[.98] disabled:pointer-events-none disabled:opacity-45 select-none",
    size === "sm" && "h-9 px-3.5 text-[13px]",
    size === "md" && "h-11 px-5 text-sm",
    size === "lg" && "h-13 px-7 text-[15px]",
    variant === "primary" && "bg-accent text-accent-fg hover:brightness-110",
    variant === "secondary" && "bg-surface-2 text-fg hover:bg-[color-mix(in_oklab,var(--c-surface-2)_80%,var(--c-text))]",
    variant === "ghost" && "text-fg/80 hover:bg-surface-2 hover:text-fg",
    variant === "outline" && "border border-line text-fg hover:border-fg/40",
    variant === "danger" && "bg-danger/15 text-danger hover:bg-danger/25",
    extra,
  );
}

export function Button({ variant, size, className, ...rest }: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ href, variant, size, className, children, ...rest }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; children: ReactNode }) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
