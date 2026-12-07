import type { Metadata, Viewport } from "next";
import type { StoreConfig } from "@/types";

/** URL pública do site (para as imagens de prévia no WhatsApp/Instagram) */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

export function storeMetadata(config: StoreConfig): Metadata {
  const title = `${config.name} · Cardápio e encomendas`;
  const ogTitle = `${config.name} · Encomende pelo WhatsApp`;
  // Sem foto de capa: usa a imagem gerada com as cores e o nome da loja (src/app/og/route.tsx)
  const image = config.images.banner || "/og";

  return {
    title,
    description: config.description,
    alternates: { canonical: "/" },
    openGraph: {
      title: ogTitle,
      description: config.description,
      siteName: config.name,
      url: "/",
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
    themeColor: config.theme.browserColor ?? config.theme.primary,
  };
}
