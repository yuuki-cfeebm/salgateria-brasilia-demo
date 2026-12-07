/**
 * Registro das lojas. Cada loja vira uma rota: /<chave>.
 * Para adicionar uma loja: crie a pasta em src/stores/<nome>/ e registre aqui.
 */
import type { StoreConfig } from "@/types";
import { bravaConfig } from "./brava/config";
import { salgateriaConfig } from "./salgateria-nova-brasilia/config";

export const stores = {
  brava: bravaConfig,
  "salgateria-nova-brasilia": salgateriaConfig,
} satisfies Record<string, StoreConfig>;

export type StoreKey = keyof typeof stores;

export const storeKeys = Object.keys(stores) as StoreKey[];

export function isStoreKey(key: string): key is StoreKey {
  return Object.prototype.hasOwnProperty.call(stores, key);
}

/**
 * Loja servida na raiz "/". Padrão: brava (mantém a demo publicada).
 * Em um projeto separado da Vercel, defina DEFAULT_STORE=salgateria-nova-brasilia.
 */
export function defaultStoreKey(): StoreKey {
  const env = process.env.DEFAULT_STORE;
  return env && isStoreKey(env) ? env : "brava";
}
