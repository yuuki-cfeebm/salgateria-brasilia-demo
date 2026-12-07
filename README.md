# Salgateria Nova Brasília · Cardápio e encomendas

Cardápio digital mobile-first da Salgateria Nova Brasília. O cliente monta o cento de fritos ou de assados, escolhe a data e o horário de retirada, e o pedido sai formatado para o WhatsApp da loja.
Feito em **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + lucide-react**. Não usa banco de dados nem backend.

## Rodando localmente

Requer Node.js 18.18 ou superior.

```bash
npm install
npm run dev        # http://localhost:3000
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
│   ├── page.tsx                página da loja (título, descrição e prévia do link)
│   └── og/route.tsx            imagem de prévia do link (enquanto não há foto de capa)
├── data/
│   ├── store.ts                ← DADOS DA LOJA (contatos, horário, encomendas, WhatsApp, cores)
│   └── products.ts             ← CARDÁPIO (categorias, produtos, sabores, preços)
├── components/
│   ├── Menu.tsx                página principal
│   ├── StorePage.tsx           tema + providers
│   ├── encomenda/
│   │   ├── FacadeHeader.tsx       cabeçalho com as cores da fachada
│   │   ├── MixBuilderSheet.tsx    "monte seu cento" (botões de 10 em 10 ou quantidade digitada; fecha em 50/100)
│   │   ├── EncomendaCartSheet.tsx sacola → checkout (data, horário) → WhatsApp
│   │   ├── AboutSection.tsx       "Como encomendar", endereço, horário, telefones
│   │   └── DevNotice.tsx          aviso de TODO (só em `npm run dev`)
│   └── …                       cards, sheets e peças compartilhadas
├── context/                    StoreContext (dados da loja) e CartContext (sacola no localStorage)
├── lib/
│   ├── mix.ts                  preço por cento/meio cento e nomes ("1 cento de fritos")
│   ├── schedule.ts             datas/horários válidos (antecedência, dias fechados, fuso da loja)
│   ├── encomenda.ts            mensagem e link do WhatsApp
│   ├── theme.ts                cores da config como variáveis CSS
│   └── storeMetadata.ts        título, descrição e Open Graph
└── types/                      tipos TypeScript
```

## Como editar

**Dados da loja**: `src/data/store.ts`

| Campo | O que é |
|---|---|
| `WHATSAPP_NUMBER` | Número que recebe os pedidos (só dígitos, `55` + DDD + número). Enquanto for inválido, o checkout mostra a mensagem para copiar |
| `LEAD_TIME_HOURS` / `orders.leadTimeHours` | Antecedência mínima das encomendas (padrão 24h) |
| `openingHours` | Horário por dia (índice 0 = domingo). Dias `closed` ficam bloqueados na agenda |
| `orders.blockedDates` | Feriados sem atendimento (`"2026-12-25"`) |
| `orders.slotMinutes` / `maxDaysAhead` | Intervalo entre horários oferecidos e até quantos dias à frente |
| `orders.sameDayEnabled` | "Pedido para hoje". Desligado: tudo pelo site é encomenda e o seletor some |
| `orders.delivery.enabled` | Opção de entrega (taxa "a combinar pelo WhatsApp"). Desligada: só retirada no balcão |
| `phones`, `instagram`, `address`, `mapsUrl`, `rating` | Contato e localização |
| `theme` | Cores (vermelho da fachada, amarelo do letreiro) e placeholder das fotos |
| `texts.notOrderableBadge` / `notOrderableNotice` | Selo e aviso dos itens só de balcão: salgados avulsos e bebidas |

**Cardápio**: `src/data/products.ts`

- Há dois centos, **fritos** e **assados** (não se misturam). `kind: "mix"` abre o "monte seu cento". Em `mix` ficam `pricePerHundred`, `pricePerHalf`, o incremento (`step`), o fechamento (`batch: 50`) e os sabores. Um sabor pode cobrar a mais com `extraPerHundred`.
- `orderable: false` deixa o item só como vitrine: aparece com foto, descrição e preço, mas sem botão de pedir. É o caso dos **salgados avulsos** (preço único em `PRECO_AVULSO`) e das **bebidas** (refrigerante lata e suco do dia), vendidos e consumidos só no balcão.
- `kind: "pack"` é um pacote fechado (só por encomenda). Sem `kind`, o item é vendido por unidade.
- `tags: ["frito" | "assado"]` viram etiquetas no card.
- `image: ""` mostra o placeholder ilustrado. Para usar uma foto real, coloque o arquivo em `public/produtos/` e use `image: "/produtos/coxinha.jpg"`.
- `examplePrice: true` marca preço de exemplo. Enquanto houver algum, a página mostra "Preços ilustrativos".

O formato dos dados é plano (listas de objetos), pensado para migrar depois para uma planilha ou um painel admin.

## Deploy na Vercel

Importe o repositório na Vercel (framework Next.js, sem configuração extra). O site fica na raiz do domínio.

| Variável (opcional) | Valor |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL final, ex.: `https://salgaterianovabrasilia.com.br`. Sem ela, os links de prévia usam o domínio de produção da Vercel |

Via CLI: `npx vercel` (preview) e `npx vercel --prod`.

Para conferir a prévia do link no WhatsApp, cole a URL publicada em uma conversa. A imagem vem de `/og`.

## Comportamentos

- A sacola e os dados do cliente ficam salvos no navegador (com `try/catch`), então quem volta encontra tudo preenchido.
- Itens iguais (mesmo produto, sabores e observação) são somados na sacola em vez de duplicados.
- O cento só entra na sacola em múltiplos de 50. Salgados avulsos e bebidas não podem ser pedidos.
- A encomenda valida data, horário, antecedência e dias fechados no fuso de São Paulo, independente do fuso do celular.
