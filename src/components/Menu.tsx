"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SearchX, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { Product } from "@/types";
import { CartBar } from "./CartBar";
import { CartSheet } from "./CartSheet";
import { CategoryNav, type NavTab } from "./CategoryNav";
import { AboutSection } from "./encomenda/AboutSection";
import { DevNotice } from "./encomenda/DevNotice";
import { EncomendaCartSheet } from "./encomenda/EncomendaCartSheet";
import { FacadeHeader } from "./encomenda/FacadeHeader";
import { MixBuilderSheet } from "./encomenda/MixBuilderSheet";
import { InfoSheet } from "./InfoSheet";
import { FeaturedCard, ProductCard } from "./ProductCard";
import { ProductSheet } from "./ProductSheet";
import { StoreHeader } from "./StoreHeader";

const FEATURED_ID = "destaques";
const ABOUT_ID = "como-encomendar";
const FEATURED_GRID: Record<number, string> = {
  1: "md:mx-0 md:grid md:grid-cols-1 md:overflow-visible md:px-0",
  2: "md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0",
  3: "md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0",
  4: "md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0",
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function Menu() {
  const store = useStore();
  const encomenda = store.checkoutFlow === "encomenda";

  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(FEATURED_ID);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const clickScrolling = useRef(false);

  const featured = useMemo(() => store.products.filter((p) => p.featured && p.available !== false), [store]);
  // Até 4 destaques: grade no tablet/desktop (sem card cortado). Mais que isso: carrossel em todas as telas.
  const featuredGrid = FEATURED_GRID[featured.length] ?? "";
  const sections = useMemo(
    () =>
      store.categories
        .map((c) => ({ ...c, products: store.products.filter((p) => p.categoryId === c.id) }))
        .filter((c) => c.products.length > 0),
    [store],
  );

  const tabs: NavTab[] = useMemo(
    () => [
      ...(featured.length ? [{ id: FEATURED_ID, name: store.featuredTitle }] : []),
      ...sections.map((s) => ({ id: s.id, name: s.name })),
      ...(encomenda ? [{ id: ABOUT_ID, name: "Como encomendar" }] : []),
    ],
    [featured, sections, store, encomenda],
  );

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return [];
    return store.products.filter((p) => {
      const flavors = p.mix?.flavors.map((f) => f.name).join(" ") ?? "";
      return normalize(`${p.name} ${p.description} ${flavors}`).includes(q);
    });
  }, [query, store]);

  // Scroll-spy: marca a aba da seção visível
  useEffect(() => {
    if (query) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (clickScrolling.current) return;
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    tabs.forEach((t) => {
      const el = document.getElementById(t.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [tabs, query]);

  const scrollTo = useCallback((id: string) => {
    setActiveId(id);
    clickScrolling.current = true;
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => (clickScrolling.current = false), 800);
  }, []);

  const openAbout = useCallback(() => {
    setQuery("");
    // Espera as seções voltarem (caso a busca estivesse aberta)
    window.setTimeout(() => scrollTo(ABOUT_ID), 0);
  }, [scrollTo]);

  const onAdded = () => setBump((b) => b + 1);

  return (
    <div className="min-h-dvh pb-32">
      {encomenda && <DevNotice />}
      {encomenda ? <FacadeHeader onOpenAbout={openAbout} /> : <StoreHeader onOpenInfo={() => setInfoOpen(true)} />}

      <div className="h-6" />
      {/* Filho direto do container alto para o position: sticky funcionar durante toda a rolagem */}
      <CategoryNav
        tabs={tabs}
        activeId={activeId}
        onSelect={scrollTo}
        query={query}
        onQueryChange={setQuery}
        placeholder={store.texts?.searchPlaceholder}
      />

      <main className="mx-auto max-w-6xl px-4">
        {query ? (
          <section className="pt-6">
            <p className="mb-4 text-sm text-muted">
              {results.length} {results.length === 1 ? "resultado" : "resultados"} para{" "}
              <strong className="text-fg">“{query}”</strong>
            </p>
            {results.length ? (
              <div className="grid gap-3 md:grid-cols-2">
                {results.map((p) => (
                  <ProductCard key={p.id} product={p} onSelect={setSelected} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <SearchX className="size-10 text-subtle" />
                <p className="font-semibold">Nada encontrado</p>
                <p className="text-sm text-muted">
                  {store.texts?.searchEmptyHint ?? "Tente buscar por outro nome, como “bacon” ou “batata”."}
                </p>
              </div>
            )}
          </section>
        ) : (
          <>
            {featured.length > 0 && (
              <section id={FEATURED_ID} className="scroll-mt-36 pt-6">
                <SectionTitle icon title={store.featuredTitle} subtitle={store.featuredSubtitle ?? "Os queridinhos da casa"} />
                <div
                  className={`no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 ${featuredGrid}`}
                >
                  {featured.map((p) => (
                    <FeaturedCard
                      key={p.id}
                      product={p}
                      onSelect={setSelected}
                      className={featuredGrid ? "md:w-auto md:max-w-none" : ""}
                    />
                  ))}
                </div>
              </section>
            )}

            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-36 pt-10">
                <SectionTitle title={s.name} subtitle={s.description} />
                <div className="grid gap-3 md:grid-cols-2">
                  {s.products.map((p) => (
                    <ProductCard key={p.id} product={p} onSelect={setSelected} />
                  ))}
                </div>
              </section>
            ))}

            {encomenda && <AboutSection id={ABOUT_ID} />}
          </>
        )}

        <footer className="mt-16 border-t border-line pt-6 text-center text-xs text-subtle">
          <p>
            © {new Date().getFullYear()} {store.name} · {store.address}
          </p>
          {store.checkoutFlow === "encomenda" ? (
            <>
              <p className="mt-1">Pedidos e encomendas finalizados pelo WhatsApp</p>
              {store.products.some((p) => p.examplePrice) && <p className="mt-1 italic">{store.examplePricesNotice}</p>}
            </>
          ) : (
            <p className="mt-1">Pedidos finalizados pelo WhatsApp {store.phoneDisplay}</p>
          )}
        </footer>
      </main>

      <CartBar onOpen={() => setCartOpen(true)} bump={bump} />
      <ProductSheet product={selected?.kind === "mix" ? null : selected} onClose={() => setSelected(null)} onAdded={onAdded} />
      {encomenda ? (
        <>
          <MixBuilderSheet product={selected?.kind === "mix" ? selected : null} onClose={() => setSelected(null)} onAdded={onAdded} />
          <EncomendaCartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
        </>
      ) : (
        <>
          <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
          <InfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} />
        </>
      )}
    </div>
  );
}

function SectionTitle({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: boolean }) {
  return (
    <div className="mb-4">
      <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
        {icon && <Sparkles className="size-5 text-brand" />}
        {title}
      </h2>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
    </div>
  );
}
