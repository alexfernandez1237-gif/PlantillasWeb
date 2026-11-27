import Link from "next/link";
import { site } from "@/data/site";

export function AnnouncementBar() {
  if (!site.previewMode) return null;
  return (
    <div className="bg-ink text-paper">
      <div className="container-x flex h-9 items-center justify-center gap-3 text-center text-[12.5px]">
        <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-lime" aria-hidden />
        <p className="truncate">
          <span className="font-medium">Preview store.</span>
          <span className="text-paper/70"> Catalog and content are for demonstration — checkout opens at launch.</span>
        </p>
        <Link href="/faq" className="hidden shrink-0 underline decoration-paper/30 underline-offset-4 hover:decoration-paper sm:inline">
          Learn more
        </Link>
      </div>
    </div>
  );
}
