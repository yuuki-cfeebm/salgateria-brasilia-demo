import type { CartItem, MixSelection, SelectedOption } from "@/types";

export const optionsTotal = (options: SelectedOption[]) =>
  options.reduce((sum, o) => sum + o.price, 0);

export const unitPrice = (item: Pick<CartItem, "basePrice" | "options">) =>
  item.basePrice + optionsTotal(item.options);

export const lineTotal = (item: CartItem) => unitPrice(item) * item.quantity;

export const cartSubtotal = (items: CartItem[]) =>
  items.reduce((sum, i) => sum + lineTotal(i), 0);

export const cartCount = (items: CartItem[]) =>
  items.reduce((sum, i) => sum + i.quantity, 0);

/** Itens com o mesmo produto, opções, sabores e observação são agrupados */
export function makeCartKey(productId: string, options: SelectedOption[], notes: string, mix?: MixSelection[]) {
  const opts = options
    .map((o) => `${o.groupId}:${o.optionId}`)
    .sort()
    .join("|");
  const base = `${productId}__${opts}__${notes.trim().toLowerCase()}`;
  if (!mix?.length) return base;
  const flavors = mix
    .map((m) => `${m.flavorId}:${m.quantity}`)
    .sort()
    .join("|");
  return `${base}__${flavors}`;
}
