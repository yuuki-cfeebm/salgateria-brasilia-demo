"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ShoppingBag, Store, Users, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useCart } from "@/context/CartContext";
import { formatBRL } from "@/lib/format";
import { isEncomendaOnly } from "@/lib/mix";
import type { AddonGroup, Product, SelectedOption } from "@/types";
import { ProductImage } from "./ProductImage";
import { QuantityStepper } from "./QuantityStepper";
import { Sheet } from "./Sheet";

type Props = { product: Product | null; onClose: () => void; onAdded: () => void };

const NOTES_MAX = 140;

export function ProductSheet({ product, onClose, onAdded }: Props) {
  // Mantém o último produto durante a animação de saída
  const [current, setCurrent] = useState<Product | null>(product);
  useEffect(() => {
    if (product) setCurrent(product);
  }, [product]);

  return (
    <Sheet open={!!product} onClose={onClose} label={current?.name ?? "Produto"}>
      {current && <ProductForm key={current.id} product={current} onClose={onClose} onAdded={onAdded} />}
    </Sheet>
  );
}

function ProductForm({ product, onClose, onAdded }: { product: Product; onClose: () => void; onAdded: () => void }) {
  const storeConfig = useStore();
  const counterOnly = product.orderable === false;
  const { addItem } = useCart();
  const groups = useMemo(
    () => (product.addonGroupIds ?? []).map((id) => storeConfig.addonGroups[id]).filter(Boolean) as AddonGroup[],
    [product, storeConfig],
  );

  /** groupId → optionIds selecionados */
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showErrors, setShowErrors] = useState(false);
  const groupRefs = useRef<Record<string, HTMLElement | null>>({});

  const toggle = (group: AddonGroup, optionId: string) => {
    setSelected((prev) => {
      const cur = prev[group.id] ?? [];
      if (group.type === "single") return { ...prev, [group.id]: [optionId] };
      if (cur.includes(optionId)) return { ...prev, [group.id]: cur.filter((id) => id !== optionId) };
      if (group.max && cur.length >= group.max) return prev;
      return { ...prev, [group.id]: [...cur, optionId] };
    });
  };

  const selectedOptions: SelectedOption[] = groups.flatMap((g) =>
    (selected[g.id] ?? []).map((optId) => {
      const opt = g.options.find((o) => o.id === optId)!;
      return { groupId: g.id, groupTitle: g.title, optionId: opt.id, name: opt.name, price: opt.price };
    }),
  );

  const missing = groups.filter((g) => g.required && !(selected[g.id]?.length));
  const unit = product.price + selectedOptions.reduce((s, o) => s + o.price, 0);
  const total = unit * quantity;

  const handleAdd = () => {
    if (missing.length) {
      setShowErrors(true);
      groupRefs.current[missing[0].id]?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      image: product.image,
      basePrice: product.price,
      options: selectedOptions,
      notes,
      quantity,
      encomendaOnly: isEncomendaOnly(product),
    });
    onAdded();
    onClose();
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
        {/* Imagem */}
        <div className="relative h-60 shrink-0 sm:h-72 md:h-auto md:w-[46%]">
          <ProductImage src={product.image} alt={product.name} className="size-full" eager />
          <div className="absolute inset-0 bg-linear-to-t from-surface via-surface/10 to-transparent md:bg-linear-to-r md:from-transparent md:via-transparent md:to-surface/20" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:bg-black/70 md:left-4 md:right-auto"
            aria-label="Fechar"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 px-5 pb-6 md:overflow-y-auto md:pt-6">
          {product.badge && (
            <span className="mb-2 inline-block rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-brand uppercase">
              {product.badge}
            </span>
          )}
          <h2 className="font-display text-2xl leading-tight font-extrabold sm:text-3xl">{product.name}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{product.description}</p>
          {product.serves && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-subtle">
              <Users className="size-4" /> {product.serves}
            </p>
          )}
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-brand">{formatBRL(product.price)}</span>
            {product.priceNote && <span className="text-sm text-subtle">{product.priceNote}</span>}
            {product.oldPrice && <span className="text-sm text-subtle line-through">{formatBRL(product.oldPrice)}</span>}
          </div>

          {counterOnly && (
            <div className="mt-5 flex gap-3 rounded-2xl border border-line bg-surface-2 p-4">
              <Store className="mt-0.5 size-5 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold">{storeConfig.texts?.notOrderableBadge ?? "Indisponível para pedido"}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {storeConfig.texts?.notOrderableNotice ?? "Este item não pode ser pedido pelo site."}
                </p>
              </div>
            </div>
          )}

          {(counterOnly ? [] : groups).map((group) => {
            const chosen = selected[group.id] ?? [];
            const error = showErrors && group.required && chosen.length === 0;
            const atMax = group.type === "multiple" && !!group.max && chosen.length >= group.max;
            return (
              <section
                key={group.id}
                ref={(el) => {
                  groupRefs.current[group.id] = el;
                }}
                className="mt-6"
              >
                <div
                  className={`-mx-5 flex items-center justify-between px-5 py-3 transition-colors md:mx-0 md:rounded-2xl md:px-4 ${
                    error ? "bg-danger/10" : "bg-surface-2"
                  }`}
                >
                  <div>
                    <h3 className="font-bold">{group.title}</h3>
                    <p className={`text-xs ${error ? "text-danger" : "text-subtle"}`}>
                      {error
                        ? "Escolha uma opção para continuar"
                        : group.subtitle ?? (group.type === "single" ? "Escolha 1 opção" : "Opcional")}
                    </p>
                  </div>
                  {group.required ? (
                    chosen.length ? (
                      <span className="grid size-6 place-items-center rounded-full bg-success text-black">
                        <Check className="size-4" strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="rounded-md bg-fg px-2 py-0.5 text-[10px] font-bold tracking-wide text-bg uppercase">
                        Obrigatório
                      </span>
                    )
                  ) : (
                    group.max && (
                      <span className="text-xs font-semibold text-muted tabular-nums">
                        {chosen.length}/{group.max}
                      </span>
                    )
                  )}
                </div>

                <ul className="divide-y divide-line/60">
                  {group.options.map((opt) => {
                    const isOn = chosen.includes(opt.id);
                    const disabled = !isOn && atMax;
                    return (
                      <li key={opt.id}>
                        <button
                          type="button"
                          onClick={() => toggle(group, opt.id)}
                          disabled={disabled}
                          role={group.type === "single" ? "radio" : "checkbox"}
                          aria-checked={isOn}
                          className="flex w-full items-center gap-3 py-3.5 text-left transition disabled:opacity-40 md:px-1"
                        >
                          <span className="flex-1">
                            <span className="block text-[15px] font-medium">{opt.name}</span>
                            {opt.price > 0 && <span className="text-sm text-brand">+ {formatBRL(opt.price)}</span>}
                          </span>
                          <span
                            className={`grid size-6 shrink-0 place-items-center border-2 transition ${
                              group.type === "single" ? "rounded-full" : "rounded-lg"
                            } ${isOn ? "border-brand bg-brand text-brand-fg" : "border-subtle"}`}
                          >
                            {isOn &&
                              (group.type === "single" ? (
                                <span className="size-2.5 rounded-full bg-brand-fg" />
                              ) : (
                                <Check className="size-4" strokeWidth={3} />
                              ))}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

          {!counterOnly && (
            <section className="mt-6">
              <label htmlFor="notes" className="flex items-baseline justify-between">
                <span className="font-bold">Alguma observação?</span>
                <span className="text-xs text-subtle tabular-nums">
                  {notes.length}/{NOTES_MAX}
                </span>
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
                rows={3}
                placeholder={storeConfig.texts?.notesPlaceholder ?? "Ex: sem cebola, ponto da carne ao ponto, molho à parte…"}
                className="mt-2 w-full resize-none rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[15px] placeholder:text-subtle outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
              />
            </section>
          )}
        </div>
      </div>

      {/* Rodapé (itens só de vitrine não têm botão de pedir) */}
      {!counterOnly && (
        <div className="flex flex-col gap-3 border-t border-line bg-surface px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center">
          <div className="flex items-center justify-between sm:contents">
            <QuantityStepper value={quantity} onChange={(v) => setQuantity(Math.max(1, v))} />
            <div className="text-right sm:hidden">
              <span className="block text-xs text-subtle">Total</span>
              <span className="text-xl font-extrabold tabular-nums">{formatBRL(total)}</span>
            </div>
          </div>
          <button
            onClick={handleAdd}
            className={`flex h-13 w-full shrink-0 items-center justify-center gap-2 rounded-full px-5 font-bold whitespace-nowrap transition active:scale-[0.98] sm:w-auto sm:flex-1 sm:justify-between ${
              missing.length ? "bg-surface-3 text-muted" : "bg-brand text-brand-fg shadow-lg shadow-brand/25 hover:brightness-110"
            }`}
          >
            <span className="flex items-center gap-2 text-[15px]">
              <ShoppingBag className="size-5" />
              Adicionar à sacola
            </span>
            <span className="hidden tabular-nums sm:inline">{formatBRL(total)}</span>
          </button>
        </div>
      )}
    </>
  );
}
