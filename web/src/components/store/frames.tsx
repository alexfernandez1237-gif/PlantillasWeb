import Image from "next/image";
import type { ReactNode } from "react";
import type { PreviewImage } from "@/lib/previews";
import { cn } from "@/lib/format";

export function BrowserFrame({
  image,
  alt,
  sizes,
  priority,
  className,
  children,
  url,
}: {
  image?: PreviewImage;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  children?: ReactNode;
  url?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-[10px] bg-white shadow-[0_1px_0_rgba(14,14,17,0.06),0_24px_60px_-24px_rgba(14,14,17,0.35)] ring-1 ring-ink/10", className)}>
      <div className="flex h-7 items-center gap-1.5 border-b border-ink/[0.07] bg-[#fbfaf8] px-3">
        <span className="size-2 rounded-full bg-ink/15" />
        <span className="size-2 rounded-full bg-ink/15" />
        <span className="size-2 rounded-full bg-ink/15" />
        {url && <span className="ml-3 truncate font-mono text-[10px] text-ink/40">{url}</span>}
      </div>
      <div className="relative aspect-[16/10] bg-mist">
        {image ? (
          <Image src={image.src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export function PhoneFrame({
  image,
  alt,
  sizes,
  className,
  children,
}: {
  image?: PreviewImage;
  alt: string;
  sizes: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("rounded-[22px] bg-ink p-[5px] shadow-[0_30px_60px_-20px_rgba(14,14,17,0.55)]", className)}>
      <div className="relative aspect-[390/844] overflow-hidden rounded-[18px] bg-mist">
        {image ? <Image src={image.src} alt={alt} fill sizes={sizes} className="object-cover object-top" /> : children}
        <span className="absolute left-1/2 top-1.5 h-[5%] w-[30%] max-h-4 -translate-x-1/2 rounded-full bg-ink" aria-hidden />
      </div>
    </div>
  );
}
