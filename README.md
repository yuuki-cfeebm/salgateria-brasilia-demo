# Cardápio Digital multi-loja (Brava Burger · Salgateria Nova Brasília)

Cardápio digital mobile-first com sacola, checkout sem login e envio do pedido formatado para o WhatsApp da loja.
Feito em **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + lucide-react**. Não usa banco de dados nem backend.

Cada loja tem sua pasta de dados e sua rota:

| Rota | Loja | Fluxo |
|---|---|---|
| `/` | loja padrão (Brava, ou a definida em `DEFAULT_STORE`) | — |
| `/brava` | Brava Burger & Grill (demo de hamburgueria, tema escuro) | Delivery: bairros, taxa, pedido mínimo |
| `/salgateria-nova-brasilia` | Salgateria Nova Brasília (protótipo, tema claro) | Encomenda: cento de fritos ou de assados, data/horário, retirada no balcão |

## Rodando localmente

Requer Node.js 18.18 ou superior.

```bash
npm install
npm run dev        # http://localhost:3000/salgateria-nova-brasilia
```

Outros scripts:

```bash
npm run build      # build de produção (inclui lint e checagem de tipos)
npm run start      # servir o build
npm run lint       # ESLint
npm run typecheck  # checagem de tipos
```

## Estrutura

```
src/
├── app/
│   ├── layout.tsx              fontes e metadataBase
│   ├── page.tsx                "/" → loja padrão
│   ├── [store]/page.tsx        "/brava", "/salgateria-nova-brasilia" (metadados/OG por loja)
│   └── og/[store]/route.tsx    imagem de prévia do link (lojas sem foto de capa)
├── stores/
│   ├── index.ts                ← REGISTRO DAS LOJAS (rota → config)
│   ├── brava/config.ts         dados + cardápio da Brava
│   └── salgateria-nova-brasilia/
│       ├── config.ts           ← DADOS DA LOJA (contatos, horário, encomendas, entrega, WhatsApp, cores)
│       └── products.ts         ← CARDÁPIO (categorias, produtos, sabores, preços)
├── components/
│   ├── Menu.tsx                página principal (escolhe o fluxo pela config da loja)
│   ├── StorePage.tsx           tema + providers de uma loja
│   ├── StoreHeader/InfoSheet/CartSheet   fluxo delivery (Brava)
│   ├── encomenda/              fluxo encomenda (salgateria)
│   │   ├── FacadeHeader.tsx       cabeçalho com as cores da fachada
│   │   ├── MixBuilderSheet.tsx    "monte seu cento" (sabores de 10 em 10, fecha em 50/100)
│   │   ├── EncomendaCartSheet.tsx sacola → checkout (data, horário, entrega) → WhatsApp
│   │   ├── AboutSection.tsx       "Como encomendar", endereço, horário, telefones
│   │   └── DevNotice.tsx          aviso de TODO (só em `npm run dev`)
│   └── …                       cards, sheets e peças compartilhadas
├── context/                    StoreContext (loja atual) e CartContext (sacola no localStorage)
├── lib/
│   ├── mix.ts                  preço por cento/meio cento e nomes ("1 cento misto")
│   ├── schedule.ts             datas/horários válidos (antecedência, dias fechados, fuso da loja)
│   ├── encomenda.ts            mensagem do WhatsApp da salgateria
│   ├── order.ts                mensagem do WhatsApp da Brava
│   ├── theme.ts                cores/fontes por loja (variáveis CSS)
│   └── storeMetadata.ts        título, descrição e Open Graph por loja
└── types/                      tipos TypeScript
```

## Salgateria: como editar

**Dados da loja**: `src/stores/salgateria-nova-brasilia/config.ts`

