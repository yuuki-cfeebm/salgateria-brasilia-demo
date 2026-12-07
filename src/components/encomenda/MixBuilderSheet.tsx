"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Pencil, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";
import { centoLabel, isEncomendaOnly, isValidMixTotal, mixItemName, mixPrice, mixTotalUnits, nextMixTarget } from "@/lib/mix";
import type { MixFlavor, MixSelection, Product, ProductTag } from "@/types";
import { TagChips } from "../ProductCard";
import { Sheet } from "../Sheet";

type Props = { product: Product | null; onClose: () => void; onAdded: () => void };

const NOTES_MAX = 140;
const GROUP_TITLES: Record<ProductTag | "outros", string> = {
  frito: "Fritos",
  assado: "Assados",
  congelado: "Congelados",
  outros: "Sabores",
};

/** "Monte seu cento": sabores de 10 em 10, fecha em meio cento (50) ou cento (100) */
export function MixBuilderSheet({ product, onClose, onAdded }: Props) {
  // Mantém o último produto durante a animação de saída
  const [current, setCurrent] = useState<Product | null>(product);
  useEffect(() => {
    if (product) setCurrent(product);
  }, [product]);

  return (
    <Sheet open={!!product} onClose={onClose} label={current?.name ?? "Monte seu cento"} className="md:w-[min(640px,92vw)]">
      {current?.mix && <MixForm key={current.id} product={current} onClose={onClose} onAdded={onAdded} />}
    </Sheet>
  );
}

