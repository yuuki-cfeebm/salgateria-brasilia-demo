/**
 * ============================================================
 *  DADOS DA LOJA — Salgateria Nova Brasília
 * ============================================================
 *
 *  Tudo o que é da loja fica aqui: nome, contatos, horário, regras de
 *  encomenda, entrega, WhatsApp e cores. Os produtos ficam em ./products.ts.
 *
 *  Itens marcados com TODO dependem de confirmação com a loja.
 */
import type { EncomendaStoreConfig } from "@/types";
import { addonGroups, categories, products } from "./products";

/**
 * TODO: número de WhatsApp que vai receber os pedidos.
 * Somente dígitos: 55 + DDD + número. Ex.: "5511987654321".
 * Enquanto for este placeholder, o site mostra a mensagem pronta para copiar
 * em vez de abrir o WhatsApp (e um aviso aparece em `npm run dev`).
 */
export const WHATSAPP_NUMBER = "5511914859324";

/** Antecedência mínima das encomendas, em horas */
const LEAD_TIME_HOURS = 24;

export const salgateriaConfig: EncomendaStoreConfig = {
  checkoutFlow: "encomenda",
  slug: "salgateria-nova-brasilia",
  name: "Salgateria Nova Brasília",
  slogan: "Salgados fresquinhos no Jardim Brasília",
  description:
    "Salgados fritos e assados todo dia no balcão. Encomende seu cento de fritos ou de assados para festas e aniversários.",

  whatsapp: WHATSAPP_NUMBER,
  phoneDisplay: "(11) 3412-5953",
  phones: [
    { display: "(11) 3412-5953", tel: "+551134125953" },
    { display: "(11) 2217-2078", tel: "+551122172078" },
  ],
  instagram: "salgateria.nbrasilia",
  address: "R. Valença do Minho, 83 — Jardim Brasília, São Paulo - SP, 03583-040",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Salgateria Nova Brasília, R. Valença do Minho, 83, São Paulo - SP, 03583-040"),
  rating: { value: 4.5, count: "183", source: "Google" },
  priceRange: "R$ 1–20 por pessoa",
  highlights: ["Encomendas para festas", "Avulsos e bebidas no balcão"],

  images: {
    banner: "", // vazio = cabeçalho ilustrado com as cores da fachada. TODO: foto real da fachada/vitrine
    logo: "", // TODO: logo da loja (opcional)
  },

  theme: {
    primary: "#d7261e", // vermelho da fachada
    primaryForeground: "#ffffff",
    browserColor: "#d7261e",
    displayFont: "baloo",
    placeholder: "salgado", // desenho de coxinha nos produtos sem foto
    palette: {
      colorScheme: "light",
      bg: "#fff8ec",
      surface: "#ffffff",
      surface2: "#fff1da",
      surface3: "#fbe3bc",
      line: "#f0dcbb",
      fg: "#2b1408",
      muted: "#6d4a33",
      subtle: "#977560",
      accent: "#ffc72c", // amarelo do letreiro
      accentForeground: "#7a0f0a",
      success: "#15803d",
      danger: "#c81e1e",
    },
  },

  // TODO: confirmar horário. Google: seg–sáb 07:30–20:00; Instagram diz até 19:30. Domingo: a confirmar.
  openingHours: [
    { label: "Domingo", closed: true },
    { label: "Segunda", open: "07:30", close: "20:00" },
    { label: "Terça", open: "07:30", close: "20:00" },
    { label: "Quarta", open: "07:30", close: "20:00" },
    { label: "Quinta", open: "07:30", close: "20:00" },
    { label: "Sexta", open: "07:30", close: "20:00" },
    { label: "Sábado", open: "07:30", close: "20:00" },
  ],
  timezone: "America/Sao_Paulo",
  forceOpen: false,

  paymentMethods: ["pix", "cash", "card"],

  orders: {
    leadTimeHours: LEAD_TIME_HOURS,
    slotMinutes: 30,
    maxDaysAhead: 60,
    blockedDates: [], // feriados, ex.: ["2026-12-25", "2027-01-01"]
    sameDayEnabled: false, // salgados avulsos são só para consumo no local; tudo pelo site é encomenda
    delivery: {
      enabled: false, // a loja não entrega: só retirada no balcão (true = mostra a opção de entrega)
      feeLabel: "a combinar pelo WhatsApp",
    },
    howTo: [
      "Escolha o cento de fritos ou de assados e monte os sabores de 10 em 10 (fecha em 50 ou 100).",
      `Escolha a data e o horário de retirada, com pelo menos ${LEAD_TIME_HOURS}h de antecedência.`,
      "Envie o pedido pelo WhatsApp. A loja confirma o pedido e o pagamento por lá.",
    ],
  },

  examplePricesNotice: "Preços ilustrativos, sujeitos a confirmação da loja.",

  featuredTitle: "Mais pedidos",
  featuredSubtitle: "Os salgados que saem toda hora",
  texts: {
    searchPlaceholder: "Buscar coxinha, kibe, esfiha…",
    searchEmptyHint: "Tente buscar por outro nome, como “coxinha” ou “esfiha”.",
    notesPlaceholder: "Ex: sem pimenta, bem sequinho…",
    notOrderableBadge: "Só no balcão",
    notOrderableNotice:
      "Vendido somente no balcão, para consumo no local. Não é possível pedir pelo site ou telefone para retirar.",
  },

  categories,
  addonGroups,
  products,
};
