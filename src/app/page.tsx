import type { Metadata, Viewport } from "next";
import { StorePage } from "@/components/StorePage";
import { storeMetadata, storeViewport } from "@/lib/storeMetadata";
import { defaultStoreKey, stores } from "@/stores";

/** "/" serve a loja padrão (Brava, ou a definida em DEFAULT_STORE) */
export function generateMetadata(): Metadata {
  const key = defaultStoreKey();
  return storeMetadata(stores[key], key, "/");
}

export function generateViewport(): Viewport {
  return storeViewport(stores[defaultStoreKey()]);
}

export default function Home() {
  return <StorePage storeKey={defaultStoreKey()} />;
}
