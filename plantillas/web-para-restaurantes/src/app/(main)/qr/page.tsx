import { QrPage } from "@/components/qr-page";
import { pageMetadata } from "@/lib/metadata";
import { config, defaultLocale } from "@/lib/site";
import { ui } from "@/i18n/ui";

export const metadata = pageMetadata(defaultLocale, "/qr/", { title: `${ui[defaultLocale].qrTitle} — ${config.brand.name}`, noindex: true });

export default function Page() {
  return <QrPage locale={defaultLocale} />;
}
