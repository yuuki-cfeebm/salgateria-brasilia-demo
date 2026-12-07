"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

export type NavTab = { id: string; name: string };

type Props = {
  tabs: NavTab[];
  activeId: string;
  onSelect: (id: string) => void;
  query: string;
  onQueryChange: (q: string) => void;
  placeholder?: string;
};

/** Barra fixa no topo: busca + abas de categoria (com destaque da aba visível) */
export function CategoryNav({
  tabs,
  activeId,
  onSelect,
  query,
  onQueryChange,
  placeholder = "Buscar burger, porção, bebida…",
}: Props) {
  const tabsRef = useRef<HTMLDivElement>(null);

  // Mantém a aba ativa visível na barra horizontal
  useEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>(`[data-tab="${activeId}"]`);
    const container = tabsRef.current;
    if (!el || !container) return;
    const left = el.offsetLeft - container.clientWidth / 2 + el.clientWidth / 2;
    container.scrollTo({ left, behavior: "smooth" });
  }, [activeId]);

  return (
    <div className="sticky top-0 z-30 border-b border-line/70 bg-bg/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 pt-3">
        <label className="relative block">
          <span className="sr-only">Buscar no cardápio</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={placeholder}
            className="h-12 w-full rounded-2xl border border-line bg-surface pr-11 pl-12 text-[15px] text-fg placeholder:text-subtle transition outline-none focus:border-brand/60 focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              onClick={() => onQueryChange("")}
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-surface-3 text-muted hover:text-fg"
              aria-label="Limpar busca"
            >
              <X className="size-4" />
            </button>
          )}
        </label>
      </div>

      {!query && (
        <div ref={tabsRef} className="no-scrollbar relative mx-auto flex max-w-6xl gap-2 overflow-x-auto scroll-smooth px-4 py-3">
          {tabs.map((t) => {
            const active = t.id === activeId;
            return (
              <button
                key={t.id}
                data-tab={t.id}
                onClick={() => onSelect(t.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  active
                    ? "bg-brand text-brand-fg shadow-lg shadow-brand/25"
                    : "bg-surface text-muted hover:bg-surface-2 hover:text-fg"
                }`}
                aria-current={active ? "true" : undefined}
              >
                {t.name}
              </button>
            );
          })}
        </div>
      )}
      {query && <div className="h-3" />}
    </div>
  );
}
