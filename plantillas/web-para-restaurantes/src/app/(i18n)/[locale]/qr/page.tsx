import type { Metadata } from "next";
import { QrPage } from "@/components/qr-page";
import { pageMetadata } from "@/lib/metadata";
import { config } from "@/lib/site";
import { ui } from "@/i18n/ui";

import { resolveLocale } from "../resolve-locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/qr/", { title: `${ui[locale].qrTitle} — ${config.brand.name}`, noindex: true });
}

export default async function Page({ params }: Props) {
  return <QrPage locale={await resolveLocale(params)} />;
}
