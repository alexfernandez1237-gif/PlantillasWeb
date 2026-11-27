import type { Metadata } from "next";
import { MenuPage } from "@/components/menu-page";
import { pageMetadata } from "@/lib/metadata";
import { config, tx } from "@/lib/site";
import { ui } from "@/i18n/ui";

import { resolveLocale } from "../resolve-locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/menu/", { title: `${ui[locale].menuPageIntro} — ${config.brand.name}`, description: tx(config.menu.title, locale) });
}

export default async function Page({ params }: Props) {
  return <MenuPage locale={await resolveLocale(params)} />;
}
