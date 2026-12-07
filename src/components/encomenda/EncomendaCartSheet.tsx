"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  MessageCircle,
  Plus,
  QrCode,
  ShoppingBag,
  Store,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useEncomendaStore } from "@/context/StoreContext";
import { lineTotal } from "@/lib/cart";
import {
  buildEncomendaMessage,
  buildWhatsAppUrl,
  cartRequiresEncomenda,
  ENCOMENDA_PAYMENT_LABELS,
  formatPhoneInput,
  generateOrderNumber,
  isValidPhone,
  isWhatsAppConfigured,
  type EncomendaCheckout,
  type EncomendaOrderType,
  type Fulfillment,
} from "@/lib/encomenda";
import { formatBRL, parseBRL } from "@/lib/format";
import { dateBounds, formatSchedule, slotsFor, validateSchedule } from "@/lib/schedule";
import type { CartItem, PaymentMethod } from "@/types";
import { Field, inputCls, OptionCard, Row } from "../form";
import { ProductImage } from "../ProductImage";
import { QuantityStepper } from "../QuantityStepper";
import { Sheet } from "../Sheet";
import { useStoreStatus } from "../StoreHeader";

type Step = "cart" | "checkout" | "done";
type Sent = { number: string; message: string; url: string | null; summary: string };

