const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 32.9 → "R$ 32,90" (com espaço normal, sem NBSP, para ficar limpo no WhatsApp) */
export function formatBRL(value: number): string {
  return brl.format(value).replace(/ /g, " ");
}

/** "100", "100,50", "R$ 1.000,00" → número. Retorna NaN se inválido. */
export function parseBRL(input: string): number {
  const cleaned = input.replace(/[^\d,.]/g, "");
  if (!cleaned) return NaN;
  const normalized = cleaned.includes(",")
    ? cleaned.replace(/\./g, "").replace(",", ".")
    : cleaned;
  return Number.parseFloat(normalized);
}
