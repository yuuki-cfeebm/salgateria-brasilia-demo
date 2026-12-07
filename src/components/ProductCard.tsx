"use client";

import { Plus, Store, Users } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";
import type { Product, ProductTag } from "@/types";
import { ProductImage } from "./ProductImage";

type Props = { product: Product; onSelect: (p: Product) => void };

/** Selo dos itens só de vitrine (orderable: false), ex.: "Só no balcão" */
function useNotOrderableBadge() {
  return useStore().texts?.notOrderableBadge ?? "Indisponível para pedido";
}

const TAG_STYLES: Record<ProductTag, { label: string; className: string }> = {
  frito: { label: "Frito", className: "bg-accent/35 text-accent-fg" },
  assado: { label: "Assado", className: "bg-brand/10 text-brand" },
  congelado: { label: "Congelado", className: "bg-sky-100 text-sky-800" },
};

export function TagChips({ tags }: { tags?: ProductTag[] }) {
  if (!tags?.length) return null;
  return (
    <span className="mt-1.5 flex flex-wrap gap-1">
      {tags.map((t) => (
        <span key={t} className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${TAG_STYLES[t].className}`}>
          {TAG_STYLES[t].label}
        </span>
      ))}
    </span>
  );
}

/** Preço + nota ("a unidade", "o cento"). Itens "mix" mostram também o meio cento. */
function Price({ product, size }: { product: Product; size: "md" | "lg" }) {
  const cls = size === "lg" ? "text-lg font-bold text-brand" : "text-[17px] font-bold text-brand";
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={cls}>{formatBRL(product.price)}</span>
      {product.priceNote && <span className="text-xs text-subtle">{product.priceNote}</span>}
      {product.mix && <span className="text-xs text-subtle">· meio cento {formatBRL(product.mix.pricePerHalf)}</span>}
    </span>
  );
}

/** Card em lista: texto à esquerda, foto à direita (padrão de apps de delivery) */
export function ProductCard({ product, onSelect }: Props) {
  const soldOut = product.available === false;
  const counterOnly = product.orderable === false;
  const counterBadge = useNotOrderableBadge();

  return (
    <button
      onClick={() => onSelect(product)}
      disabled={soldOut}
      className="group flex w-full items-stretch gap-4 rounded-3xl border border-line/60 bg-surface p-3 text-left transition hover:border-brand/40 hover:bg-surface-2 disabled:opacity-50 sm:p-4"
    >
      <div className="flex min-w-0 flex-1 flex-col py-1">
        {product.badge && !soldOut && (
          <span className="mb-1.5 w-fit rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-bold tracking-wide text-brand uppercase">
            {product.badge}
          </span>
        )}
        {soldOut && (
          <span className="mb-1.5 w-fit rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-bold tracking-wide text-muted uppercase">
            Esgotado
          </span>
        )}
        {counterOnly && !soldOut && (
          <span className="mb-1.5 flex w-fit items-center gap-1 rounded-full bg-surface-3 px-2 py-0.5 text-[11px] font-bold tracking-wide text-muted uppercase">
            <Store className="size-3" /> {counterBadge}
          </span>
        )}
        <h3 className="font-display text-[17px] leading-tight font-bold">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-muted">{product.description}</p>
        <TagChips tags={product.tags} />
        {product.serves && (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-subtle">
            <Users className="size-3.5" /> {product.serves}
          </p>
        )}
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <Price product={product} size="md" />
          {product.oldPrice && <span className="text-xs text-subtle line-through">{formatBRL(product.oldPrice)}</span>}
        </div>
      </div>

      <div className="relative shrink-0">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="size-28 rounded-2xl transition duration-500 group-hover:scale-[1.03] sm:size-32"
        />
        {!soldOut && !counterOnly && (
          <span className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full border-4 border-surface bg-brand text-brand-fg shadow-lg transition group-hover:scale-110 group-hover:border-surface-2">
            <Plus className="size-4" strokeWidth={3} />
          </span>
        )}
      </div>
    </button>
  );
}

/** Card grande para o carrossel de destaques */
export function FeaturedCard({ product, onSelect, className = "" }: Props & { className?: string }) {
  const counterOnly = product.orderable === false;
  const counterBadge = useNotOrderableBadge();
  const badge = counterOnly ? counterBadge : product.badge;

  return (
    <button
      onClick={() => onSelect(product)}
      className={`group relative flex w-[72vw] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-[28px] border border-line/60 bg-surface text-left transition hover:border-brand/40 sm:w-72 ${className}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="size-full transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-surface via-transparent to-transparent" />
        {badge && (
          <span
            className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase backdrop-blur-md ${
              counterOnly
                ? "bg-surface/90 text-muted"
                : "bg-(--featured-badge-bg,rgb(0_0_0/0.55)) text-(--featured-badge-fg,var(--color-brand))"
            }`}
          >
            {badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-4 pt-1 pb-4">
        <h3 className="font-display text-lg leading-tight font-bold">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-[13px] text-muted">{product.description}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <Price product={product} size="lg" />
            {product.oldPrice && <span className="text-xs text-subtle line-through">{formatBRL(product.oldPrice)}</span>}
          </div>
          {counterOnly ? (
            <span className="grid size-10 place-items-center rounded-full bg-surface-2 text-muted" aria-hidden>
              <Store className="size-5" />
            </span>
          ) : (
            <span className="grid size-10 place-items-center rounded-full bg-brand text-brand-fg shadow-lg shadow-brand/30 transition group-hover:rotate-90">
              <Plus className="size-5" strokeWidth={3} />
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
