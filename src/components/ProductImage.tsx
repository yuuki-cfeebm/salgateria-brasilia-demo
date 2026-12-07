"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { useStore } from "@/context/StoreContext";

type Props = { src: string; alt: string; className?: string; eager?: boolean };

/** <img> simples (o CDN do Unsplash já redimensiona) com fallback estilizado se não houver foto ou ela falhar */
export function ProductImage({ src, alt, className = "", eager }: Props) {
  const [failed, setFailed] = useState(!src);
  const placeholder = useStore().theme.placeholder ?? "utensils";

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklab,var(--placeholder-glow,var(--color-brand))_35%,transparent),transparent_60%),linear-gradient(135deg,var(--placeholder-from,#1b1b20),var(--placeholder-to,#0f0f12))] ${className}`}
        role="img"
        aria-label={alt}
      >
        {placeholder === "salgado" ? (
          <SalgadoIllustration />
        ) : (
          <UtensilsCrossed className="size-1/4 max-w-12 text-brand/70" strokeWidth={1.5} />
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

/** Coxinha ilustrada: placeholder neutro até chegarem as fotos reais */
function SalgadoIllustration() {
  return (
    <svg viewBox="0 0 64 64" className="size-1/2 max-w-24 drop-shadow-sm" aria-hidden>
      <path
        d="M32 6c-4 0-6 4-8 9-3 8-12 17-12 27 0 9 9 16 20 16s20-7 20-16c0-10-9-19-12-27-2-5-4-9-8-9z"
        fill="#e89a3c"
      />
      <path
        d="M32 6c-4 0-6 4-8 9-3 8-12 17-12 27 0 9 9 16 20 16s20-7 20-16c0-10-9-19-12-27-2-5-4-9-8-9z"
        fill="none"
        stroke="#b4621f"
        strokeWidth="2"
      />
      <g fill="#c9772a" opacity="0.7">
        <circle cx="24" cy="38" r="1.6" />
        <circle cx="31" cy="30" r="1.3" />
        <circle cx="38" cy="40" r="1.6" />
        <circle cx="28" cy="47" r="1.3" />
        <circle cx="41" cy="31" r="1.1" />
        <circle cx="35" cy="50" r="1.2" />
      </g>
      <path d="M21 33c2-4 4-7 6-11" stroke="#f6c27a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
