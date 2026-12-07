"use client";

import { useEffect, useState } from "react";
import { AtSign, CalendarClock, Clock, CreditCard, Info, MapPin, Navigation, Phone, Store } from "lucide-react";
import { useEncomendaStore } from "@/context/StoreContext";
import { ENCOMENDA_PAYMENT_LABELS } from "@/lib/encomenda";
import { todayIndex } from "@/lib/storeStatus";

/** Seção "Sobre / Como encomendar": passo a passo, endereço, horário, telefones */
export function AboutSection({ id }: { id: string }) {
  const store = useEncomendaStore();
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(todayIndex(store)), [store]);

  const closedDays = store.openingHours.filter((d) => "closed" in d).map((d) => d.label.toLowerCase());

  return (
    <section id={id} className="scroll-mt-36 pt-12">
      <h2 className="font-display text-2xl font-extrabold tracking-tight">Como encomendar</h2>
      <p className="text-sm text-muted">Simples, rápido e sem cadastro</p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <ol className="space-y-3">
            {store.orders.howTo.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent font-display text-sm font-extrabold text-accent-fg">
                  {i + 1}
                </span>
                <span className="pt-0.5 text-[15px]">{step}</span>
              </li>
            ))}
          </ol>
          <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm text-muted">
            <li className="flex gap-2">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-brand" />
              Encomendas com no mínimo {store.orders.leadTimeHours}h de antecedência
              {closedDays.length ? ` (não abrimos ${closedDays.join(", ")})` : ""}.
            </li>
            <li className="flex gap-2">
              <Store className="mt-0.5 size-4 shrink-0 text-brand" />
              Retirada no balcão
              {store.orders.delivery.enabled ? ` ou entrega (taxa ${store.orders.delivery.feeLabel})` : ""}.
            </li>
            {store.products.some((p) => p.orderable === false) && store.texts?.notOrderableNotice && (
              <li className="flex gap-2">
                <Info className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>
                  <strong className="text-fg">Avulsos e bebidas:</strong> {store.texts.notOrderableNotice}
                </span>
              </li>
            )}
            <li className="flex gap-2">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-brand" />
              {store.paymentMethods.map((p) => ENCOMENDA_PAYMENT_LABELS[p]).join(", ")}. Pagamento combinado com a loja.
            </li>
          </ul>
        </Card>

        <div className="space-y-4">
          <Card>
            <Title icon={MapPin}>Endereço</Title>
            <p className="text-[15px]">{store.address}</p>
            <p className="mt-1 text-sm text-muted">{store.highlights.slice(1).join(" · ")}</p>
            {store.mapsUrl && (
              <a
                href={store.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3.5 py-2 text-sm font-bold text-brand hover:bg-brand/15"
              >
                <Navigation className="size-4" /> Abrir no Google Maps
              </a>
            )}
          </Card>

          <Card>
            <Title icon={Phone}>Telefones</Title>
            <div className="flex flex-wrap gap-2">
              {store.phones.map((p) => (
                <a
                  key={p.tel}
                  href={`tel:${p.tel}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3.5 py-2 text-[15px] font-bold hover:border-brand/50"
                >
                  <Phone className="size-4 text-brand" /> {p.display}
                </a>
              ))}
            </div>
            {store.instagram && (
              <a
                href={`https://instagram.com/${store.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
              >
                <AtSign className="size-4" />
                <span className="font-semibold text-fg">{store.instagram}</span>
              </a>
            )}
          </Card>
        </div>

        <Card className="md:col-span-2">
          <Title icon={Clock}>Horário de funcionamento</Title>
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {store.openingHours.map((d, i) => (
              <li
                key={d.label}
                className={`flex justify-between border-b border-line/70 py-2 text-sm ${i === today ? "font-bold text-fg" : "text-muted"}`}
              >
                <span>
                  {d.label}
                  {i === today && <span className="ml-2 text-xs text-brand">hoje</span>}
                </span>
                <span>{"closed" in d ? "Fechado" : `${d.open} – ${d.close}`}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-line bg-surface p-5 ${className}`}>{children}</div>;
}

function Title({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <h3 className="mb-2 flex items-center gap-2 text-sm font-bold">
      <Icon className="size-4 text-brand" /> {children}
    </h3>
  );
}
