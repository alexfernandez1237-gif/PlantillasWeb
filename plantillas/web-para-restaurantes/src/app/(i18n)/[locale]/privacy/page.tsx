import type { Metadata } from "next";
import { PrivacyPage } from "@/components/privacy-page";
import { pageMetadata } from "@/lib/metadata";
import { config } from "@/lib/site";
import { privacyContent } from "@/content/privacy";

import { resolveLocale } from "../resolve-locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/privacy/", { title: `${privacyContent(locale).title} — ${config.brand.name}` });
}

export default async function Page({ params }: Props) {
  return <PrivacyPage locale={await resolveLocale(params)} />;
}
