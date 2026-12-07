"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Bike,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  MessageCircle,
  Plus,
  QrCode,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useDeliveryStore } from "@/context/StoreContext";
import { lineTotal } from "@/lib/cart";
import { formatBRL, parseBRL } from "@/lib/format";
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  generateOrderNumber,
  orderTotals,
  PAYMENT_LABELS,
  type OrderType,
} from "@/lib/order";
import type { PaymentMethod } from "@/types";
import { Field, inputCls, OptionCard, Row } from "./form";
import { ProductImage } from "./ProductImage";
import { QuantityStepper } from "./QuantityStepper";
import { Sheet } from "./Sheet";

type Step = "cart" | "checkout" | "done";

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState<Step>("cart");
  const [sent, setSent] = useState<{ number: string; url: string } | null>(null);

  // Depois de enviar e fechar, a próxima abertura começa pela sacola
  useEffect(() => {
    if (open || step !== "done") return;
    const t = setTimeout(() => setStep("cart"), 300);
    return () => clearTimeout(t);
  }, [open, step]);

  const title = step === "cart" ? "Sua sacola" : step === "checkout" ? "Finalizar pedido" : "Pedido enviado";

  return (
    <Sheet open={open} onClose={onClose} variant="right" label={title}>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        {step === "checkout" && (
          <button
            onClick={() => setStep("cart")}
            className="grid size-9 place-items-center rounded-full bg-surface-2 hover:bg-surface-3"
            aria-label="Voltar para a sacola"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}
        <h2 className="flex-1 font-display text-xl font-bold">{title}</h2>
        <button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-surface-2 hover:bg-surface-3" aria-label="Fechar">
          <X className="size-5" />
        </button>
      </div>

      {step === "cart" && <CartStep onClose={onClose} onNext={() => setStep("checkout")} />}
      {step === "checkout" && (
        <CheckoutStep
          onSent={(number, url) => {
            setSent({ number, url });
            setStep("done");
          }}
        />
      )}
      {step === "done" && sent && <DoneStep sent={sent} onClose={onClose} />}
    </Sheet>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa 1 — Sacola                                                    */
/* ------------------------------------------------------------------ */

function CartStep({ onClose, onNext }: { onClose: () => void; onNext: () => void }) {
  const storeConfig = useDeliveryStore();
  const { items, subtotal, setQuantity, clear } = useCart();
  const min = storeConfig.delivery.minimumOrder;
  const missing = Math.max(0, min - subtotal);

  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-16 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-surface-2">
          <ShoppingBag className="size-9 text-subtle" />
        </div>
        <p className="font-display text-lg font-bold">Sua sacola está vazia</p>
        <p className="text-sm text-muted">Que tal começar por um dos nossos burgers artesanais?</p>
        <button onClick={onClose} className="mt-2 rounded-full bg-brand px-6 py-3 font-bold text-brand-fg">
          Ver cardápio
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.key} className="flex gap-3 rounded-2xl border border-line/60 bg-surface-2/50 p-3">
              <ProductImage src={item.image} alt={item.name} className="size-16 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-tight">{item.name}</p>
                {item.options.length > 0 && (
                  <p className="mt-1 text-xs leading-snug text-muted">
                    {item.options.map((o) => (o.price > 0 ? `+ ${o.name}` : o.name)).join(" · ")}
                  </p>
                )}
                {item.notes && <p className="mt-1 text-xs text-subtle italic">“{item.notes}”</p>}
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="font-bold text-brand tabular-nums">{formatBRL(lineTotal(item))}</span>
                  <QuantityStepper size="sm" value={item.quantity} onChange={(v) => setQuantity(item.key, v)} allowRemove />
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between">
          <button onClick={onClose} className="flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            <Plus className="size-4" /> Adicionar mais itens
          </button>
          <button onClick={clear} className="text-sm text-subtle hover:text-danger">
            Limpar sacola
          </button>
        </div>
      </div>

      <div className="space-y-3 border-t border-line bg-surface px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {missing > 0 && (
          <div>
            <p className="text-xs text-muted">
              Faltam <strong className="text-fg">{formatBRL(missing)}</strong> para o pedido mínimo de {formatBRL(min)}
            </p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.min(100, (subtotal / min) * 100)}%` }} />
            </div>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-muted">Subtotal</span>
          <span className="text-xl font-extrabold tabular-nums">{formatBRL(subtotal)}</span>
        </div>
        <button
          onClick={onNext}
          disabled={missing > 0}
          className="h-[52px] w-full rounded-full bg-brand font-bold text-brand-fg shadow-lg shadow-brand/25 transition hover:brightness-110 active:scale-[0.98] disabled:bg-surface-3 disabled:text-subtle disabled:shadow-none"
        >
          Continuar
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa 2 — Checkout                                                  */
/* ------------------------------------------------------------------ */

type FormState = {
  customerName: string;
  orderType: OrderType;
  neighborhoodId: string;
  street: string;
  number: string;
  complement: string;
  payment: PaymentMethod;
  needsChange: boolean;
  changeFor: string;
};

const initialForm = (paymentMethods: PaymentMethod[]): FormState => ({
  customerName: "",
  orderType: "delivery",
  neighborhoodId: "",
  street: "",
  number: "",
  complement: "",
  payment: paymentMethods[0] ?? "pix",
  needsChange: true,
  changeFor: "",
});

const PAYMENT_ICONS = { pix: QrCode, card: CreditCard, cash: Banknote } as const;

function CheckoutStep({ onSent }: { onSent: (number: string, url: string) => void }) {
  const storeConfig = useDeliveryStore();
  const FORM_KEY = `checkout:${storeConfig.slug}`;
  const { items, clear } = useCart();
  const [form, setForm] = useState<FormState>(() => initialForm(storeConfig.paymentMethods));
  const [touched, setTouched] = useState(false);
  const [copied, setCopied] = useState(false);

  // Lembra os dados do cliente para o próximo pedido
  useEffect(() => {
    try {
      const saved = localStorage.getItem(FORM_KEY);
      if (saved) setForm((f) => ({ ...f, ...JSON.parse(saved) }));
    } catch {}
  }, [FORM_KEY]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const neighborhood = storeConfig.delivery.neighborhoods.find((n) => n.id === form.neighborhoodId);
  const { subtotal, deliveryFee, total } = orderTotals(items, { orderType: form.orderType, neighborhood });
  const changeValue = parseBRL(form.changeFor);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (form.customerName.trim().length < 2) e.customerName = "Informe seu nome";
    if (form.orderType === "delivery") {
      if (!neighborhood) e.neighborhoodId = "Selecione o bairro";
      if (!form.street.trim()) e.street = "Informe a rua";
      if (!form.number.trim()) e.number = "Nº";
    }
    if (form.payment === "cash" && form.needsChange) {
      if (Number.isNaN(changeValue)) e.changeFor = "Informe o valor";
      else if (changeValue <= total) e.changeFor = `Precisa ser maior que ${formatBRL(total)}`;
    }
    return e;
  }, [form, neighborhood, changeValue, total]);

  const err = (k: keyof FormState) => (touched ? errors[k] : undefined);

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(storeConfig.pix.key);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = storeConfig.pix.key;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submit = () => {
    setTouched(true);
    if (Object.keys(errors).length) {
      document.querySelector("[data-error='true']")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const orderNumber = generateOrderNumber();
    const message = buildWhatsAppMessage(
      storeConfig,
      items,
      {
        customerName: form.customerName,
        orderType: form.orderType,
        neighborhood,
        street: form.street,
        number: form.number,
        complement: form.complement,
        payment: form.payment,
        changeFor: form.payment === "cash" && form.needsChange ? changeValue : undefined,
      },
      orderNumber,
    );
    const url = buildWhatsAppUrl(storeConfig.whatsapp, message);

    try {
      const { customerName, orderType, neighborhoodId, street, number, complement } = form;
      localStorage.setItem(FORM_KEY, JSON.stringify({ customerName, orderType, neighborhoodId, street, number, complement }));
    } catch {}

    const win = window.open(url, "_blank");
    if (!win) window.location.href = url; // navegadores in-app (Instagram) bloqueiam pop-ups
    clear();
    onSent(orderNumber, url);
  };

  return (
    <>
      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {/* Nome */}
        <Field label="Seu nome" error={err("customerName")}>
          <input
            value={form.customerName}
            onChange={(e) => set("customerName", e.target.value)}
            placeholder="Como podemos te chamar?"
            autoComplete="name"
            className={inputCls(!!err("customerName"))}
          />
        </Field>

        {/* Tipo de pedido */}
        <div>
          <p className="mb-2 text-sm font-bold">Como você quer receber?</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "delivery", label: "Entrega", hint: storeConfig.delivery.estimatedTime, icon: Bike },
                { id: "pickup", label: "Retirada no balcão", hint: storeConfig.delivery.pickupTime, icon: Store },
              ] as const
            ).map((opt) => (
              <OptionCard key={opt.id} active={form.orderType === opt.id} onClick={() => set("orderType", opt.id)}>
                <opt.icon className="size-5" />
                <span className="text-sm font-bold">{opt.label}</span>
                <span className="text-xs opacity-70">{opt.hint}</span>
              </OptionCard>
            ))}
          </div>
        </div>

        {form.orderType === "delivery" ? (
          <div className="space-y-3">
            <Field label="Bairro" error={err("neighborhoodId")}>
              <select
                value={form.neighborhoodId}
                onChange={(e) => set("neighborhoodId", e.target.value)}
                className={`${inputCls(!!err("neighborhoodId"))} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20fill%3D%22none%22%20stroke%3D%22%23a1a1aa%22%20stroke-width%3D%222%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E")] bg-[length:20px] bg-[right_1rem_center] bg-no-repeat pr-10`}
              >
                <option value="" disabled>
                  Selecione seu bairro
                </option>
                {storeConfig.delivery.neighborhoods.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} — {formatBRL(n.fee)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-[1fr_96px] gap-3">
              <Field label="Rua" error={err("street")}>
                <input
                  value={form.street}
                  onChange={(e) => set("street", e.target.value)}
                  placeholder="Rua / Avenida"
                  autoComplete="address-line1"
                  className={inputCls(!!err("street"))}
                />
              </Field>
              <Field label="Número" error={err("number")}>
                <input
                  value={form.number}
                  onChange={(e) => set("number", e.target.value)}
                  placeholder="123"
                  inputMode="numeric"
                  className={inputCls(!!err("number"))}
                />
              </Field>
            </div>
            <Field label="Complemento (opcional)">
              <input
                value={form.complement}
                onChange={(e) => set("complement", e.target.value)}
                placeholder="Apto, bloco, ponto de referência…"
                autoComplete="address-line2"
                className={inputCls(false)}
              />
            </Field>
          </div>
        ) : (
          <div className="flex gap-3 rounded-2xl border border-line bg-surface-2 p-4">
            <Store className="mt-0.5 size-5 shrink-0 text-brand" />
            <div>
              <p className="text-sm font-bold">Retire em</p>
              <p className="text-sm text-muted">{storeConfig.address}</p>
            </div>
          </div>
        )}

        {/* Pagamento */}
        <div>
          <p className="mb-2 text-sm font-bold">Forma de pagamento</p>
          <div className="grid grid-cols-3 gap-2">
            {storeConfig.paymentMethods.map((p) => {
              const Icon = PAYMENT_ICONS[p];
              return (
                <OptionCard key={p} active={form.payment === p} onClick={() => set("payment", p)}>
                  <Icon className="size-5" />
                  <span className="text-xs leading-tight font-bold">{PAYMENT_LABELS[p]}</span>
                </OptionCard>
              );
            })}
          </div>

          {form.payment === "pix" && (
            <div className="mt-3 rounded-2xl border border-brand/30 bg-brand/5 p-4">
              <p className="text-xs text-muted">
                Chave Pix ({storeConfig.pix.keyType}) · {storeConfig.pix.holder}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-xl bg-bg px-3 py-2.5 font-mono text-sm">{storeConfig.pix.key}</code>
                <button
                  onClick={copyPix}
                  className={`flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-sm font-bold transition ${
                    copied ? "bg-success text-black" : "bg-brand text-brand-fg hover:brightness-110"
                  }`}
                >
                  {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  {copied ? "Copiado!" : "Copiar"}
                </button>
              </div>
              <p className="mt-2 text-xs text-subtle">Pague {formatBRL(total)} e envie o comprovante na conversa do WhatsApp.</p>
            </div>
          )}

          {form.payment === "cash" && (
            <div className="mt-3 space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={!form.needsChange}
                  onChange={(e) => set("needsChange", !e.target.checked)}
                  className="size-5 accent-[var(--color-brand)]"
                />
                Não preciso de troco
              </label>
              {form.needsChange && (
                <Field label="Troco para quanto?" error={err("changeFor")}>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-subtle">R$</span>
                    <input
                      value={form.changeFor}
                      onChange={(e) => set("changeFor", e.target.value.replace(/[^\d,.]/g, ""))}
                      placeholder="100,00"
                      inputMode="decimal"
                      className={`${inputCls(!!err("changeFor"))} pl-11`}
                    />
                  </div>
                  {!Number.isNaN(changeValue) && changeValue > total && (
                    <p className="mt-1.5 text-xs text-success">Troco de {formatBRL(changeValue - total)}</p>
                  )}
                </Field>
              )}
            </div>
          )}
        </div>

        {/* Resumo */}
        <div className="space-y-2 rounded-2xl bg-surface-2 p-4 text-sm">
          <Row label={`Subtotal (${items.reduce((s, i) => s + i.quantity, 0)} itens)`} value={formatBRL(subtotal)} />
          {form.orderType === "delivery" && (
            <Row
              label={`Taxa de entrega${neighborhood ? ` · ${neighborhood.name}` : ""}`}
              value={neighborhood ? formatBRL(deliveryFee) : "—"}
            />
          )}
          <div className="flex items-center justify-between border-t border-line pt-2">
            <span className="font-bold">Total</span>
            <span className="text-xl font-extrabold text-brand tabular-nums">{formatBRL(total)}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-surface px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          onClick={submit}
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-base font-bold text-[#06210f] shadow-lg shadow-[#25D366]/20 transition hover:brightness-110 active:scale-[0.98]"
        >
          <MessageCircle className="size-5" fill="currentColor" fillOpacity={0.15} />
          Enviar Pedido no WhatsApp
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa 3 — Confirmação                                               */
/* ------------------------------------------------------------------ */

function DoneStep({ sent, onClose }: { sent: { number: string; url: string }; onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 py-16 text-center">
      <div className="grid size-20 animate-pop place-items-center rounded-full bg-success/15">
        <CheckCircle2 className="size-10 text-success" />
      </div>
      <div>
        <p className="text-sm text-muted">Pedido</p>
        <p className="font-display text-4xl font-extrabold">#{sent.number}</p>
      </div>
      <p className="max-w-xs text-sm text-muted">
        Seu pedido foi montado no WhatsApp. É só tocar em <strong className="text-fg">enviar</strong> na conversa para confirmar com a loja.
      </p>
      <a
        href={sent.url}
        target="_blank"
        rel="noreferrer"
        className="mt-2 flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-bold text-[#06210f]"
      >
        <MessageCircle className="size-5" /> Abrir WhatsApp novamente
      </a>
      <button onClick={onClose} className="text-sm font-semibold text-brand hover:underline">
        Voltar ao cardápio
      </button>
    </div>
  );
}
