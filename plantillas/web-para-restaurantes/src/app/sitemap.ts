import type { MetadataRoute } from "next";
import { absoluteUrl, htmlLang, localePath, locales } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/menu/", "/privacy/"];
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: absoluteUrl(localePath(l, p)),
      changeFrequency: p === "/menu/" ? ("weekly" as const) : ("monthly" as const),
      priority: p === "/" ? 1 : 0.6,
      alternates: { languages: Object.fromEntries(locales.map((x) => [htmlLang(x), absoluteUrl(localePath(x, p))])) },
    })),
  );
}
