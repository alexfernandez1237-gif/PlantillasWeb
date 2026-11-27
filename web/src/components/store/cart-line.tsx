"use client";

import Image from "next/image";
import Link from "next/link";
import { licenses } from "@/data/licenses";
import { getLicenseOptions, getProduct } from "@/data/products";
import type { PricedLine } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { getPreviews } from "@/lib/previews";
import { IconTrash } from "../ui/icons";
import { useCart } from "./cart-context";

export function CartLine({ line, onNavigate }: { line: PricedLine; onNavigate?: () => void }) {
  const { remove, setLicense } = useCart();
  const product = getProduct(line.slug);
  if (!product) return null;
  const options = getLicenseOptions(product.slug);
  const preview = getPreviews(product.slug).desktop;
  return (
    <li className="flex gap-4 py-5">
      <Link href={`/plantillas/${product.slug}`} onClick={onNavigate} className="relative block aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg bg-mist ring-1 ring-line">
        {preview ? (
          <Image src={preview.src} alt="" fill sizes="96px" className="object-cover object-top" />
        ) : (
          <span className="absolute inset-0" style={{ background: product.swatch[0] }} />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/plantillas/${product.slug}`} onClick={onNavigate} className="font-medium tracking-[-0.01em] hover:underline">
              {product.name}
            </Link>
            <p className="text-[13px] text-muted">{product.industry}</p>
          </div>
          <p className="font-medium tabular-nums">{formatPrice(line.unitPrice)}</p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          {options.length > 1 ? (
            <label className="flex items-center gap-2 text-[13px]">
              <span className="sr-only">Licencia para {product.name}</span>
              <select
                value={line.license}
                onChange={(e) => setLicense(product.slug, e.target.value as typeof line.license)}
                className="rounded-full border border-line-strong bg-transparent px-3 py-1.5 text-[13px]"
              >
                {options.map((o) => (
                  <option key={o.license} value={o.license}>
                    {licenses[o.license].name} — {licenses[o.license].short}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="eyebrow text-muted">Licencia {licenses[line.license].name}</span>
          )}
          <button type="button" onClick={() => remove(product.slug)} className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink" aria-label={`Quitar ${product.name}`}>
            <IconTrash size={16} />
          </button>
        </div>
      </div>
    </li>
  );
}
