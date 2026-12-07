import type { Metadata, Viewport } from "next";
import type { StoreKey } from "@/stores";
import type { StoreConfig } from "@/types";

/** URL pública do site (para as imagens de prévia no WhatsApp/Instagram) */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export function storeMetadata(config: StoreConfig, key: StoreKey, path: string): Metadata {
  const encomenda = config.checkoutFlow === "encomenda";
  const title = encomenda ? `${config.name} · Cardápio e encomendas` : `${config.name} · Cardápio Digital`;
  const ogTitle = encomenda ? `${config.name} · Encomende pelo WhatsApp` : `${config.name} · Peça pelo WhatsApp`;
  // Sem foto de capa: usa a imagem gerada com as cores e o nome da loja
  const image = config.images.banner || `/og/${key}`;

  return {
    title,
    description: config.description,
    alternates: { canonical: path },
    openGraph: {
      title: ogTitle,
      description: config.description,
      siteName: config.name,
      url: path,
      images: config.images.banner ? [image] : [{ url: image, width: 1200, height: 630, alt: config.name }],
      locale: "pt_BR",
      type: "website",
    },
    twitter: { card: "summary_large_image", title: ogTitle, description: config.description, images: [image] },
  };
}

export function storeViewport(config: StoreConfig): Viewport {
  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: config.theme.browserColor ?? "#0a0a0c",
  };
}
