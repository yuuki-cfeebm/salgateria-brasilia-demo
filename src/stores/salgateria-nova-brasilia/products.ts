/**
 * ============================================================
 *  CARDÁPIO — Salgateria Nova Brasília
 * ============================================================
 *
 *  Edite aqui categorias, produtos, sabores e preços.
 *  (Os dados da loja — contatos, horários, WhatsApp, cores — ficam em ./config.ts)
 *
 *  • Preços em reais (number): 2.5 = R$ 2,50
 *  • TODO: TODOS os preços abaixo são de EXEMPLO. Procure por
 *    "examplePrice: true", troque o valor e apague essa linha.
 *  • image: deixe "" para usar o placeholder ilustrado, ou coloque a foto
 *    em /public/produtos/ e use "/produtos/coxinha.jpg".
 *  • kind:
 *      "unit" (padrão) → vendido por unidade (ex.: bebidas)
 *      "mix"           → monte seu cento: sabores de 10 em 10, fecha em 50/100
 *      "pack"          → pacote fechado, só por encomenda
 *  • orderable: false → só vitrine: aparece com foto, descrição e preço, mas
 *    não pode ser pedido (salgados avulsos, vendidos só no balcão)
 *  • tags: "frito" | "assado" | "congelado" (etiquetas no card)
 *  • available: false → aparece como "Esgotado"
 */
import type { AddonGroup, Category, Product } from "@/types";

const unsplash = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

/** TODO: confirmar o preço do salgado avulso (todos têm o mesmo preço) */
const PRECO_AVULSO = 2.5;

export const categories: Category[] = [
  {
    id: "festa",
    name: "Salgados para festa (cento)",
    description: "Cento de fritos ou de assados. Escolha os sabores de 10 em 10 e feche meio cento (50) ou cento (100).",
  },
  {
    id: "avulsos",
    name: "Salgados avulsos (só no balcão)",
    description: "Vendidos somente no balcão, para consumo no local. Não é possível pedir pelo site ou telefone.",
  },
  {
    id: "bebidas",
    name: "Bebidas (só no balcão)",
    description: "Vendidas e consumidas somente no local.",
  },
];

/** Sem adicionais por enquanto (bebidas e avulsos são só vitrine) */
export const addonGroups: Record<string, AddonGroup> = {};

/** Salgado avulso: só vitrine (vendido no balcão, consumo no local) */
const avulso = (p: Pick<Product, "id" | "name" | "description" | "tags"> & Partial<Product>): Product => ({
  categoryId: "avulsos",
  price: PRECO_AVULSO,
  examplePrice: true,
  priceNote: "a unidade",
  image: "",
  orderable: false,
  ...p,
});

export const products: Product[] = [
  // ---------- SALGADOS PARA FESTA (CENTO) ----------
  {
    id: "cento-fritos",
    categoryId: "festa",
    kind: "mix",
    name: "Cento de fritos",
    description: "Mini salgados fritos de festa. Escolha os sabores de 10 em 10 e feche meio cento (50), um cento (100) ou mais.",
    price: 80, // preço do cento: exibição; o cálculo usa mix.pricePerHundred
    examplePrice: true,
    priceNote: "o cento",
    image: "",
    featured: true,
    badge: "Mais pedido",
    tags: ["frito"],
    mix: {
      itemLabel: "de fritos",
      step: 10,
      batch: 50,
      pricePerHundred: 80, // examplePrice
      pricePerHalf: 42, // examplePrice
      maxUnits: 1000,
      flavors: [
        { id: "coxinha", name: "Coxinha" },
        { id: "kibe", name: "Kibe" },
        { id: "bolinha-queijo", name: "Bolinha de queijo" },
        { id: "risoles-carne", name: "Risoles de carne" },
        { id: "enroladinho-salsicha", name: "Enroladinho de salsicha" },
        { id: "croquete", name: "Croquete" },
        // extraPerHundred: 0 → mesmo preço dos outros. Para cobrar a mais, ex.: extraPerHundred: 5
        { id: "coxinha-catupiry", name: "Coxinha com catupiry", extraPerHundred: 0 },
        { id: "bauruzinho", name: "Bauruzinho" },
      ],
    },
  },
  {
    id: "cento-assados",
    categoryId: "festa",
    kind: "mix",
    name: "Cento de assados",
    description: "Mini salgados assados de festa. Escolha os sabores de 10 em 10 e feche meio cento (50), um cento (100) ou mais.",
    price: 90,
    examplePrice: true,
    priceNote: "o cento",
    image: "",
    featured: true,
    tags: ["assado"],
    mix: {
      itemLabel: "de assados",
      step: 10,
      batch: 50,
      pricePerHundred: 90, // examplePrice
      pricePerHalf: 47, // examplePrice
      maxUnits: 1000,
      flavors: [
        { id: "esfiha-carne", name: "Esfiha de carne" },
        { id: "esfiha-queijo", name: "Esfiha de queijo" },
        { id: "empadinha-frango", name: "Empadinha de frango" },
        { id: "enroladinho-presunto-queijo", name: "Enroladinho de presunto e queijo" },
        { id: "pastel-assado-frango", name: "Pastel assado de frango" },
      ],
    },
  },

  // ---------- BEBIDAS (SÓ NO BALCÃO) ----------
  {
    id: "refri-lata",
    categoryId: "bebidas",
    name: "Refrigerante lata",
    description: "350ml, gelado. Coca-Cola, Coca-Cola Zero, Guaraná Antarctica e Fanta.",
    price: 6,
    examplePrice: true,
    image: unsplash("1622483767028-3f66f32aef97"),
    orderable: false,
  },
  {
    id: "suco-do-dia",
    categoryId: "bebidas",
    name: "Suco do dia",
    // TODO: os sabores mudam a cada 1 ou 2 dias (normalmente 2 opções)
    description: "Normalmente dois sabores, que mudam a cada um ou dois dias. Pergunte no balcão.",
    price: 7,
    examplePrice: true,
    image: unsplash("1600271886742-f049cd451bba"),
    orderable: false,
  },

  // ---------- SALGADOS AVULSOS (SÓ NO BALCÃO) ----------
  avulso({ id: "coxinha", name: "Coxinha", description: "Massa sequinha e recheio caprichado de frango desfiado.", tags: ["frito"], featured: true }),
  avulso({ id: "coxinha-catupiry", name: "Coxinha com catupiry", description: "Frango desfiado com catupiry cremoso.", tags: ["frito"] }),
  avulso({ id: "kibe", name: "Kibe", description: "Kibe de carne temperado com hortelã.", tags: ["frito"] }),
  avulso({ id: "bolinha-queijo", name: "Bolinha de queijo", description: "Recheada de queijo que derrete.", tags: ["frito"] }),
  avulso({ id: "risoles", name: "Risoles de carne", description: "Massa fininha e recheio de carne moída.", tags: ["frito"] }),
  avulso({ id: "enroladinho-salsicha", name: "Enroladinho de salsicha", description: "Salsicha envolta em massa crocante.", tags: ["frito"] }),
  avulso({ id: "esfiha-carne", name: "Esfiha de carne", description: "Esfiha aberta de carne temperada.", tags: ["assado"], featured: true }),
  avulso({ id: "esfiha-queijo", name: "Esfiha de queijo", description: "Esfiha aberta com bastante queijo.", tags: ["assado"] }),
  avulso({ id: "pastel-assado", name: "Pastel assado de frango", description: "Massa macia assada com recheio de frango.", tags: ["assado"] }),
  avulso({ id: "empada", name: "Empada de frango", description: "Massa podre que desmancha, recheio cremoso.", tags: ["assado"] }),
];
