import type { MixConfig, MixSelection, Product } from "@/types";

/** Soma das unidades escolhidas */
export const mixTotalUnits = (selection: Pick<MixSelection, "quantity">[]) =>
  selection.reduce((sum, s) => sum + s.quantity, 0);

/** O pedido montado fecha em múltiplos de `batch` (ex: 50 = meio cento) */
export const isValidMixTotal = (mix: MixConfig, total: number) =>
  total > 0 && total % mix.batch === 0 && total <= mix.maxUnits;

/** Próximo "fechamento" possível: 30 → 50, 50 → 50, 70 → 100, 130 → 150 */
export const nextMixTarget = (mix: MixConfig, total: number) =>
  Math.max(mix.batch, Math.ceil(total / mix.batch) * mix.batch);

/**
 * Preço por cento e meio cento: 150 = 1 cento + 1 meio cento.
 * Sabores com `extraPerHundred` somam o acréscimo proporcional.
 */
export function mixPrice(mix: MixConfig, selection: MixSelection[]): number {
  const total = mixTotalUnits(selection);
  const hundreds = Math.floor(total / 100);
  const rest = total % 100;
  let price = hundreds * mix.pricePerHundred;
  if (rest > 0) price += Math.ceil(rest / 50) * mix.pricePerHalf;
  for (const s of selection) {
    const extra = mix.flavors.find((f) => f.id === s.flavorId)?.extraPerHundred ?? 0;
    price += (extra * s.quantity) / 100;
  }
  return Math.round(price * 100) / 100;
}

/** 50 → "Meio cento", 100 → "1 cento", 150 → "1 cento e meio", 200 → "2 centos" */
export function centoLabel(total: number): string {
  const hundreds = Math.floor(total / 100);
  const half = total % 100 === 50;
  if (total % 50 !== 0) return `${total} unidades`;
  if (hundreds === 0) return "Meio cento";
  const base = `${hundreds} ${hundreds === 1 ? "cento" : "centos"}`;
  return half ? `${base} e meio` : base;
}

/** Nome do item na sacola/mensagem: "1 cento de fritos", "Meio cento de assados" (ou "1 cento misto" sem itemLabel) */
export function mixItemName(product: Product, selection: MixSelection[]): string {
  const total = mixTotalUnits(selection);
  const label = centoLabel(total);
  if (product.mix?.itemLabel) return `${label} ${product.mix.itemLabel}`;
  const plural = total >= 200;
  const used = selection.filter((s) => s.quantity > 0);
  if (used.length === 1) return `${label} de ${used[0].name.toLowerCase()}`;
  return `${label} ${plural ? "mistos" : "misto"}`;
}

/** Itens "mix" e "pack" só podem ser encomendados */
export const isEncomendaOnly = (product: Product) =>
  product.encomendaOnly ?? (product.kind === "mix" || product.kind === "pack");
