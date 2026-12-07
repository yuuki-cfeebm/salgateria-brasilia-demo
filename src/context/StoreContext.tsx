"use client";

import { createContext, useContext, type ReactNode } from "react";
import { storeConfig } from "@/data/store";
import type { StoreConfig } from "@/types";

const StoreContext = createContext<StoreConfig | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext.Provider value={storeConfig}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreConfig {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore deve ser usado dentro de <StoreProvider>");
  return ctx;
}