export function EncomendaCartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState<Step>("cart");
  const [sent, setSent] = useState<Sent | null>(null);

  // Depois de enviar e fechar, a próxima abertura começa pela sacola
  useEffect(() => {
    if (open || step !== "done") return;
    const t = setTimeout(() => setStep("cart"), 300);
    return () => clearTimeout(t);
  }, [open, step]);

  const title = step === "cart" ? "Sua sacola" : step === "checkout" ? "Finalizar pedido" : sent?.url ? "Pedido montado" : "Mensagem pronta";

  return (
    <Sheet open={open} onClose={onClose} variant="right" label={title}>
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        {step !== "cart" && !(step === "done" && sent?.url) && (
          <button
            onClick={() => setStep(step === "done" ? "checkout" : "cart")}
            className="grid size-9 place-items-center rounded-full bg-surface-2 hover:bg-surface-3"
            aria-label="Voltar"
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
          onSent={(s) => {
            setSent(s);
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

function ItemDetails({ item }: { item: CartItem }) {
  return (
    <>
      {item.mix && (
        <ul className="mt-1 text-xs leading-snug text-muted">
          {item.mix.map((m) => (
            <li key={m.flavorId}>
              • {m.quantity} {m.name.toLowerCase()}
            </li>
          ))}
        </ul>
      )}
      {item.options.length > 0 && (
        <p className="mt-1 text-xs leading-snug text-muted">
          {item.options.map((o) => (o.price > 0 ? `+ ${o.name}` : o.name)).join(" · ")}
        </p>
      )}
      {item.notes && <p className="mt-1 text-xs text-subtle italic">“{item.notes}”</p>}
    </>
  );
}

function CartStep({ onClose, onNext }: { onClose: () => void; onNext: () => void }) {
  const store = useEncomendaStore();
  const { items, subtotal, setQuantity, clear } = useCart();
  const hasExamplePrices = store.products.some((p) => p.examplePrice);

  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-16 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-surface-2">
          <ShoppingBag className="size-9 text-subtle" />
        </div>
        <p className="font-display text-lg font-bold">Sua sacola está vazia</p>
        <p className="text-sm text-muted">Que tal começar montando um cento de salgados?</p>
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
                <p className="leading-tight font-semibold">{item.name}</p>
                <ItemDetails item={item} />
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
        <div className="flex items-center justify-between">
          <span className="text-muted">Subtotal</span>
          <span className="text-xl font-extrabold tabular-nums">{formatBRL(subtotal)}</span>
        </div>
        {hasExamplePrices && <p className="text-xs text-subtle italic">{store.examplePricesNotice}</p>}
        <button
          onClick={onNext}
          className="h-[52px] w-full rounded-full bg-brand font-bold text-brand-fg shadow-lg shadow-brand/25 transition hover:brightness-110 active:scale-[0.98]"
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
  needsChange: boolean;
  changeFor: string;
};

type ErrorKey = keyof FormState;

/** Campos lembrados para o próximo pedido */
const REMEMBERED: (keyof FormState)[] = ["customerName", "phone", "address", "neighborhood", "complement", "fulfillment"];

const PAYMENT_ICONS = { pix: QrCode, card: CreditCard, cash: Banknote } as const;

function CheckoutStep({ onSent }: { onSent: (sent: Sent) => void }) {
  const store = useEncomendaStore();
  const formKey = `checkout:${store.slug}`;
  const { items, subtotal, clear } = useCart();
  const status = useStoreStatus();
  const [now, setNow] = useState(() => new Date());

  const requiresEncomenda = cartRequiresEncomenda(items);
  const deliveryEnabled = store.orders.delivery.enabled;
  // "Pedido para hoje": só itens de unidade/bebidas e com a loja aberta
  const todayBlockedReason = !store.orders.sameDayEnabled
    ? "Indisponível"
    : requiresEncomenda
      ? "Só para salgados por unidade e bebidas"
      : status && !status.open
        ? "Estamos fechados agora"
        : null;

  const [form, setForm] = useState<FormState>(() => ({
    orderType: requiresEncomenda || !store.orders.sameDayEnabled ? "encomenda" : "hoje",
    fulfillment: "retirada",
    date: "",
    time: "",
    address: "",
    neighborhood: "",
    complement: "",
    customerName: "",
    phone: "",
    notes: "",
    payment: store.paymentMethods[0] ?? "pix",
    needsChange: true,
    changeFor: "",
  }));
  const [touched, setTouched] = useState(false);

  // Lembra os dados do cliente para o próximo pedido
  useEffect(() => {
    try {
      const saved = localStorage.getItem(formKey);
      const parsed: unknown = saved ? JSON.parse(saved) : null;
      if (parsed && typeof parsed === "object") {
        const picked: Partial<FormState> = {};
        for (const k of REMEMBERED) {
          const v = (parsed as Record<string, unknown>)[k];
          if (typeof v === "string") Object.assign(picked, { [k]: v });
        }
        if (picked.fulfillment !== "entrega" || !deliveryEnabled) delete picked.fulfillment;
        setForm((f) => ({ ...f, ...picked }));
      }
    } catch {
      /* storage indisponível */
    }
  }, [formKey, deliveryEnabled]);

  // Mantém "agora" atualizado (horários disponíveis mudam com o relógio)
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  const orderType: EncomendaOrderType = form.orderType === "hoje" && todayBlockedReason ? "encomenda" : form.orderType;
  const isEncomenda = orderType === "encomenda";
  const isDelivery = isEncomenda && deliveryEnabled && form.fulfillment === "entrega";

  const bounds = useMemo(() => dateBounds(store, now), [store, now]);
  const slots = useMemo(() => (form.date ? slotsFor(store, form.date, now) : []), [store, form.date, now]);
  const changeValue = parseBRL(form.changeFor);

  const errors = useMemo(() => {
    const e: Partial<Record<ErrorKey, string>> = {};
    if (isEncomenda) Object.assign(e, validateSchedule(store, form.date, form.time, now));
    if (isDelivery) {
      if (form.address.trim().length < 4) e.address = "Informe rua e número";
      if (form.neighborhood.trim().length < 2) e.neighborhood = "Informe o bairro";
    }
    if (form.customerName.trim().length < 2) e.customerName = "Informe seu nome";
    if (!isValidPhone(form.phone)) e.phone = "Informe um telefone com DDD";
    if (form.payment === "cash" && form.needsChange) {
      if (Number.isNaN(changeValue)) e.changeFor = "Informe o valor";
      else if (changeValue <= subtotal) e.changeFor = `Precisa ser maior que ${formatBRL(subtotal)}`;
    }
    return e;
  }, [form, isEncomenda, isDelivery, store, now, changeValue, subtotal]);

  const err = (k: ErrorKey) => (touched ? errors[k] : undefined);

  const submit = () => {
    setTouched(true);
    setNow(new Date());
    if (Object.keys(errors).length) {
      requestAnimationFrame(() =>
        document.querySelector("[data-error='true']")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      );
      return;
    }

    const data: EncomendaCheckout = {
      orderType,
      fulfillment: isDelivery ? "entrega" : "retirada",
      date: form.date,
      time: form.time,
      address: form.address,
      neighborhood: form.neighborhood,
      complement: form.complement,
      customerName: form.customerName,
      phone: form.phone,
      notes: form.notes,
      payment: form.payment,
      changeFor: form.payment === "cash" && form.needsChange ? changeValue : undefined,
    };
    const number = generateOrderNumber();
    const message = buildEncomendaMessage(store, items, data, number);
    const summary = isEncomenda
      ? `${isDelivery ? "Entrega" : "Retirada"}: ${formatSchedule(form.date, form.time)}`
      : "Retirada: hoje, no balcão";

    try {
      const remembered = Object.fromEntries(REMEMBERED.map((k) => [k, form[k]]));
      localStorage.setItem(formKey, JSON.stringify(remembered));
    } catch {
      /* ignora */
    }

    if (!isWhatsAppConfigured(store.whatsapp)) {
      // Protótipo sem número: mostra a mensagem pronta para copiar e mantém a sacola
      onSent({ number, message, url: null, summary });
      return;
    }

    const url = buildWhatsAppUrl(store.whatsapp, message);
    const win = window.open(url, "_blank");
    if (!win) window.location.href = url; // navegadores in-app (Instagram) bloqueiam pop-ups
    clear();
    onSent({ number, message, url, summary });
  };

  return (
    <>
      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {/* Tipo de pedido (some quando "Pedido para hoje" está desligado na config) */}
        {store.orders.sameDayEnabled && (
          <div>
            <p className="mb-2 text-sm font-bold">Tipo de pedido</p>
            <div className="grid grid-cols-2 gap-2">
              <OptionCard active={isEncomenda} onClick={() => set("orderType", "encomenda")}>
                <CalendarDays className="size-5" />
                <span className="text-sm font-bold">Encomenda</span>
                <span className="text-xs opacity-70">Escolha data e horário</span>
              </OptionCard>
              <OptionCard active={!isEncomenda} onClick={() => !todayBlockedReason && set("orderType", "hoje")} disabled={!!todayBlockedReason}>
                <Zap className="size-5" />
                <span className="text-sm font-bold">Pedido para hoje</span>
                <span className="text-xs opacity-70">{todayBlockedReason ?? "Retirada no balcão"}</span>
              </OptionCard>
            </div>
          </div>
        )}

        {isEncomenda ? (
          <div className="space-y-4">
            {deliveryEnabled && (
              <div className="grid grid-cols-2 gap-2">
                <OptionCard active={!isDelivery} onClick={() => set("fulfillment", "retirada")}>
                  <Store className="size-5" />
                  <span className="text-sm font-bold">Retirada</span>
                  <span className="text-xs opacity-70">No balcão</span>
                </OptionCard>
                <OptionCard active={isDelivery} onClick={() => set("fulfillment", "entrega")}>
                  <Truck className="size-5" />
                  <span className="text-sm font-bold">Entrega</span>
                  <span className="text-xs opacity-70">Taxa a combinar</span>
                </OptionCard>
              </div>
            )}

            <div className="grid grid-cols-[1fr_120px] gap-3">
              <Field label={isDelivery ? "Data da entrega" : "Data da retirada"} error={err("date")}>
                <input
                  type="date"
                  value={form.date}
                  min={bounds.min}
                  max={bounds.max}
                  onChange={(e) => {
                    const date = e.target.value;
                    setForm((f) => ({ ...f, date, time: slotsFor(store, date, now).includes(f.time) ? f.time : "" }));
                  }}
                  className={inputCls(!!err("date"))}
                />
              </Field>
              <Field label="Horário" error={err("time")}>
                <select
                  value={form.time}
                  onChange={(e) => set("time", e.target.value)}
                  disabled={!slots.length}
                  className={`${inputCls(!!err("time"))} disabled:opacity-50`}
                >
                  <option value="">{form.date ? (slots.length ? "Escolha" : "—") : "Data?"}</option>
                  {slots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <p className="-mt-2 flex items-start gap-1.5 text-xs text-subtle">
              <Clock className="mt-px size-3.5 shrink-0" />
              Mínimo de {store.orders.leadTimeHours}h de antecedência, dentro do horário de funcionamento
              {store.openingHours.some((d) => "closed" in d)
                ? ` (fechado ${store.openingHours
                    .filter((d) => "closed" in d)
                    .map((d) => d.label.toLowerCase())
                    .join(", ")})`
                : ""}
              .
            </p>

            {isDelivery && (
              <div className="space-y-3">
                <Field label="Endereço de entrega" error={err("address")}>
                  <input
                    value={form.address}
                    onChange={(e) => set("address", e.target.value)}
                    placeholder="Rua e número"
                    autoComplete="address-line1"
                    className={inputCls(!!err("address"))}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Bairro" error={err("neighborhood")}>
                    <input
                      value={form.neighborhood}
                      onChange={(e) => set("neighborhood", e.target.value)}
                      placeholder="Bairro"
                      className={inputCls(!!err("neighborhood"))}
                    />
                  </Field>
                  <Field label="Complemento">
                    <input
                      value={form.complement}
                      onChange={(e) => set("complement", e.target.value)}
                      placeholder="Apto, referência…"
                      autoComplete="address-line2"
                      className={inputCls(false)}
                    />
                  </Field>
                </div>
                <p className="text-xs text-subtle">Taxa de entrega {store.orders.delivery.feeLabel}.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-3 rounded-2xl border border-line bg-surface-2 p-4">
            <Store className="mt-0.5 size-5 shrink-0 text-brand" />
            <div>
              <p className="text-sm font-bold">Retire hoje no balcão</p>
              <p className="text-sm text-muted">{store.address}</p>
            </div>
          </div>
        )}

        {/* Cliente */}
        <div className="space-y-3">
          <Field label="Seu nome" error={err("customerName")}>
            <input
              value={form.customerName}
              onChange={(e) => set("customerName", e.target.value)}
              placeholder="Como podemos te chamar?"
              autoComplete="name"
              className={inputCls(!!err("customerName"))}
            />
          </Field>
          <Field label="Telefone (WhatsApp)" error={err("phone")}>
            <input
              value={form.phone}
              onChange={(e) => set("phone", formatPhoneInput(e.target.value))}
              placeholder="(11) 98765-4321"
              inputMode="tel"
              autoComplete="tel-national"
              className={inputCls(!!err("phone"))}
            />
          </Field>
          <Field label="Observações (opcional)">
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value.slice(0, 280))}
              rows={2}
              placeholder="Ex.: sem pimenta, bem sequinho, é para aniversário…"
              className="w-full resize-none rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[15px] text-fg placeholder:text-subtle outline-none transition focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
            />
          </Field>
        </div>

        {/* Pagamento */}
        <div>
          <p className="mb-2 text-sm font-bold">Forma de pagamento</p>
          <div className="grid grid-cols-3 gap-2">
            {store.paymentMethods.map((p) => {
              const Icon = PAYMENT_ICONS[p];
              return (
                <OptionCard key={p} active={form.payment === p} onClick={() => set("payment", p)}>
                  <Icon className="size-5" />
                  <span className="text-xs leading-tight font-bold">
                    {p === "card" && isDelivery ? "Cartão na entrega" : ENCOMENDA_PAYMENT_LABELS[p]}
                  </span>
                </OptionCard>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-subtle">Nada é cobrado aqui. O pagamento é combinado com a loja pelo WhatsApp.</p>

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
                </Field>
              )}
            </div>
          )}
        </div>

        {/* Resumo */}
        <div className="space-y-2 rounded-2xl bg-surface-2 p-4 text-sm">
          <Row label={`Subtotal (${items.reduce((s, i) => s + i.quantity, 0)} itens)`} value={formatBRL(subtotal)} />
          {isDelivery && <Row label="Taxa de entrega" value="a combinar" />}
          <div className="flex items-center justify-between border-t border-line pt-2">
            <span className="font-bold">Total{isDelivery ? " + entrega" : ""}</span>
            <span className="text-xl font-extrabold text-brand tabular-nums">{formatBRL(subtotal)}</span>
          </div>
          {store.products.some((p) => p.examplePrice) && <p className="text-xs text-subtle italic">{store.examplePricesNotice}</p>}
        </div>
      </div>

      <div className="border-t border-line bg-surface px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          onClick={submit}
          className="flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-base font-bold text-[#06210f] shadow-lg shadow-[#25D366]/20 transition hover:brightness-110 active:scale-[0.98]"
        >
          <MessageCircle className="size-5" fill="currentColor" fillOpacity={0.15} />
          Enviar pedido no WhatsApp
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa 3 — Confirmação                                               */
/* ------------------------------------------------------------------ */

function DoneStep({ sent, onClose }: { sent: Sent; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sent.message);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = sent.message;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!sent.url) {
    // WhatsApp da loja ainda não configurado (protótipo)
    return (
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <div className="rounded-2xl border border-accent bg-accent/25 p-4 text-sm">
          <p className="font-bold">O WhatsApp de pedidos da loja ainda não foi configurado.</p>
          <p className="mt-1 text-muted">Esta é a mensagem que a loja vai receber. Você pode copiar e enviar por outro canal.</p>
        </div>
        <pre className="rounded-2xl border border-line bg-surface-2 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap">
          {sent.message}
        </pre>
        <button
          onClick={copy}
          className={`flex h-12 items-center justify-center gap-2 rounded-full font-bold transition ${
            copied ? "bg-success text-white" : "bg-brand text-brand-fg hover:brightness-110"
          }`}
        >
          {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
          {copied ? "Copiado!" : "Copiar mensagem"}
        </button>
        <button onClick={onClose} className="text-sm font-semibold text-brand hover:underline">
          Voltar ao cardápio
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 py-16 text-center">
      <div className="grid size-20 animate-pop place-items-center rounded-full bg-success/15">
        <CheckCircle2 className="size-10 text-success" />
      </div>
      <div>
        <p className="text-sm text-muted">Pedido</p>
        <p className="font-display text-4xl font-extrabold">#{sent.number}</p>
      </div>
      <p className="font-display text-xl font-bold">{sent.summary}</p>
      <p className="max-w-xs text-sm text-muted">
        Seu pedido foi montado no WhatsApp. É só tocar em <strong className="text-fg">enviar</strong> na conversa. A loja
        confirma o pedido por lá.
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
