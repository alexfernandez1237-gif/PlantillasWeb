import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { pageMetadata } from "@/lib/metadata";

import { resolveLocale } from "./resolve-locale";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/");
}

export default async function Page({ params }: Props) {
  const locale = await resolveLocale(params);
  return <HomePage locale={locale} />;
}
