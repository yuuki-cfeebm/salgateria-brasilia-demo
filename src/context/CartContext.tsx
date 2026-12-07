"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { useStore } from "@/context/StoreContext";
import { cartCount, cartSubtotal, makeCartKey } from "@/lib/cart";
import type { CartItem, MixSelection, SelectedOption } from "@/types";

type AddPayload = {
  productId: string;
  name: string;
  image: string;
  basePrice: number;
  options: SelectedOption[];
  notes: string;
  quantity: number;
  mix?: MixSelection[];
  encomendaOnly?: boolean;
};

type Action =
  | { type: "add"; payload: AddPayload }
  | { type: "setQty"; key: string; quantity: number }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "hydrate"; items: CartItem[] };

function reducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case "add": {
      const p = action.payload;
      const key = makeCartKey(p.productId, p.options, p.notes, p.mix);
      const existing = state.find((i) => i.key === key);
      if (existing) {
        return state.map((i) => (i.key === key ? { ...i, quantity: i.quantity + p.quantity } : i));
      }
      return [...state, { ...p, notes: p.notes.trim(), key }];
    }
    case "setQty":
      if (action.quantity <= 0) return state.filter((i) => i.key !== action.key);
      return state.map((i) => (i.key === action.key ? { ...i, quantity: action.quantity } : i));
    case "remove":
      return state.filter((i) => i.key !== action.key);
    case "clear":
      return [];
    case "hydrate":
      return action.items;
  }
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (payload: AddPayload) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** Descarta itens corrompidos/antigos salvos no navegador */
const isCartItem = (v: unknown): v is CartItem => {
  if (!v || typeof v !== "object") return false;
  const i = v as Partial<CartItem>;
  return (
    typeof i.key === "string" &&
    typeof i.name === "string" &&
    typeof i.basePrice === "number" &&
    typeof i.quantity === "number" &&
    i.quantity > 0 &&
    Array.isArray(i.options)
  );
};

export function CartProvider({ children }: { children: ReactNode }) {
  // Sacola separada por loja (cart:brava-burger, cart:salgateria-nova-brasilia…)
  const storageKey = `cart:${useStore().slug}`;
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);

  // Restaura a sacola salva (sobrevive a um refresh da página)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed: unknown = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) dispatch({ type: "hydrate", items: parsed.filter(isCartItem) });
    } catch {
      /* storage indisponível — segue com sacola vazia */
    }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      /* ignora */
    }
  }, [items, ready, storageKey]);

  const addItem = useCallback((payload: AddPayload) => dispatch({ type: "add", payload }), []);
  const setQuantity = useCallback((key: string, quantity: number) => dispatch({ type: "setQty", key, quantity }), []);
  const removeItem = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo(
    () => ({ items, count: cartCount(items), subtotal: cartSubtotal(items), addItem, setQuantity, removeItem, clear }),
    [items, addItem, setQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de <CartProvider>");
  return ctx;
}
