import type { Metadata, Viewport } from "next";
import { StorePage } from "@/components/StorePage";
import { storeConfig } from "@/data/store";
import { storeMetadata, storeViewport } from "@/lib/storeMetadata";

export const metadata: Metadata = storeMetadata(storeConfig);
export const viewport: Viewport = storeViewport(storeConfig);

export default function Home() {
  return <StorePage />;
}
