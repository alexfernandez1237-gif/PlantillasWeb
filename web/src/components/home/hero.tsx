import Link from "next/link";
import { getProduct, type Product } from "@/data/products";
import { getPreviews } from "@/lib/previews";
import { ButtonLink } from "../ui/button";
import { IconArrowRight } from "../ui/icons";
import { Eyebrow } from "../ui/tag";
import { BrowserFrame, PhoneFrame } from "../store/frames";
import { PosterFallback } from "../store/product-media";

function StageLabel({ product, className }: { product: Product; className?: string }) {
  return (
    <Link
      href={`/templates/${product.slug}`}
      className={`group/label absolute z-10 hidden items-center gap-2 rounded-full bg-paper/90 py-1.5 pl-1.5 pr-3 text-[12px] shadow-sm ring-1 ring-line backdrop-blur transition-colors hover:bg-paper md:flex ${className ?? ""}`}
    >
      <span className="grid size-6 place-items-center rounded-full bg-ink font-mono text-[9px] text-paper">{product.number}</span>
      <span className="font-medium">{product.name}</span>
      <span className="text-muted">{product.industry}</span>
    </Link>
  );
}

export function Hero() {
  const norte = getProduct("norte")!;
  const sobremesa = getProduct("sobremesa")!;
  const fade = getProduct("fade")!;
  const aperture = getProduct("aperture")!;
  return (
    <section className="relative overflow-hidden">
      <div className="container-x pt-14 md:pt-20">
        <Eyebrow dot>Template studio — premium websites for real businesses</Eyebrow>
        <h1 className="mt-7 max-w-[15ch] text-display font-semibold">
          Launch-ready websites, <span className="serif-accent">by industry.</span>
        </h1>
        <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end">
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-muted md:col-span-6 lg:col-span-5">
            Premium templates for freelancers and studios who build for restaurants, agencies, firms and brands. Real
            functionality, a client handoff kit and a clear commercial license — for a one-time price.
          </p>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end lg:col-span-7">
            <ButtonLink href="/templates" size="lg">
              Browse templates <IconArrowRight size={16} />
            </ButtonLink>
            <ButtonLink href="/#how-it-works" variant="secondary" size="lg">
              How it works
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Stage */}
      <div className="container-x mt-14 md:mt-20">
        <div className="grain relative aspect-[4/5] overflow-hidden rounded-[28px] bg-mist sm:aspect-[16/11] lg:aspect-[16/8.2]">
          <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_110%,#d9d3c7_0%,transparent_70%)]" aria-hidden />
          <div className="absolute inset-x-[10%] bottom-[4%] h-[8%] rounded-[50%] bg-ink/15 blur-3xl" aria-hidden />

          {/* back-left: Sobremesa */}
          <div className="absolute left-[4%] top-[30%] hidden w-[34%] animate-float-delayed sm:block">
            <BrowserFrame image={getPreviews(sobremesa.slug).desktop} alt="Sobremesa restaurant template preview" sizes="(min-width: 1024px) 32vw, 40vw" url="sobremesa.example">
              <PosterFallback product={sobremesa} />
            </BrowserFrame>
          </div>
          {/* back-right: Aperture */}
          <div className="absolute right-[4%] top-[12%] hidden w-[30%] animate-float sm:block">
            <BrowserFrame image={getPreviews(aperture.slug).desktop} alt="Aperture photographer template preview" sizes="(min-width: 1024px) 28vw, 36vw" url="lenaortiz.example">
              <PosterFallback product={aperture} />
            </BrowserFrame>
          </div>
          {/* center: Norte */}
          <div className="absolute left-1/2 top-[8%] w-[86%] -translate-x-1/2 sm:top-[14%] sm:w-[52%]">
            <BrowserFrame image={getPreviews(norte.slug).desktop} alt="Norte agency template preview" sizes="(min-width: 1024px) 52vw, 86vw" priority url="norte.example">
              <PosterFallback product={norte} />
            </BrowserFrame>
          </div>
          {/* phone: Fade */}
          <div className="absolute bottom-[6%] right-[8%] w-[34%] animate-float sm:right-[22%] sm:w-[13%]">
            <PhoneFrame image={getPreviews(fade.slug).mobile} alt="Fade barbershop template on mobile" sizes="(min-width: 1024px) 13vw, 34vw">
              <PosterFallback product={fade} compact />
            </PhoneFrame>
          </div>

          <StageLabel product={norte} className="left-[26%] top-[7%]" />
          <StageLabel product={sobremesa} className="bottom-[12%] left-[5%]" />
          <StageLabel product={aperture} className="right-[5%] top-[5%]" />
          <StageLabel product={fade} className="bottom-[5%] right-[36%]" />
        </div>
      </div>
    </section>
  );
}
