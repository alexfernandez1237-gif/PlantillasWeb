import { getImageProps } from "next/image";
import manifest from "@/generated/images.json";
import blurs from "@/generated/images-blur.json";
import { config, tx } from "@/lib/site";
import type { Locale } from "@/lib/types";
import { IconArrowRight } from "../icons";

type Entry = { width: number; height: number };
const images = manifest as Record<string, Entry>;
const blur = blurs as Record<string, string>;

/** Hero a pantalla completa con foto distinta para escritorio y celular (dirección de arte). */
export function Hero({ locale, status, scrollLabel }: { locale: Locale; status: React.ReactNode; scrollLabel: string }) {
  const { hero, brand } = config;
  const desktop = images[hero.photo.src];
  const mobilePhoto = hero.photoMobile ?? hero.photo;
  const mobile = images[mobilePhoto.src];
  const alt = tx(hero.photo.alt, locale);

  const desktopProps = desktop
    ? getImageProps({ src: `/${hero.photo.src}`, alt, width: desktop.width, height: desktop.height, sizes: "100vw" }).props
    : null;
  const mobileProps = mobile
    ? getImageProps({ src: `/${mobilePhoto.src}`, alt: tx(mobilePhoto.alt, locale), width: mobile.width, height: mobile.height, sizes: "100vw" }).props
    : null;

  return (
    <section id="inicio" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      <div className="grain absolute inset-0 -z-10">
        {desktopProps && mobileProps && (
          <picture>
            <source media="(min-width: 768px)" srcSet={desktopProps.srcSet} sizes="100vw" />
            <source media="(max-width: 767px)" srcSet={mobileProps.srcSet} sizes="100vw" />
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img
              {...desktopProps}
              alt={alt}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="hero-img absolute inset-0 size-full animate-kenburns object-cover [object-position:var(--focus-m)] md:[object-position:var(--focus-d)]"
              style={{
                ["--focus-d" as string]: hero.photo.focus ?? "50% 50%",
                ["--focus-m" as string]: mobilePhoto.focus ?? "50% 50%",
                backgroundImage: `url(${blur[hero.photo.src]})`,
                backgroundSize: "cover",
              }}
            />
          </picture>
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55)_0%,rgba(0,0,0,.05)_28%,rgba(0,0,0,.15)_52%,rgba(0,0,0,.86)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_10%_100%,rgba(0,0,0,.55),transparent_60%)]" />
        <div className="absolute inset-0 bg-ink/30 md:hidden" />
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pt-[calc(var(--header-h)+3rem)] pb-10 sm:px-8 md:pb-14 lg:px-12">
        <p className="eyebrow fade-in flex items-center gap-4 text-paper/80" style={{ ["--d" as string]: "250ms" }}>
          <span className="h-px w-10 bg-accent" aria-hidden />
          {tx(hero.eyebrow, locale)}
        </p>

        <h1 id="hero-title" className="mt-6 md:mt-8">
          <span className="settle display block text-[clamp(5.2rem,19vw,15.5rem)] leading-[0.82] tracking-[0.16em] text-paper" style={{ marginRight: "-0.16em" }}>
            {brand.name}
          </span>
          {brand.descriptor && (
            <span className="fade-in mt-4 flex items-center gap-4 text-accent md:mt-5" style={{ ["--d" as string]: "750ms" }}>
              <span className="eyebrow tracking-[0.62em]">{brand.descriptor}</span>
              <span className="h-px w-16 bg-accent/70" aria-hidden />
            </span>
          )}
        </h1>

        <div className="mt-10 grid gap-8 border-t border-paper/15 pt-8 md:mt-14 md:grid-cols-12 md:items-end md:gap-10 md:pt-10">
          <p className="line-mask md:col-span-6 lg:col-span-5">
            <span className="display block text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.04] italic" style={{ ["--d" as string]: "650ms" }}>
              {tx(hero.title, locale)}
            </span>
          </p>
          <div className="fade-in md:col-span-6 lg:col-span-6 lg:col-start-7" style={{ ["--d" as string]: "950ms" }}>
            <p className="max-w-md text-[15px] leading-relaxed text-paper/80 md:text-base">{tx(hero.subtitle, locale)}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row [&_.btn]:sm:whitespace-nowrap">
              <a href="#reservas" className="btn btn-accent">
                <span>{tx(hero.ctaReserve, locale)}</span>
                <IconArrowRight size={16} className="btn-arrow" />
              </a>
              <a href="#carta" className="btn btn-line text-paper">
                <span>{tx(hero.ctaMenu, locale)}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="fade-in mt-10 flex items-center justify-between text-[12px] tracking-[0.14em] text-paper/70 uppercase" style={{ ["--d" as string]: "1200ms" }}>
          <div>{status}</div>
          <a href="#nosotros" className="hidden items-center gap-4 md:flex" aria-label={scrollLabel}>
            <span>{scrollLabel}</span>
            <span className="relative block h-10 w-px overflow-hidden bg-paper/20">
              <span className="scroll-cue absolute inset-0 bg-paper" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
