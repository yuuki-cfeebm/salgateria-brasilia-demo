"use client";

import { createContext, useContext, type ReactNode } from "react";
import { stores, type StoreKey } from "@/stores";
import type { DeliveryStoreConfig, EncomendaStoreConfig, StoreConfig } from "@/types";

const StoreContext = createContext<StoreConfig | null>(null);

/** Recebe só a chave (string serializável) e resolve a config no cliente */
export function StoreProvider({ storeKey, children }: { storeKey: StoreKey; children: ReactNode }) {
  return <StoreContext.Provider value={stores[storeKey]}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreConfig {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore deve ser usado dentro de <StoreProvider>");
  return ctx;
}

export function useDeliveryStore(): DeliveryStoreConfig {
  const store = useStore();
  if (store.checkoutFlow !== "delivery") throw new Error(`${store.name} não usa o fluxo de delivery`);
  return store;
}

export function useEncomendaStore(): EncomendaStoreConfig {
  const store = useStore();
  if (store.checkoutFlow !== "encomenda") throw new Error(`${store.name} não usa o fluxo de encomenda`);
  return store;
}
