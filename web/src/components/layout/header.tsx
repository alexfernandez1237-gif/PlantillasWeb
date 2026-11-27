"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { categories } from "@/data/categories";
import { cn } from "@/lib/format";
import { useCart } from "../store/cart-context";
import { IconBag, IconClose, IconMenu, IconSearch } from "../ui/icons";
import { Logo } from "./logo";
import { SearchDialog } from "./search-dialog";

const nav = [
  { label: "Templates", href: "/templates" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const { count, open, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled || menuOpen ? "border-b border-line bg-paper/85 backdrop-blur-xl" : "border-b border-transparent bg-paper",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {nav.slice(0, 1).map((n) => (
              <Link key={n.href} href={n.href} className={cn("rounded-full px-4 py-2 text-[14px] transition-colors hover:bg-ink/5", isActive(n.href) && "bg-ink/[0.06]")}>
                {n.label}
              </Link>
            ))}
            <div className="group relative">
              <button type="button" aria-haspopup="true" className={cn("rounded-full px-4 py-2 text-[14px] transition-colors hover:bg-ink/5", pathname.startsWith("/categories") && "bg-ink/[0.06]")}>
                Categories
              </button>
              <div className="invisible absolute left-1/2 top-full w-[420px] -translate-x-1/2 pt-3 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <div className="grid gap-1 rounded-2xl border border-line bg-paper p-2 shadow-xl">
                  {categories.map((c) => (
                    <Link key={c.id} href={`/categories/${c.id}`} className="rounded-xl px-4 py-3 transition-colors hover:bg-ink/[0.05]">
                      <span className="block text-[14px] font-medium">{c.name}</span>
                      <span className="block text-[13px] text-muted">{c.description}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            {nav.slice(1).map((n) => (
              <Link key={n.href} href={n.href} className={cn("rounded-full px-4 py-2 text-[14px] transition-colors hover:bg-ink/5", isActive(n.href) && "bg-ink/[0.06]")}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 items-center gap-2 rounded-full px-3 text-[14px] text-muted transition-colors hover:bg-ink/5 hover:text-ink"
              aria-label="Search templates"
            >
              <IconSearch />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden rounded border border-line px-1.5 font-mono text-[10px] lg:inline">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={open}
              className="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-ink/5"
              aria-label={`Open cart${ready ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`}
            >
              <IconBag />
              {ready && count > 0 && (
                <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-vermilion px-1 text-[10px] font-semibold leading-[18px] text-ink">
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((m) => !m)}
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ink/5 md:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <IconClose /> : <IconMenu />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div id="mobile-menu" className="container-x border-t border-line pb-8 pt-4 md:hidden">
            <nav aria-label="Mobile" className="flex flex-col">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="border-b border-line py-4 text-2xl font-medium tracking-[-0.03em]">
                  {n.label}
                </Link>
              ))}
            </nav>
            <p className="eyebrow mt-8 text-muted">Categories</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link key={c.id} href={`/categories/${c.id}`} className="rounded-full border border-line-strong px-4 py-2 text-sm">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
