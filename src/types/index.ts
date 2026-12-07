export type AddonOption = {
  id: string;
  name: string;
  /** Preço adicional em reais (0 = grátis) */
  price: number;
  description?: string;
};

export type AddonGroup = {
  id: string;
  title: string;
  subtitle?: string;
  /** "single" = escolha única (radio) · "multiple" = vários (checkbox) */
  type: "single" | "multiple";
  required?: boolean;
  /** Máximo de opções selecionáveis em grupos "multiple" */
  max?: number;
  options: AddonOption[];
};

export type Category = {
  id: string;
  name: string;
  description?: string;
};

/** Selos de tipo de preparo (aparecem como etiquetas no card) */
export type ProductTag = "frito" | "assado" | "congelado";

/** Um sabor que pode entrar no cento/meio cento */
export type MixFlavor = {
  id: string;
  name: string;
  tag?: ProductTag;
  /** Acréscimo opcional a cada 100 unidades deste sabor (ex: 5 = +R$ 5,00 por cento). Padrão 0. */
  extraPerHundred?: number;
  /** false = sabor indisponível no momento */
  available?: boolean;
};

/** Regras do "monte seu cento" */
export type MixConfig = {
  /** Complemento do nome na sacola/mensagem: "1 cento de fritos". Sem ele: "1 cento misto" */
  itemLabel?: string;
  /** Incremento de cada sabor (ex: 10 em 10) */
  step: number;
  /** O pedido fecha em múltiplos deste número (50 = meio cento) */
  batch: number;
  /** Preço do cento (100 unidades) */
  pricePerHundred: number;
  /** Preço do meio cento (50 unidades) */
  pricePerHalf: number;
  /** Limite de unidades em um único pedido montado */
  maxUnits: number;
  flavors: MixFlavor[];
};

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  /** Preço do item. Em itens "mix" é o preço do cento (usado só para exibição). */
  price: number;
  /** Preço "de" riscado (promoção) */
  oldPrice?: number;
  /** URL ou caminho em /public. Vazio = placeholder ilustrado. */
  image: string;
  /** Aparece na seção "Destaques" */
  featured?: boolean;
  /** Selo no card, ex: "Mais pedido", "Novo" */
  badge?: string;
  /** Ex: "Serve 2 pessoas" */
  serves?: string;
  addonGroupIds?: string[];
  /** false = aparece como "Esgotado" */
  available?: boolean;
  /**
   * "unit" (padrão) = vendido por unidade · "mix" = monte seu cento (sabores) ·
   * "pack" = pacote fechado (ex: congelados)
   */
  kind?: "unit" | "mix" | "pack";
  mix?: MixConfig;
  tags?: ProductTag[];
  /** Texto curto ao lado do preço, ex: "a unidade", "pacote c/ 50" */
  priceNote?: string;
  /** Só pode ser pedido como encomenda (padrão: true para "mix" e "pack") */
  encomendaOnly?: boolean;
  /** false = só vitrine (ex.: vendido só no balcão). Mostra foto, descrição e preço, sem botão de pedir. */
  orderable?: boolean;
  /** Preço de exemplo, ainda não confirmado pela loja. Procure por "examplePrice: true" para trocar. */
  examplePrice?: boolean;
};

export type Neighborhood = {
  id: string;
  name: string;
  fee: number;
};

export type OpeningDay =
  | { label: string; open: string; close: string }
  | { label: string; closed: true };

export type PaymentMethod = "pix" | "card" | "cash";

/** Cores do tema. Omitido = tema escuro padrão (definido em globals.css). */
export type ThemePalette = {
  colorScheme: "light" | "dark";
  bg: string;
  surface: string;
  surface2: string;
  surface3: string;
  line: string;
  fg: string;
  muted: string;
  subtle: string;
  accent: string;
  accentForeground: string;
  success: string;
  danger: string;
};

