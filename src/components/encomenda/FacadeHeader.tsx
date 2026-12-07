"use client";

import { Clock, Info, MapPin, Star, Wallet } from "lucide-react";
import { useEncomendaStore } from "@/context/StoreContext";
import { StatusBadge, useStoreStatus } from "../StoreHeader";

/**
 * Cabeçalho ilustrado com as cores da fachada (toldo vermelho e letreiro amarelo).
 * Usado quando a loja ainda não tem foto de capa.
 */
export function FacadeHeader({ onOpenAbout }: { onOpenAbout: () => void }) {
  const store = useEncomendaStore();
  const status = useStoreStatus();
  const [first, ...rest] = store.name.split(" ");
  const hasExamplePrices = store.products.some((p) => p.examplePrice);

  return (
    <header>
      <div className="relative bg-brand pt-[env(safe-area-inset-top)] text-brand-fg">
        {/* Toldo listrado */}
        <div
          aria-hidden
          className="h-7 bg-[repeating-linear-gradient(90deg,var(--color-brand)_0_28px,#fff_28px_56px)] shadow-[inset_0_-6px_0_rgba(0,0,0,0.12)]"
        />
        <div
          aria-hidden
          className="h-3 bg-[radial-gradient(circle_at_14px_0,var(--color-brand)_13px,transparent_14px)] bg-[length:28px_12px] bg-repeat-x"
        />

        <div className="mx-auto max-w-6xl px-4 pt-4 pb-8 sm:pb-10">
          {/* Letreiro */}
          <div className="mx-auto w-fit max-w-full -rotate-1 rounded-2xl border-4 border-[color-mix(in_oklab,var(--color-brand)_75%,black)] bg-accent px-6 py-3 text-center shadow-[0_8px_0_rgba(0,0,0,0.18)] sm:px-10">
            <p className="font-display text-sm leading-none font-extrabold tracking-[0.3em] text-brand uppercase sm:text-base">
              {first}
            </p>
            <h1 className="font-display text-[34px] leading-[1.05] font-extrabold text-brand uppercase sm:text-5xl">
              {rest.join(" ")}
            </h1>
          </div>

          <div className="mt-5 flex justify-center">
            <span className="rounded-full bg-white p-0.5 shadow-sm">
              <StatusBadge status={status} />
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-5">
        <p className="mx-auto max-w-xl text-center text-[15px] text-muted">{store.description}</p>

        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:justify-center">
          {store.rating && (
            <Chip>
              <Star className="size-4 fill-accent text-[color-mix(in_oklab,var(--color-accent)_70%,black)]" />
              <strong className="text-fg">{store.rating.value.toLocaleString("pt-BR")}</strong>
              <span className="text-subtle">
                {store.rating.source ? `no ${store.rating.source} ` : ""}({store.rating.count})
              </span>
            </Chip>
          )}
          {store.highlights.map((h) => (
            <Chip key={h}>{h}</Chip>
          ))}
          {store.priceRange && (
            <Chip>
              <Wallet className="size-4 text-brand" />
              {store.priceRange}
            </Chip>
          )}
          <Chip>
            <Clock className="size-4 text-brand" />
            Encomendas com {store.orders.leadTimeHours}h de antecedência
          </Chip>
        </div>

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button
            onClick={onOpenAbout}
            className="flex items-center gap-1.5 rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-brand-fg shadow-md shadow-brand/20 transition hover:brightness-110"
          >
            <Info className="size-4" />
            Como encomendar
          </button>
          {store.mapsUrl && (
            <a
              href={store.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-brand/40 bg-surface px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-brand/5"
            >
              <MapPin className="size-4" />
              Como chegar
            </a>
          )}
        </div>

        {hasExamplePrices && <p className="mt-3 text-center text-xs text-subtle italic">{store.examplePricesNotice}</p>}
      </div>
    </header>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[13px] font-medium text-muted">
      {children}
    </span>
  );
}
