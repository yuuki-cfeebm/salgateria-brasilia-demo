"use client";

import { ChevronRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBRL } from "@/lib/format";

export function CartBar({ onOpen, bump }: { onOpen: () => void; bump: number }) {
  const { count, subtotal } = useCart();
  if (count === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <button
        onClick={onOpen}
        className="pointer-events-auto mx-auto flex h-16 w-full max-w-xl animate-slide-up items-center gap-3 rounded-full bg-brand pr-5 pl-2 text-brand-fg shadow-2xl shadow-brand/30 transition hover:brightness-110 active:scale-[0.98]"
      >
        <span key={bump} className="relative grid size-12 animate-pop place-items-center rounded-full bg-brand-fg/15">
          <ShoppingBag className="size-5" />
          <span className="absolute -top-1 -right-1 grid min-w-6 place-items-center rounded-full bg-bg px-1.5 text-xs leading-6 font-bold text-brand tabular-nums">
            {count}
          </span>
        </span>
        <span className="flex-1 text-left">
          <span className="block text-[15px] leading-tight font-bold">Ver sacola</span>
          <span className="block text-xs font-medium opacity-75">
            {count} {count === 1 ? "item" : "itens"}
          </span>
        </span>
        <span className="text-lg font-extrabold tabular-nums">{formatBRL(subtotal)}</span>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}