| Campo | O que é |
|---|---|
| `WHATSAPP_NUMBER` | Número que recebe os pedidos (só dígitos, `55` + DDD + número). Enquanto for o placeholder, o checkout mostra a mensagem para copiar |
| `LEAD_TIME_HOURS` / `orders.leadTimeHours` | Antecedência mínima das encomendas (padrão 24h) |
| `openingHours` | Horário por dia (índice 0 = domingo). Dias `closed` ficam bloqueados na agenda |
| `orders.blockedDates` | Feriados sem atendimento (`"2026-12-25"`) |
| `orders.slotMinutes` / `maxDaysAhead` | Intervalo entre horários oferecidos e até quantos dias à frente |
| `orders.sameDayEnabled` | "Pedido para hoje" (retirada no balcão, só unidades e bebidas, com a loja aberta). Desligado na salgateria: tudo pelo site é encomenda e o seletor some |
| `orders.delivery.enabled` | Opção de entrega (taxa "a combinar pelo WhatsApp"). Desligada: a loja só trabalha com retirada |
| `phones`, `instagram`, `address`, `mapsUrl`, `rating` | Contato e localização |
| `theme` | Cores (vermelho da fachada, amarelo do letreiro), fonte e placeholder das fotos |
| `texts.notOrderableBadge` / `notOrderableNotice` | Selo e aviso dos itens só de balcão: salgados avulsos e bebidas |

**Cardápio**: `src/stores/salgateria-nova-brasilia/products.ts`

- Há dois centos, **fritos** e **assados** (não se misturam). `kind: "mix"` abre o "monte seu cento". Em `mix` ficam `pricePerHundred`, `pricePerHalf`, o incremento (`step`), o fechamento (`batch: 50`) e os sabores. Um sabor pode cobrar a mais com `extraPerHundred`.
- `orderable: false` deixa o item só como vitrine: aparece com foto, descrição e preço, mas sem botão de pedir. É o caso dos **salgados avulsos** (preço único em `PRECO_AVULSO`) e das **bebidas** (refrigerante lata e suco do dia), vendidos e consumidos só no balcão.
- `kind: "pack"` é um pacote fechado (só por encomenda). Sem `kind`, o item é vendido por unidade.
- `tags: ["frito" | "assado" | "congelado"]` viram etiquetas no card.
- `image: ""` mostra o placeholder ilustrado. Para usar uma foto real, coloque o arquivo em `public/produtos/` e use `image: "/produtos/coxinha.jpg"`.
- `examplePrice: true` marca preço de exemplo. Enquanto houver algum, a página mostra "Preços ilustrativos".

O formato dos dados é plano (listas de objetos), pensado para migrar depois para uma planilha ou um painel admin.

## Adicionando outra loja

1. Copie a pasta de uma loja parecida em `src/stores/<nova-loja>/` e ajuste os dados (`checkoutFlow: "delivery"` ou `"encomenda"`).
2. Registre em `src/stores/index.ts`. A rota `/<nova-loja>` é criada automaticamente no build.

## Deploy na Vercel

**Opção A: mesmo projeto, uma rota por loja.** Importe o repositório na Vercel (framework Next.js, sem configuração extra). As lojas ficam em `https://<projeto>.vercel.app/brava` e `/salgateria-nova-brasilia`, e a `/` continua sendo a Brava.

**Opção B: projeto separado para a salgateria** (domínio próprio para mostrar ao dono). Crie outro projeto na Vercel apontando para o mesmo repositório e defina:

| Variável | Valor |
|---|---|
| `DEFAULT_STORE` | `salgateria-nova-brasilia` (a `/` passa a abrir a salgateria) |
| `NEXT_PUBLIC_SITE_URL` | URL final, ex.: `https://salgaterianovabrasilia.com.br` (opcional; sem ela usa o domínio de produção da Vercel nos links de prévia) |

Via CLI: `npx vercel` (preview) e `npx vercel --prod`.

Para conferir a prévia do link no WhatsApp, cole a URL publicada em uma conversa. A imagem vem de `/og/salgateria-nova-brasilia`.

## Comportamentos

- A sacola e os dados do cliente ficam salvos no navegador (por loja, com `try/catch`), então quem volta encontra tudo preenchido.
- Itens iguais (mesmo produto, opções, sabores e observação) são somados na sacola em vez de duplicados.
- Salgateria: o cento só entra na sacola em múltiplos de 50. Salgados avulsos não podem ser pedidos. A encomenda valida data, horário, antecedência e dias fechados no fuso de São Paulo, independente do fuso do celular.
- Brava: o checkout bloqueia o envio abaixo do pedido mínimo, sem as opções obrigatórias, sem bairro/endereço na entrega e com troco menor que o total.
