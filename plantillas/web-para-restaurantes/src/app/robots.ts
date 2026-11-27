import type { MetadataRoute } from "next";
import { absoluteUrl, config } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (config.demo) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/qr/"] }], sitemap: absoluteUrl("/sitemap.xml") };
}
