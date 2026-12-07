import type { CartItem, DeliveryStoreConfig, Neighborhood, PaymentMethod } from "@/types";
import { cartSubtotal, lineTotal } from "./cart";
import { formatBRL } from "./format";

export type OrderType = "delivery" | "pickup";

export type CheckoutData = {
  customerName: string;
  orderType: OrderType;
  neighborhood?: Neighborhood;
  street: string;
  number: string;
  complement: string;
  payment: PaymentMethod;
  /** Valor para troco (somente dinheiro). undefined = não precisa de troco */
  changeFor?: number;
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pix: "Pix",
  card: "Cartão na entrega",
  cash: "Dinheiro",
};

export function generateOrderNumber(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function orderTotals(items: CartItem[], data: Pick<CheckoutData, "orderType" | "neighborhood">) {
  const subtotal = cartSubtotal(items);
  const deliveryFee = data.orderType === "delivery" ? data.neighborhood?.fee ?? 0 : 0;
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}

export function buildWhatsAppMessage(
  config: DeliveryStoreConfig,
  items: CartItem[],
  data: CheckoutData,
  orderNumber: string,
): string {
  const { subtotal, deliveryFee, total } = orderTotals(items, data);
  const divider = "━━━━━━━━━━━━━━━━";
  const lines: string[] = [];

  lines.push(`🍔 *NOVO PEDIDO — ${config.name}*`);
  lines.push(`🧾 Pedido *#${orderNumber}*`);
  lines.push("");
  lines.push(`👤 *Cliente:* ${data.customerName.trim()}`);
  lines.push(
    data.orderType === "delivery"
      ? `🛵 *Tipo:* Entrega (${config.delivery.estimatedTime})`
      : `🏪 *Tipo:* Retirada no balcão (${config.delivery.pickupTime})`,
  );
  lines.push("");
  lines.push(divider);
  lines.push("*ITENS DO PEDIDO*");
  lines.push("");

  for (const item of items) {
    lines.push(`*${item.quantity}x ${item.name}* — ${formatBRL(lineTotal(item))}`);
    for (const opt of item.options) {
      const price = opt.price > 0 ? ` (+${formatBRL(opt.price)})` : "";
      const icon = opt.price > 0 ? "➕" : "▫️";
      lines.push(`   ${icon} ${opt.groupTitle}: ${opt.name}${price}`);
    }
    if (item.notes.trim()) lines.push(`   📝 _Obs: ${item.notes.trim()}_`);
    lines.push("");
  }

  lines.push(divider);
  lines.push(`Subtotal: ${formatBRL(subtotal)}`);
  if (data.orderType === "delivery") {
    lines.push(`Taxa de entrega (${data.neighborhood?.name}): ${formatBRL(deliveryFee)}`);
  }
  lines.push(`💰 *TOTAL: ${formatBRL(total)}*`);
  lines.push(divider);
  lines.push("");

  if (data.orderType === "delivery") {
    const complement = data.complement.trim() ? ` — ${data.complement.trim()}` : "";
    lines.push("📍 *Endereço de entrega:*");
    lines.push(`${data.street.trim()}, ${data.number.trim()}${complement}`);
    lines.push(`${data.neighborhood?.name} — São Paulo/SP`);
  } else {
    lines.push("📍 *Retirada em:*");
    lines.push(config.address);
  }
  lines.push("");

  lines.push(`💳 *Pagamento:* ${PAYMENT_LABELS[data.payment]}`);
  if (data.payment === "pix") {
    lines.push(`🔑 Chave Pix (${config.pix.keyType}): ${config.pix.key}`);
    lines.push("_Vou enviar o comprovante por aqui._");
  }
  if (data.payment === "cash") {
    if (data.changeFor && data.changeFor > total) {
      lines.push(`💵 Troco para ${formatBRL(data.changeFor)} (levar ${formatBRL(data.changeFor - total)})`);
    } else {
      lines.push("💵 Não precisa de troco");
    }
  }
  lines.push("");
  lines.push("Obrigado! 🙌");

  return lines.join("\n");
}

/**
 * Usa api.whatsapp.com direto (e não wa.me): o redirecionamento do wa.me
 * re-codifica a URL e corrompe emojis fora do BMP (🍔, 🧾, 👤…) em "�".
 */
export function buildWhatsAppUrl(phone: string, message: string) {
  return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}
