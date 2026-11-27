"use client";

import Image from "next/image";
import { useState } from "react";
import type { PreviewImage } from "@/lib/previews";
import { cn } from "@/lib/format";
import { BrowserFrame, PhoneFrame } from "./frames";

export function ProductGallery({ name, images, fallback }: { name: string; images: PreviewImage[]; fallback: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const current = images[index];
  const isShowcase = current?.kind === "showcase";
  const isMobile = !isShowcase && (current?.kind === "mobile" || current?.label.toLowerCase().includes("celular"));
  return (
    <div>
      <div className="grain relative aspect-[16/11] overflow-hidden rounded-[22px] bg-mist">
        <div className="absolute inset-x-[10%] bottom-[4%] h-[8%] rounded-[50%] bg-ink/15 blur-2xl" aria-hidden />
        {!current ? (
          <div className="absolute inset-[8%]">
            <BrowserFrame alt={name} sizes="60vw">{fallback}</BrowserFrame>
          </div>
        ) : isShowcase ? (
          <div className="absolute inset-0 bg-ink">
            <Image src={current.src} alt={`${name} — ${current.label}`} fill sizes="(min-width: 1024px) 55vw, 90vw" className="object-contain" />
          </div>
        ) : isMobile ? (
          <div className="absolute left-1/2 top-[6%] w-[30%] -translate-x-1/2">
            <PhoneFrame image={current} alt={`${name} — ${current.label}`} sizes="(min-width: 1024px) 18vw, 30vw" />
          </div>
        ) : (
          <div className="absolute left-[6%] right-[6%] top-[8%]">
            <BrowserFrame image={current} alt={`${name} — ${current.label}`} sizes="(min-width: 1024px) 55vw, 90vw" priority={index === 0} />
          </div>
        )}
        {current && !isShowcase && <p className="eyebrow absolute bottom-4 left-5 hidden text-muted sm:block">{current.label}</p>}
      </div>
      {images.length > 1 && (
        <div className={cn("mt-3 grid gap-3", images.length > 4 ? "grid-cols-4 sm:grid-cols-5" : "grid-cols-4")} role="group" aria-label="Imágenes de la galería">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver ${img.label}`}
              aria-pressed={i === index}
              className={cn(
                "relative aspect-[16/10] overflow-hidden rounded-xl bg-mist ring-1 transition",
                i === index ? "ring-2 ring-ink" : "ring-line hover:ring-line-strong",
              )}
            >
              <Image
                src={img.src}
                alt=""
                fill
                sizes="160px"
                className={cn(
                  img.kind === "showcase" ? "object-cover object-center" : "object-top",
                  img.kind !== "showcase" && (img.kind === "mobile" || img.label.toLowerCase().includes("celular")) ? "object-contain p-1.5" : "object-cover",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
