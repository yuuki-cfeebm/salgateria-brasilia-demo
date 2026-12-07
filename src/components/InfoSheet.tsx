"use client";

import { useEffect, useState } from "react";
import { AtSign, Bike, Clock, CreditCard, MapPin, MessageCircle, Navigation, X } from "lucide-react";
import { useDeliveryStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";
import { PAYMENT_LABELS } from "@/lib/order";
import { todayIndex } from "@/lib/storeStatus";
import { Sheet } from "./Sheet";
import { StatusBadge, StoreLogo, useStoreStatus } from "./StoreHeader";

export function InfoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const storeConfig = useDeliveryStore();
  const status = useStoreStatus();
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(todayIndex(storeConfig)), [storeConfig]);

  return (
    <Sheet open={open} onClose={onClose} label="Informações da loja" className="md:w-[min(560px,92vw)]">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <StoreLogo size="sm" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-lg font-bold">{storeConfig.name}</h2>
          <p className="text-xs text-muted">{storeConfig.slogan}</p>
        </div>
        <button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-surface-2 hover:bg-surface-3" aria-label="Fechar">
          <X className="size-5" />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <StatusBadge status={status} />

        <Section icon={MapPin} title="Endereço">
          <p className="text-sm text-muted">{storeConfig.address}</p>
          {storeConfig.mapsUrl && (
            <a
              href={storeConfig.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
            >
              <Navigation className="size-4" /> Abrir no mapa
            </a>
          )}
        </Section>

        <Section icon={Clock} title="Horário de funcionamento">
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {storeConfig.openingHours.map((d, i) => (
              <li
                key={d.label}
                className={`flex justify-between px-4 py-2.5 text-sm ${i === today ? "bg-brand/10 font-semibold text-fg" : "text-muted"}`}
              >
                <span>
                  {d.label}
                  {i === today && <span className="ml-2 text-xs text-brand">hoje</span>}
                </span>
                <span>{"closed" in d ? "Fechado" : `${d.open} – ${d.close}`}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Bike} title="Taxas de entrega">
          <ul className="grid grid-cols-2 gap-2">
            {storeConfig.delivery.neighborhoods.map((n) => (
              <li key={n.id} className="flex justify-between rounded-xl bg-surface-2 px-3 py-2 text-sm">
                <span className="text-muted">{n.name}</span>
                <span className="font-semibold">{formatBRL(n.fee)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-subtle">
            Entrega em {storeConfig.delivery.estimatedTime} · Retirada em {storeConfig.delivery.pickupTime}
          </p>
        </Section>

        <Section icon={CreditCard} title="Formas de pagamento">
          <div className="flex flex-wrap gap-2">
            {storeConfig.paymentMethods.map((p) => (
              <span key={p} className="rounded-full border border-line px-3 py-1.5 text-sm text-muted">
                {PAYMENT_LABELS[p]}
              </span>
            ))}
          </div>
        </Section>

        <Section icon={MessageCircle} title="Contato">
          <div className="flex flex-col gap-2 text-sm">
            <a href={`https://wa.me/${storeConfig.whatsapp}`} target="_blank" rel="noreferrer" className="text-muted hover:text-fg">
              WhatsApp: <span className="font-semibold text-fg">{storeConfig.phoneDisplay}</span>
            </a>
            {storeConfig.instagram && (
              <a
                href={`https://instagram.com/${storeConfig.instagram}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-muted hover:text-fg"
              >
                <AtSign className="size-4" />
                <span className="font-semibold text-fg">{storeConfig.instagram}</span>
              </a>
            )}
          </div>
        </Section>
      </div>
    </Sheet>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof MapPin; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 text-sm font-bold">
        <Icon className="size-4 text-brand" /> {title}
      </h3>
      {children}
    </section>
  );
}
