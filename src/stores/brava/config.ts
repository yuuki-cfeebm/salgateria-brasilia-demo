/**
 * ============================================================
 *  CONFIGURAÇÃO DA LOJA — edite APENAS este arquivo para
 *  adaptar o cardápio a um novo cliente.
 * ============================================================
 *
 *  • Preços em reais (number): 32.9 = R$ 32,90
 *  • WhatsApp: somente números, com DDI (55) + DDD
 *  • Imagens: URL absoluta (Unsplash, CDN do cliente) ou arquivo
 *    em /public (ex: "/produtos/x-bacon.jpg")
 */
import type { DeliveryStoreConfig } from "@/types";

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const bravaConfig: DeliveryStoreConfig = {
  checkoutFlow: "delivery",
  slug: "brava-burger",
  name: "Brava Burger & Grill",
  slogan: "Hambúrguer artesanal na brasa",
  description:
    "Blends de carne moídos na casa, pão brioche artesanal e muito fogo. Hamburgueria artesanal no coração do Tatuapé.",

  whatsapp: "5511914859324",
  phoneDisplay: "(11) 99999-9999",
  instagram: "bravaburger.sp",
  address: "Rua Tuiuti, 1234 — Tatuapé, São Paulo - SP",
  mapsUrl: "https://maps.google.com/?q=Rua+Tuiuti+1234+Tatuape+Sao+Paulo",
  rating: { value: 4.9, count: "1,2 mil" },

  images: {
    banner: img("1550547660-d9450f859349", 1600),
    logo: "", // deixe vazio para usar o ícone padrão
  },

  theme: {
    primary: "#f5a524",
    primaryForeground: "#1a1000",
  },

  delivery: {
    estimatedTime: "35–50 min",
    pickupTime: "15–20 min",
    minimumOrder: 25,
    neighborhoods: [
      { id: "tatuape", name: "Tatuapé", fee: 5 },
      { id: "analia-franco", name: "Anália Franco", fee: 7 },
      { id: "carrao", name: "Vila Carrão", fee: 7.5 },
      { id: "mooca", name: "Mooca", fee: 9 },
      { id: "penha", name: "Penha", fee: 8 },
    ],
  },

  openingHours: [
    { label: "Domingo", open: "18:00", close: "23:00" },
    { label: "Segunda", closed: true },
    { label: "Terça", open: "18:00", close: "23:00" },
    { label: "Quarta", open: "18:00", close: "23:00" },
    { label: "Quinta", open: "18:00", close: "23:30" },
    { label: "Sexta", open: "18:00", close: "01:00" },
    { label: "Sábado", open: "18:00", close: "01:00" },
  ],
  timezone: "America/Sao_Paulo",
  forceOpen: true,

  pix: {
    key: "12.345.678/0001-90",
    keyType: "CNPJ",
    holder: "Brava Burger e Grill LTDA",
  },
  paymentMethods: ["pix", "card", "cash"],

  featuredTitle: "Destaques",
  categories: [
    { id: "burgers", name: "Burgers Artesanais", description: "Blend 100% bovino no pão brioche" },
    { id: "combos", name: "Combos", description: "Burger + acompanhamento + bebida" },
    { id: "porcoes", name: "Porções", description: "Para dividir (ou não)" },
    { id: "bebidas", name: "Bebidas" },
  ],

  addonGroups: {
    doneness: {
      id: "doneness",
      title: "Ponto da carne",
      type: "single",
      required: true,
      options: [
        { id: "mal", name: "Mal passado", price: 0 },
        { id: "ponto", name: "Ao ponto", price: 0 },
        { id: "bem", name: "Bem passado", price: 0 },
      ],
    },
    burgerExtras: {
      id: "burgerExtras",
      title: "Turbine seu burger",
      subtitle: "Escolha até 5 adicionais",
      type: "multiple",
      max: 5,
      options: [
        { id: "bacon", name: "Bacon crocante", price: 4 },
        { id: "cheddar", name: "Cheddar extra", price: 3.5 },
        { id: "burger", name: "Hambúrguer extra", price: 8 },
        { id: "ovo", name: "Ovo caipira", price: 3 },
        { id: "cebola", name: "Cebola caramelizada", price: 3 },
        { id: "onion", name: "Onion rings (3 un.)", price: 4.5 },
      ],
    },
    sauces: {
      id: "sauces",
      title: "Molhos extras",
      subtitle: "Escolha até 3",
      type: "multiple",
      max: 3,
      options: [
        { id: "maionese", name: "Maionese da casa", price: 2 },
        { id: "bbq", name: "Barbecue defumado", price: 2 },
        { id: "cheddar-cremoso", name: "Cheddar cremoso", price: 4 },
        { id: "alho", name: "Maionese de alho", price: 2 },
      ],
    },
    comboDrink: {
      id: "comboDrink",
      title: "Escolha a bebida",
      type: "single",
      required: true,
      options: [
        { id: "coca", name: "Coca-Cola lata", price: 0 },
        { id: "coca-zero", name: "Coca-Cola Zero lata", price: 0 },
        { id: "guarana", name: "Guaraná Antarctica lata", price: 0 },
        { id: "suco", name: "Suco natural 400ml", price: 4 },
      ],
    },
    comboBurger: {
      id: "comboBurger",
      title: "Escolha o burger",
      type: "single",
      required: true,
      options: [
        { id: "classico", name: "Brava Clássico", price: 0 },
        { id: "smash", name: "Smash Duplo", price: 3 },
        { id: "bacon", name: "Bacon Lovers", price: 6 },
      ],
    },
    shakeFlavor: {
      id: "shakeFlavor",
      title: "Sabor",
      type: "single",
      required: true,
      options: [
        { id: "chocolate", name: "Chocolate belga", price: 0 },
        { id: "morango", name: "Morango", price: 0 },
        { id: "ovomaltine", name: "Ovomaltine", price: 3 },
      ],
    },
    juiceFlavor: {
      id: "juiceFlavor",
      title: "Sabor",
      type: "single",
      required: true,
      options: [
        { id: "laranja", name: "Laranja", price: 0 },
        { id: "limao", name: "Limão", price: 0 },
        { id: "maracuja", name: "Maracujá", price: 0 },
      ],
    },
    sodaFlavor: {
      id: "sodaFlavor",
      title: "Escolha o refrigerante",
      type: "single",
      required: true,
      options: [
        { id: "guarana", name: "Guaraná Antarctica", price: 0 },
        { id: "fanta", name: "Fanta Laranja", price: 0 },
        { id: "sprite", name: "Sprite", price: 0 },
        { id: "schweppes", name: "Schweppes Citrus", price: 0 },
      ],
    },
  },

  products: [
    // ---------- BURGERS ----------
    {
      id: "brava-classico",
      categoryId: "burgers",
      name: "Brava Clássico",
      description:
        "Pão brioche, blend bovino 160g, queijo prato, alface americana, tomate e maionese da casa.",
      price: 32.9,
      image: img("1571091718767-18b5b1457add"),
      featured: true,
      addonGroupIds: ["doneness", "burgerExtras", "sauces"],
    },
    {
      id: "smash-duplo",
      categoryId: "burgers",
      name: "Smash Duplo",
      description:
        "Dois smash burgers de 90g, cheddar inglês duplo, cebola caramelizada e picles no pão de batata.",
      price: 36.9,
      image: img("1568901346375-23c9450c58cd"),
      featured: true,
      badge: "Mais pedido",
      addonGroupIds: ["burgerExtras", "sauces"],
    },
    {
      id: "bacon-lovers",
      categoryId: "burgers",
      name: "Bacon Lovers",
      description:
        "Blend 180g, muito bacon crocante, cheddar cremoso, onion rings e barbecue defumado.",
      price: 41.9,
      image: img("1553979459-d2229ba7433b"),
      featured: true,
      addonGroupIds: ["doneness", "burgerExtras", "sauces"],
    },
    {
      id: "brava-trufado",
      categoryId: "burgers",
      name: "Brava Trufado",
      description:
        "Blend 180g, queijo brie maçaricado, rúcula, cebola roxa e maionese trufada no pão australiano.",
      price: 44.9,
      image: img("1586190848861-99aa4a171e90"),
      badge: "Novo",
      addonGroupIds: ["doneness", "burgerExtras", "sauces"],
    },
    {
      id: "chicken-crispy",
      categoryId: "burgers",
      name: "Chicken Crispy",
      description:
        "Sobrecoxa empanada na farinha panko, coleslaw da casa, picles e maionese de alho.",
      price: 34.9,
      image: img("1606755962773-d324e0a13086"),
      addonGroupIds: ["burgerExtras", "sauces"],
    },
    {
      id: "veggie-brava",
      categoryId: "burgers",
      name: "Veggie da Brava",
      description:
        "Burger de grão-de-bico e cogumelos, queijo coalho grelhado, tomate, alface e maionese verde.",
      price: 33.9,
      image: img("1603064752734-4c48eff53d05"),
      badge: "Vegetariano",
      addonGroupIds: ["burgerExtras", "sauces"],
    },

    // ---------- COMBOS ----------
    {
      id: "combo-classico",
      categoryId: "combos",
      name: "Combo Brava",
      description: "Burger à sua escolha + batata frita média + refrigerante lata.",
      price: 46.9,
      oldPrice: 52.7,
      image: img("1594212699903-ec8a3eca50f5"),
      featured: true,
      badge: "Economize R$ 5,80",
      addonGroupIds: ["comboBurger", "doneness", "comboDrink", "burgerExtras"],
    },
    {
      id: "combo-casal",
      categoryId: "combos",
      name: "Combo Casal",
      description:
        "2 Brava Clássico + porção grande de batata rústica + 2 refrigerantes lata.",
      price: 89.9,
      oldPrice: 102.6,
      image: img("1512152272829-e3139592d56f"),
      serves: "Serve 2 pessoas",
      addonGroupIds: ["doneness", "burgerExtras"],
    },
    {
      id: "combo-grill",
      categoryId: "combos",
      name: "Brava Grill Mix",
      description:
        "Fraldinha na brasa, linguiça artesanal, frango, batata rústica, vinagrete e farofa da casa.",
      price: 119.9,
      image: img("1555939594-58d7cb561ad1"),
      serves: "Serve 3 pessoas",
      badge: "Para dividir",
    },

    // ---------- PORÇÕES ----------
    {
      id: "batata-cheddar-bacon",
      categoryId: "porcoes",
      name: "Fritas Cheddar & Bacon",
      description: "Batata frita crocante coberta com cheddar cremoso e bacon em cubos.",
      price: 32.9,
      image: img("1573080496219-bb080dd4f877"),
      featured: true,
      addonGroupIds: ["sauces"],
    },
    {
      id: "batata-rustica",
      categoryId: "porcoes",
      name: "Batata Rústica",
      description: "Batatas com casca, alecrim, alho confitado e flor de sal. 400g.",
      price: 24.9,
      image: img("1630431341973-02e1b662ec35"),
      addonGroupIds: ["sauces"],
    },
    {
      id: "batata-tradicional",
      categoryId: "porcoes",
      name: "Fritas Tradicionais",
      description: "Batata palito sequinha com sal. Porção individual de 250g.",
      price: 18.9,
      image: img("1630384060421-cb20d0e0649d"),
      addonGroupIds: ["sauces"],
    },
    {
      id: "onion-rings",
      categoryId: "porcoes",
      name: "Onion Rings",
      description: "Anéis de cebola empanados na cerveja, com molho barbecue. 12 unidades.",
      price: 26.9,
      image: img("1639024471283-03518883512d"),
      addonGroupIds: ["sauces"],
    },
    {
      id: "chicken-tiras",
      categoryId: "porcoes",
      name: "Tiras de Frango Crocantes",
      description: "Tiras de peito empanadas na panko, com maionese de alho. 400g.",
      price: 34.9,
      image: img("1562967914-608f82629710"),
      addonGroupIds: ["sauces"],
    },
    {
      id: "asinhas-bbq",
      categoryId: "porcoes",
      name: "Asinhas Barbecue",
      description: "Asinhas assadas na brasa e glaceadas no barbecue defumado. 10 unidades.",
      price: 36.9,
      image: img("1600555379765-f82335a7b1b0"),
      available: false,
    },

    // ---------- BEBIDAS ----------
    {
      id: "coca-lata",
      categoryId: "bebidas",
      name: "Coca-Cola Lata",
      description: "350ml, bem gelada. Original ou Zero.",
      price: 6.9,
      image: img("1622483767028-3f66f32aef97"),
    },
    {
      id: "refri-lata",
      categoryId: "bebidas",
      name: "Refrigerante Lata",
      description: "350ml — Guaraná, Fanta, Sprite ou Schweppes.",
      price: 6.5,
      image: img("1527960471264-932f39eb5846"),
      addonGroupIds: ["sodaFlavor"],
    },
    {
      id: "suco-natural",
      categoryId: "bebidas",
      name: "Suco Natural",
      description: "400ml, feito na hora, sem conservantes.",
      price: 11.9,
      image: img("1600271886742-f049cd451bba"),
      addonGroupIds: ["juiceFlavor"],
    },
    {
      id: "limonada-suica",
      categoryId: "bebidas",
      name: "Limonada Suíça",
      description: "Limão taiti batido com leite condensado e hortelã. 500ml.",
      price: 13.9,
      image: img("1513558161293-cdaf765ed2fd"),
    },
    {
      id: "milkshake",
      categoryId: "bebidas",
      name: "Milkshake Brava",
      description: "500ml com sorvete artesanal e chantilly.",
      price: 21.9,
      image: img("1572490122747-3968b75cc699"),
      featured: true,
      addonGroupIds: ["shakeFlavor"],
    },
  ],
};
