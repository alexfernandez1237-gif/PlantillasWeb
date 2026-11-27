import { PrivacyPage } from "@/components/privacy-page";
import { pageMetadata } from "@/lib/metadata";
import { config, defaultLocale } from "@/lib/site";
import { privacyContent } from "@/content/privacy";

export const metadata = pageMetadata(defaultLocale, "/privacy/", { title: `${privacyContent(defaultLocale).title} — ${config.brand.name}` });

export default function Page() {
  return <PrivacyPage locale={defaultLocale} />;
}
