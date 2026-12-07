import { ImageResponse } from "next/og";
import { isStoreKey, storeKeys, stores } from "@/stores";

/**
 * Imagem de prévia do link (WhatsApp, Instagram…) para lojas sem foto de capa.
 * Gerada no build: /og/salgateria-nova-brasilia
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return storeKeys.map((store) => ({ store }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ store: string }> }) {
  const { store: key } = await params;
  if (!isStoreKey(key)) return new Response("Not found", { status: 404 });
  const store = stores[key];
  const brand = store.theme.primary;
  const accent = store.theme.palette?.accent ?? "#ffc72c";
  const [first, ...rest] = store.name.split(" ");
  const subtitle =
    store.checkoutFlow === "encomenda" ? "Cardápio e encomendas pelo WhatsApp" : "Cardápio digital · Peça pelo WhatsApp";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: brand }}>
        <div
          style={{
            height: 70,
            display: "flex",
            background: `repeating-linear-gradient(90deg, ${brand} 0px, ${brand} 60px, #ffffff 60px, #ffffff 120px)`,
          }}
        />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              background: accent,
              border: "10px solid rgba(0,0,0,0.25)",
              borderRadius: 36,
              padding: "28px 64px",
              transform: "rotate(-1.5deg)",
            }}
          >
            <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 18, color: brand, textTransform: "uppercase" }}>
              {first}
            </div>
            <div style={{ fontSize: 96, fontWeight: 800, color: brand, textTransform: "uppercase", lineHeight: 1.05 }}>
              {rest.join(" ")}
            </div>
          </div>
          <div style={{ marginTop: 44, fontSize: 38, color: "#ffffff", fontWeight: 700 }}>{subtitle}</div>
          <div style={{ marginTop: 10, fontSize: 26, color: "rgba(255,255,255,0.85)" }}>{store.address}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
