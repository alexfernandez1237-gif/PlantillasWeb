import { MenuPage } from "@/components/menu-page";
import { pageMetadata } from "@/lib/metadata";
import { config, defaultLocale, tx } from "@/lib/site";
import { ui } from "@/i18n/ui";

export const metadata = pageMetadata(defaultLocale, "/menu/", {
  title: `${ui[defaultLocale].menuPageIntro} — ${config.brand.name}`,
  description: tx(config.menu.title, defaultLocale),
});

export default function Page() {
  return <MenuPage locale={defaultLocale} />;
}
