import Link from "next/link";
import { site } from "@/data/site";
import { cn } from "@/lib/format";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn("size-6", className)} aria-hidden>
      <rect x="8" y="2" width="12" height="12" rx="2" fill="var(--color-vermilion)" />
      <rect x="2" y="17" width="24" height="9" rx="2" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 text-ink", className)} aria-label={`${site.name} — inicio`}>
      <LogoMark />
      <span className="text-[19px] font-semibold tracking-[-0.04em]">{site.name}</span>
    </Link>
  );
}
