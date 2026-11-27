import { Hero } from "@/components/home/hero";
import {
  Benefits,
  BrandIntro,
  CategoryGrid,
  FeaturedCatalog,
  FinalCta,
  HomeFaq,
  HowItWorks,
  IndustryMarquee,
  PopularList,
  Testimonials,
} from "@/components/home/sections";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <Hero />
      <IndustryMarquee />
      <BrandIntro />
      <FeaturedCatalog />
      <CategoryGrid />
      <PopularList />
      <Benefits />
      <HowItWorks />
      <Testimonials />
      <HomeFaq />
      <FinalCta />
    </>
  );
}