function MixForm({ product, onClose, onAdded }: { product: Product; onClose: () => void; onAdded: () => void }) {
  const mix = product.mix!;
  const store = useStore();
  const { addItem } = useCart();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [showError, setShowError] = useState(false);

  const selection: MixSelection[] = mix.flavors
    .filter((f) => (qty[f.id] ?? 0) > 0)
    .map((f) => ({ flavorId: f.id, name: f.name, quantity: qty[f.id] }));
  const total = mixTotalUnits(selection);
  const valid = isValidMixTotal(mix, total);
  const target = total <= 100 ? 100 : nextMixTarget(mix, total);
  const next = nextMixTarget(mix, total);
  const missing = next - total;
  const price = mixPrice(mix, selection);

  const groups = useMemo(() => {
    const map = new Map<ProductTag | "outros", MixFlavor[]>();
    for (const f of mix.flavors) {
      const k = f.tag ?? "outros";
      map.set(k, [...(map.get(k) ?? []), f]);
    }
    return [...map.entries()];
  }, [mix]);

  const change = (id: string, delta: number) => {
    setShowError(false);
    setQty((prev) => {
      const value = Math.max(0, (prev[id] ?? 0) + delta);
      if (delta > 0 && total + delta > mix.maxUnits) return prev;
      return { ...prev, [id]: value };
    });
  };

  /** Quantidade digitada direto no campo (já limitada ao máximo do pedido) */
  const setFlavor = (id: string, value: number) => {
    setShowError(false);
    setQty((prev) => ({ ...prev, [id]: value }));
  };

  const hint =
    total === 0
      ? `Use + e − (de ${mix.step} em ${mix.step}) ou digite a quantidade`
      : valid
        ? `Fechou ${centoLabel(total).toLowerCase()}! Pode adicionar ou continuar escolhendo.`
        : `Faltam ${missing} para fechar ${centoLabel(next).toLowerCase()}`;

  const handleAdd = () => {
    if (!valid) {
      setShowError(true);
      return;
    }
    addItem({
      productId: product.id,
      name: mixItemName(product, selection),
      image: product.image,
      basePrice: price,
      options: [],
      notes,
      quantity: 1,
      mix: selection,
      encomendaOnly: isEncomendaOnly(product),
    });
    onAdded();
    onClose();
  };

  return (
    <>
      <div className="flex items-start gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl leading-tight font-extrabold sm:text-2xl">{product.name}</h2>
          <p className="mt-1 text-sm text-muted">
            Cento <strong className="text-brand">{formatBRL(mix.pricePerHundred)}</strong> · Meio cento{" "}
            <strong className="text-brand">{formatBRL(mix.pricePerHalf)}</strong>
          </p>
          <TagChips tags={product.tags} />
        </div>
        <button onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-2 hover:bg-surface-3" aria-label="Fechar">
          <X className="size-5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* Contador fixo */}
        <div className="sticky top-0 z-10 border-b border-line bg-surface/95 px-5 py-3 backdrop-blur">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-2xl font-extrabold tabular-nums" aria-live="polite">
              {total} <span className="text-base font-bold text-muted">de {target} salgados</span>
            </p>
            {total > 0 && (
              <button onClick={() => setQty({})} className="text-sm text-subtle hover:text-danger">
                Limpar
              </button>
            )}
          </div>
          <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-surface-3">
            <div
              className={`h-full rounded-full transition-all ${valid ? "bg-success" : "bg-brand"}`}
              style={{ width: `${Math.min(100, (total / target) * 100)}%` }}
            />
            {/* Marcas de meio cento */}
            {Array.from({ length: target / mix.batch - 1 }, (_, i) => (
              <span
                key={i}
                className="absolute top-0 h-full w-0.5 bg-surface"
                style={{ left: `${(((i + 1) * mix.batch) / target) * 100}%` }}
              />
            ))}
          </div>
          <p className={`mt-1.5 text-xs font-medium ${showError && !valid ? "text-danger" : valid ? "text-success" : "text-muted"}`}>
            {showError && !valid && total === 0 ? "Escolha pelo menos um sabor" : hint}
          </p>
        </div>

        <div className="px-5 pb-6">
          <p className="mt-4 flex items-center gap-2 rounded-2xl bg-accent/25 px-3.5 py-2.5 text-sm text-accent-fg">
            <Pencil className="size-4 shrink-0" />
            <span>
              Toque no <strong>número</strong> para digitar a quantidade de cada sabor.
            </span>
          </p>
          {groups.map(([tag, flavors]) => (
            <section key={tag} className="mt-5">
              <h3 className="mb-1 text-sm font-bold text-muted uppercase">{GROUP_TITLES[tag]}</h3>
              <ul className="divide-y divide-line/70">
                {flavors.map((f) => {
                  const value = qty[f.id] ?? 0;
                  const soldOut = f.available === false;
                  return (
                    <li key={f.id} className={`flex items-center gap-3 py-2.5 ${soldOut ? "opacity-50" : ""}`}>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[15px] ${value ? "font-bold" : "font-medium"}`}>{f.name}</p>
                        {soldOut && <p className="text-xs text-subtle">Esgotado</p>}
                        {!!f.extraPerHundred && (
                          <p className="text-xs text-brand">+ {formatBRL(f.extraPerHundred)} por cento</p>
                        )}
                      </div>
                      <div className="flex items-center rounded-full border border-line bg-surface-2 p-0.5">
                        <button
                          type="button"
                          onClick={() => change(f.id, -mix.step)}
                          disabled={value === 0}
                          className="grid size-10 place-items-center rounded-full text-brand transition hover:bg-surface-3 disabled:opacity-30"
                          aria-label={`Tirar ${mix.step} ${f.name}`}
                        >
                          <Minus className="size-4" />
                        </button>
                        <QtyInput
                          value={value}
                          max={mix.maxUnits - (total - value)}
                          disabled={soldOut}
                          label={`Quantidade de ${f.name}`}
                          onChange={(v) => setFlavor(f.id, v)}
                        />
                        <button
                          type="button"
                          onClick={() => change(f.id, mix.step)}
                          disabled={soldOut || total + mix.step > mix.maxUnits}
                          className="grid size-10 place-items-center rounded-full bg-brand text-brand-fg transition hover:brightness-110 disabled:bg-transparent disabled:text-brand disabled:opacity-30"
                          aria-label={`Adicionar ${mix.step} ${f.name}`}
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <section className="mt-6">
            <label htmlFor="mix-notes" className="flex items-baseline justify-between">
              <span className="font-bold">Alguma observação?</span>
              <span className="text-xs text-subtle tabular-nums">
                {notes.length}/{NOTES_MAX}
              </span>
            </label>
            <textarea
              id="mix-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value.slice(0, NOTES_MAX))}
              rows={2}
              placeholder={store.texts?.notesPlaceholder ?? "Alguma observação?"}
              className="mt-2 w-full resize-none rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[15px] placeholder:text-subtle outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
            />
          </section>
        </div>
      </div>

      <div className="border-t border-line bg-surface px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          onClick={handleAdd}
          className={`flex h-13 w-full items-center justify-between gap-2 rounded-full px-5 font-bold transition active:scale-[0.98] ${
            valid ? "bg-brand text-brand-fg shadow-lg shadow-brand/25 hover:brightness-110" : "bg-surface-3 text-muted"
          }`}
        >
          <span className="flex items-center gap-2 text-[15px]">
            <ShoppingBag className="size-5" />
            {valid ? `Adicionar ${centoLabel(total).toLowerCase()}` : total === 0 ? "Escolha os sabores" : `Faltam ${missing}`}
          </span>
          <span className="tabular-nums">{valid ? formatBRL(price) : "—"}</span>
        </button>
      </div>
    </>
  );
}

/**
 * Número editável entre o − e o +. Parece um campo (borda, fundo claro, lápis no hover)
 * para deixar claro que dá para digitar. Ao focar, seleciona tudo: o que for digitado substitui.
 */
function QtyInput({
  value,
  max,
  disabled,
  label,
  onChange,
}: {
  value: number;
  max: number;
  disabled?: boolean;
  label: string;
  onChange: (value: number) => void;
}) {
  // Enquanto digita, guarda o texto (permite apagar tudo antes de escrever o novo número)
  const [draft, setDraft] = useState<string | null>(null);
  // Se o valor mudou por fora (botões, limite máximo), mostra o valor real
  const shown = draft !== null && (Number.parseInt(draft, 10) || 0) === value ? draft : String(value);

  const commit = (text: string) => {
    const n = Number.parseInt(text, 10);
    onChange(Number.isNaN(n) ? 0 : Math.min(Math.max(0, n), Math.max(0, max)));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      enterKeyHint="done"
      aria-label={label}
      title="Toque para digitar a quantidade"
      disabled={disabled}
      value={shown}
      onFocus={(e) => {
        setDraft(String(value));
        e.currentTarget.select();
      }}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
        setDraft(digits);
        commit(digits);
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className={`mx-1 h-9 w-14 rounded-xl border-2 text-center font-bold tabular-nums outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15 disabled:opacity-40 ${
        value > 0 ? "border-brand/50 bg-surface text-fg" : "border-dashed border-subtle/60 bg-surface text-muted"
      } hover:border-brand`}
    />
  );
}
