import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { StorePage } from "@/components/StorePage";
import { storeMetadata, storeViewport } from "@/lib/storeMetadata";
import { isStoreKey, storeKeys, stores } from "@/stores";

type Params = { params: Promise<{ store: string }> };

/** Uma página estática por loja: /brava, /salgateria-nova-brasilia… */
export const dynamicParams = false;

export function generateStaticParams() {
  return storeKeys.map((store) => ({ store }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { store } = await params;
  if (!isStoreKey(store)) return {};
  return storeMetadata(stores[store], store, `/${store}`);
}

export async function generateViewport({ params }: Params): Promise<Viewport> {
  const { store } = await params;
  return isStoreKey(store) ? storeViewport(stores[store]) : {};
}

export default async function StoreRoute({ params }: Params) {
  const { store } = await params;
  if (!isStoreKey(store)) notFound();
  return <StorePage storeKey={store} />;
}
