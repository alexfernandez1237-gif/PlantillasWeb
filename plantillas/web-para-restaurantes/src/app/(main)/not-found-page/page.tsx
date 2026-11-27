import { NotFoundPage } from "@/components/not-found-page";
import { pageMetadata } from "@/lib/metadata";
import { config, defaultLocale } from "@/lib/site";
import { ui } from "@/i18n/ui";

export const metadata = pageMetadata(defaultLocale, "/not-found-page/", { title: `404 — ${config.brand.name}`, description: ui[defaultLocale].notFoundText, noindex: true });

export default function Page() {
  return <NotFoundPage locale={defaultLocale} />;
}
