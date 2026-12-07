"use client";

import { useEffect, useState } from "react";
import { Bike, Clock, Flame, Info, Star, Wallet } from "lucide-react";
import { useDeliveryStore, useStore } from "@/context/StoreContext";
import { formatBRL } from "@/lib/format";
import { getStoreStatus, type StoreStatus } from "@/lib/storeStatus";
import { ProductImage } from "./ProductImage";

export function useStoreStatus() {
  const storeConfig = useStore();
  // Calculado só no cliente para evitar divergência de horário entre servidor e navegador
  const [status, setStatus] = useState<StoreStatus | null>(null);
  useEffect(() => {
    const update = () => setStatus(getStoreStatus(storeConfig));
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [storeConfig]);
  return status;
}

export function StoreLogo({ size = "lg" }: { size?: "sm" | "lg" }) {
  const storeConfig = useStore();
  const dims = size === "lg" ? "size-20 sm:size-24 rounded-3xl" : "size-9 rounded-xl";
  if (storeConfig.images.logo) {
    return (
      <ProductImage
        src={storeConfig.images.logo}
        alt={`Logo ${storeConfig.name}`}
        className={`${dims} shrink-0 border border-line`}
        eager
      />
    );
  }
  return (
    <div
      className={`${dims} grid shrink-0 place-items-center bg-linear-to-br from-brand to-[color-mix(in_oklab,var(--color-brand)_60%,#7c2d12)] text-brand-fg shadow-lg shadow-brand/20`}
      aria-hidden
    >
      <Flame className={size === "lg" ? "size-10 sm:size-12" : "size-5"} strokeWidth={2.2} fill="currentColor" fillOpacity={0.25} />
    </div>
  );
}

export function StoreHeader({ onOpenInfo }: { onOpenInfo: () => void }) {
  const storeConfig = useDeliveryStore();
  const status = useStoreStatus();
  const { delivery, rating } = storeConfig;

  return (
    <header className="relative">
      {/* Banner */}
      <div className="relative h-56 overflow-hidden sm:h-72 lg:h-80">
        <ProductImage src={storeConfig.images.banner} alt="" className="size-full scale-105" eager />
        <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/50 to-black/30" />
        <button
          onClick={onOpenInfo}
          className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
          aria-label="Informações da loja"
        >
          <Info className="size-5" />
        </button>
      </div>

      {/* Card de identidade */}
      <div className="relative mx-auto -mt-24 max-w-6xl px-4 sm:-mt-28">
        <div className="flex items-end gap-4">
          <StoreLogo />
          <div className="min-w-0 pb-1">
            <StatusBadge status={status} />
            <h1 className="mt-2 font-display text-[28px] leading-none font-extrabold tracking-tight sm:text-4xl">
              {storeConfig.name}
            </h1>
          </div>
        </div>

        <p className="mt-3 max-w-xl text-sm text-muted sm:text-[15px]">{storeConfig.description}</p>

        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {rating && (
            <Chip>
              <Star className="size-4 fill-brand text-brand" />
              <strong className="text-fg">{rating.value.toLocaleString("pt-BR")}</strong>
              <span className="text-subtle">({rating.count})</span>
            </Chip>
          )}
          <Chip>
            <Clock className="size-4 text-brand" />
            {delivery.estimatedTime}
          </Chip>
          <Chip>
            <Bike className="size-4 text-brand" />
            a partir de {formatBRL(Math.min(...delivery.neighborhoods.map((n) => n.fee)))}
          </Chip>
          <Chip>
            <Wallet className="size-4 text-brand" />
            Mínimo {formatBRL(delivery.minimumOrder)}
          </Chip>
          <button
            onClick={onOpenInfo}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 px-3.5 py-2 text-[13px] font-semibold text-brand transition hover:bg-brand/20"
          >
            <Info className="size-4" />
            Endereço e horários
          </button>
        </div>
      </div>
    </header>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface/80 px-3.5 py-2 text-[13px] font-medium text-muted backdrop-blur">
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: StoreStatus | null }) {
  if (!status) return <span className="inline-block h-6 w-28 animate-pulse rounded-full bg-surface-2" />;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        status.open ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
      }`}
    >
      <span className="relative flex size-2">
        {status.open && <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />}
        <span className={`relative inline-flex size-2 rounded-full ${status.open ? "bg-success" : "bg-danger"}`} />
      </span>
      {status.label}
    </span>
  );
}
