import type { Metadata } from "next";
import { absoluteUrl, config, htmlLang, localePath, locales, defaultLocale, siteUrl, tx } from "./site";
import type { Locale } from "./types";

/** Metadatos SEO de una página: título, descripción, canonical, hreflang y Open Graph. */
export function pageMetadata(locale: Locale, path: string, opts: { title?: string; description?: string; noindex?: boolean } = {}): Metadata {
  const title = opts.title ?? tx(config.seo.title, locale);
  const description = opts.description ?? tx(config.seo.description, locale);
  const url = absoluteUrl(localePath(locale, path));
  const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [htmlLang(l), absoluteUrl(localePath(l, path))]));
  languages["x-default"] = absoluteUrl(localePath(defaultLocale, path));
  const noindex = config.demo || opts.noindex;
  return {
    metadataBase: new URL(`${siteUrl}/`),
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      siteName: `${config.brand.name}${config.brand.descriptor ? ` ${config.brand.descriptor}` : ""}`,
      title,
      description,
      locale: htmlLang(locale).replace("-", "_"),
      images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl("/og.png")] },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}
