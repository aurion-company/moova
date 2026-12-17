# Moova (`moovatickets.com.br`)

Plataforma híbrida de **bilheteria inteligente, descoberta gastronômica, clube de benefícios (Moova Pass / Moovs)** e **planejamento social em grupo (Moova Squad)**.

---

## Visão Geral da Arquitetura

O projeto está estruturado para suportar três ecossistemas integrados sobre uma mesma base de dados e motor financeiro:

1. **Ecossistema do Usuário (Web & App):** Onboarding por afinidades, Home híbrida geolocalizada, páginas de Eventos e Restaurantes, Checkout em 3 cliques, Moova Squad (rateio de pagamento) e Carteira com QR Code dinâmico (TOTP).
2. **Ecossistema B2B (Produtores, Restaurantes & Portaria):** Dashboard de vendas/origem de tráfego, criador de eventos/lotes/ofertas e App Moova Check-in com operação 100% offline.
3. **Super Admin (Torre de Controle):** Visão executiva (GMV, Receita Líquida), gestão de parceiros/taxas/split e CMS Editorial & Vitrine.

---

## Stack Recomendada

| Camada | Tecnologia | Justificativa |
| :--- | :--- | :--- |
| **Frontend Web (User + B2B + Admin)** | Next.js (App Router) + TypeScript + Tailwind CSS | SSR/SEO para páginas de eventos, restaurantes e guias editoriais; velocidade de entrega. |
| **App Mobile (User + Portaria)** | React Native (Expo) + TypeScript | Compartilhamento de tipos/contratos com a web; suporte nativo a câmera e SQLite offline para Check-in. |
| **Backend / API** | Node.js (NestJS ou Fastify) + TypeScript | Tipagem ponta a ponta, filas assíncronas e integração limpa com gateways de pagamento brasileiros. |
| **Banco de Dados** | PostgreSQL + PostGIS | Consistência ACID para ledger financeiro/split e consultas geoespaciais ("Perto de Você"). |
| **ORM** | Prisma | Schema declarativo, migrations seguras e tipagem forte. |
| **Cache & Filas** | Redis + BullMQ | Lock de estoque de ingressos no checkout, expiração de carrinho/rateio e processamento de webhooks. |
| **Pagamentos & Split** | Pagar.me / Asaas / Mercado Pago (Split nativo) | Split automático no gateway evitando bitributação sobre o valor do produtor. |
| **Mídia & Vídeo** | Cloudflare R2 + Cloudflare Stream | Entrega rápida de vídeos curtos no Hero Banner e galerias de restaurantes. |

---

## Estrutura do Repositório

```text
.
├── docs/
│   ├── architecture.md       # Arquitetura de sistemas, segurança TOTP e check-in offline
│   ├── financial-engine.md   # Regras de Split, Cashback (Moovs), rateio e prevenção de bitributação
│   ├── user-journeys.md      # Mapeamento detalhado de telas (User, B2B, Super Admin)
│   └── api-contracts.md      # Principais endpoints REST e fluxos de webhook
├── prisma/
│   └── schema.prisma         # Modelagem completa PostgreSQL/Prisma
├── .env.example              # Variáveis de ambiente necessárias
├── .gitignore
├── package.json              # Scripts utilitários (Prisma generate/migrate/studio)
└── README.md
```

---

## Primeiros Passos (Banco de Dados)

1. Copie `.env.example` para `.env` e configure a `DATABASE_URL` do PostgreSQL.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Gere o cliente Prisma e valide o schema:
   ```bash
   npx prisma validate
   npx prisma generate
   ```
4. Crie a primeira migration em ambiente de desenvolvimento:
   ```bash
   npx prisma migrate dev --name init_moova
   ```