export type StoreConfigBase = {
  /** Identificador interno (também usado nas chaves do localStorage) */
  slug: string;
  name: string;
  slogan: string;
  description: string;
  /** Somente números com DDI + DDD. Ex: 5511999999999 */
  whatsapp: string;
  phoneDisplay: string;
  instagram?: string;
  address: string;
  mapsUrl?: string;
  rating?: { value: number; count: string; source?: string };
  images: {
    /** Foto de capa. Vazio = cabeçalho ilustrado (fachada) */
    banner: string;
    /** Opcional — se vazio, é exibido o ícone padrão com as iniciais */
    logo?: string;
  };
  theme: {
    /** Cor de destaque (botões, abas ativas, preços) */
    primary: string;
    /** Cor do texto sobre a cor de destaque */
    primaryForeground: string;
    /** Cor da barra do navegador no celular */
    browserColor?: string;
    /** Fonte dos títulos */
    displayFont?: "bricolage" | "baloo";
    /** Desenho exibido nos produtos sem foto */
    placeholder?: "utensils" | "salgado";
    palette?: ThemePalette;
  };
  /** Índice 0 = Domingo … 6 = Sábado. Horários que viram a madrugada (ex: 18:00–01:00) são suportados. */
  openingHours: OpeningDay[];
  timezone: string;
  /** true = sempre exibe "Aberto agora" (útil para demonstração) */
  forceOpen: boolean;
  paymentMethods: PaymentMethod[];
  featuredTitle: string;
  featuredSubtitle?: string;
  texts?: {
    searchPlaceholder?: string;
    searchEmptyHint?: string;
    notesPlaceholder?: string;
    /** Aviso nos itens com orderable: false */
    notOrderableNotice?: string;
    /** Selo nos cards dos itens com orderable: false */
    notOrderableBadge?: string;
  };
  categories: Category[];
  addonGroups: Record<string, AddonGroup>;
  products: Product[];
};

/** Loja de delivery (fluxo original da Brava) */
export type DeliveryStoreConfig = StoreConfigBase & {
  checkoutFlow: "delivery";
  delivery: {
    estimatedTime: string;
    pickupTime: string;
    minimumOrder: number;
    neighborhoods: Neighborhood[];
  };
  pix: { key: string; keyType: string; holder: string };
};

export type PhoneContact = {
  display: string;
  /** Formato E.164 para o link tel:, ex: +551134125953 */
  tel: string;
};

/** Loja que trabalha com encomendas (salgateria, doceria…) */
export type EncomendaStoreConfig = StoreConfigBase & {
  checkoutFlow: "encomenda";
  phones: PhoneContact[];
  /** Etiquetas exibidas no cabeçalho, ex: "Encomendas para festas" */
  highlights: string[];
  priceRange?: string;
  /** Aviso exibido quando algum produto tem examplePrice: true */
  examplePricesNotice: string;
  orders: {
    /** Antecedência mínima da encomenda, em horas */
    leadTimeHours: number;
    /** Intervalo entre os horários oferecidos, em minutos */
    slotMinutes: number;
    /** Até quantos dias à frente aceita encomendas */
    maxDaysAhead: number;
    /** Datas sem atendimento além dos dias fechados (feriados), formato AAAA-MM-DD */
    blockedDates: string[];
    /** Permite "Pedido para hoje" (retirada no balcão, só itens de unidade/bebidas) */
    sameDayEnabled: boolean;
    delivery: {
      enabled: boolean;
      feeLabel: string;
    };
    /** Passo a passo exibido em "Como encomendar" */
    howTo: string[];
  };
};

export type StoreConfig = DeliveryStoreConfig | EncomendaStoreConfig;

export type SelectedOption = {
  groupId: string;
  groupTitle: string;
  optionId: string;
  name: string;
  price: number;
};

/** Um sabor escolhido dentro de um cento montado */
export type MixSelection = {
  flavorId: string;
  name: string;
  quantity: number;
};

export type CartItem = {
  /** Chave única: produto + opções + sabores + observação (itens iguais são somados) */
  key: string;
  productId: string;
  name: string;
  image: string;
  basePrice: number;
  options: SelectedOption[];
  notes: string;
  quantity: number;
  /** Sabores do cento montado (somente itens "mix") */
  mix?: MixSelection[];
  /** Exige encomenda (não entra em "Pedido para hoje") */
  encomendaOnly?: boolean;
};
