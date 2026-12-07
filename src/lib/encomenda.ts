/**
 * Pedido no fluxo de encomenda (salgateria): tipos, totais e a mensagem do WhatsApp.
 */
import type { CartItem, StoreConfig, PaymentMethod } from "@/types";
import { cartSubtotal, lineTotal } from "./cart";
import { formatBRL } from "./format";
import { formatSchedule } from "./schedule";

/** Número do pedido: 4 dígitos aleatórios */
export function generateOrderNumber(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/** Link do WhatsApp com a mensagem (api.whatsapp.com preserva os emojis; wa.me corrompe alguns) */
export function buildWhatsAppUrl(phone: string, message: string) {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}

export type EncomendaOrderType = "encomenda" | "hoje";
export type Fulfillment = "retirada" | "entrega";

export type EncomendaCheckout = {
  orderType: EncomendaOrderType;
  fulfillment: Fulfillment;
  date: string;
  time: string;
  address: string;
  neighborhood: string;
  complement: string;
  customerName: string;
  phone: string;
  notes: string;
  payment: PaymentMethod;
  /** Valor para troco (somente dinheiro). undefined = não precisa de troco */
  changeFor?: number;
};

export const ENCOMENDA_PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pix: "Pix",
  cash: "Dinheiro",
  card: "Cartão na retirada",
};


/** Placeholder ou número incompleto = ainda não configurado */
export const isWhatsAppConfigured = (phone: string) => /^55\d{10,11}$/.test(phone);

export const cartRequiresEncomenda = (items: CartItem[]) => items.some((i) => i.encomendaOnly);

/** (11) 98765-4321 enquanto digita */
export function formatPhoneInput(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const isValidPhone = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 11;
};

/** Mensagem formatada: emojis, divisórias, número do pedido e seções */
export function buildEncomendaMessage(
  config: StoreConfig,
  items: CartItem[],
  data: EncomendaCheckout,
  orderNumber: string,
): string {
  const total = cartSubtotal(items);
  const isDelivery = data.orderType === "encomenda" && data.fulfillment === "entrega";
  const divider = "━━━━━━━━━━━━━━━━";
  const lines: string[] = [];

  lines.push(`🥟 *NOVO PEDIDO — ${config.name}*`);
  lines.push(`🧾 Pedido *#${orderNumber}*`);
  lines.push("");
  lines.push(`👤 *Cliente:* ${data.customerName.trim()}`);
  lines.push(`📞 *Telefone:* ${data.phone.trim()}`);
  if (data.orderType === "encomenda") {
    lines.push(`📅 *Tipo:* Encomenda — ${isDelivery ? "Entrega" : "Retirada no balcão"}`);
    lines.push(`🕑 *${isDelivery ? "Entrega" : "Retirada"}:* ${formatSchedule(data.date, data.time)}`);
  } else {
    lines.push("🏪 *Tipo:* Pedido para hoje — Retirada no balcão");
  }
  lines.push("");
  lines.push(divider);
  lines.push("*ITENS DO PEDIDO*");
  lines.push("");

  for (const item of items) {
    // Centos já trazem a quantidade no nome ("1 cento de fritos"); só repete se pedir mais de um igual
    const qty = item.mix ? (item.quantity > 1 ? `${item.quantity}x ` : "") : `${item.quantity}x `;
    lines.push(`*${qty}${item.name}* — ${formatBRL(lineTotal(item))}`);
    for (const flavor of item.mix ?? []) {
      lines.push(`   ▫️ ${flavor.quantity} ${flavor.name.toLowerCase()}`);
    }
    for (const opt of item.options) {
      const price = opt.price > 0 ? ` (+${formatBRL(opt.price)})` : "";
      lines.push(`   ${opt.price > 0 ? "➕" : "▫️"} ${opt.groupTitle}: ${opt.name}${price}`);
    }
    if (item.notes.trim()) lines.push(`   📝 _Obs: ${item.notes.trim()}_`);
    lines.push("");
  }

  lines.push(divider);
  if (isDelivery) lines.push(`Taxa de entrega: ${config.orders.delivery.feeLabel}`);
  lines.push(`💰 *TOTAL: ${formatBRL(total)}*${isDelivery ? " + entrega" : ""}`);
  lines.push(divider);
  lines.push("");

  if (isDelivery) {
    const complement = data.complement.trim() ? ` — ${data.complement.trim()}` : "";
    lines.push("📍 *Endereço de entrega:*");
    lines.push(`${data.address.trim()}${complement}`);
    lines.push(`${data.neighborhood.trim()} — São Paulo/SP`);
  } else {
    lines.push("📍 *Retirada em:*");
    lines.push(config.address);
  }
  lines.push("");

  const payment = data.payment === "card" && isDelivery ? "Cartão na entrega" : ENCOMENDA_PAYMENT_LABELS[data.payment];
  lines.push(`💳 *Pagamento:* ${payment}`);
  if (data.payment === "cash") {
    if (data.changeFor && data.changeFor > total) {
      lines.push(`💵 Troco para ${formatBRL(data.changeFor)} (troco de ${formatBRL(data.changeFor - total)})`);
    } else {
      lines.push("💵 Não precisa de troco");
    }
  }
  lines.push("_O pagamento é combinado por aqui._");

  if (data.notes.trim()) {
    lines.push("");
    lines.push(`📝 *Observações:* ${data.notes.trim()}`);
  }
  lines.push("");
  lines.push("Obrigado! 🙌");

  return lines.join("\n");
}
