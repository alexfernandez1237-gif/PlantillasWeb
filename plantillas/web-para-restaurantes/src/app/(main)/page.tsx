import { HomePage } from "@/components/home-page";
import { pageMetadata } from "@/lib/metadata";
import { defaultLocale } from "@/lib/site";

export const metadata = pageMetadata(defaultLocale, "/");

export default function Page() {
  return <HomePage locale={defaultLocale} />;
}
