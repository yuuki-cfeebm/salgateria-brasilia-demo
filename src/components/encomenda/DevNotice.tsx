"use client";

import { TriangleAlert } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { isWhatsAppConfigured } from "@/lib/encomenda";

/** Aviso só em `npm run dev`: lembra de configurar o WhatsApp antes de publicar */
export function DevNotice() {
  const store = useStore();
  if (process.env.NODE_ENV !== "development" || isWhatsAppConfigured(store.whatsapp)) return null;
  return (
    <div className="flex items-start gap-2 bg-yellow-300 px-4 py-2 text-xs font-semibold text-yellow-950">
      <TriangleAlert className="mt-px size-4 shrink-0" />
      <p>
        TODO (visível só em dev): WhatsApp da loja não configurado. Edite <code>WHATSAPP_NUMBER</code> em{" "}
        <code>src/stores/{store.slug}/config.ts</code>. Até lá, o checkout mostra a mensagem para copiar.
      </p>
    </div>
  );
}
