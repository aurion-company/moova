# MOOVA — Relatório Completo de Evoluções (Sessões Dezembro/2026)

> **Projeto:** MOOVA (`moovatickets.com.br`)  
> **Data de consolidação:** 29/12/2026  
> **Ambiente local:** Next.js 16.5.1 (Turbopack) em `http://localhost:3010`  
> **Status de validação:** `prisma validate` OK • Prisma Client `v6.19.3` gerado • `tsc --noEmit` (`apps/web-portal`) **0 erros** • Rotas principais validadas (`HTTP 200`).

---

## 1. Benchmark Competitivo (5 Players Brasileiros)

Foi realizada uma análise funcional, comercial e de layout/stack dos 5 concorrentes abaixo para mapear lacunas e incorporar o que cada um faz de melhor sem perder os diferenciais exclusivos do MOOVA:

| Player | Melhor Feature Incorporada ao MOOVA |
| :--- | :--- |
| **EasyTick** (`easytick.com.br`) | **Guest Checkout** (compra rápida sem criar senha) + **Impressão térmica 58mm** de ingressos e fichas |
| **Nova Oito** (`novaoito.com.br`) | **AI Event Builder** (criar evento via texto livre) + **Portaria Offline-First no Mobile** + **WhatsApp** + **Estacionamento** |
| **Use Ingresso** (`useingresso.com`) | **Calculadora transparente de taxas** (Comprador / 50-50 / Produtor) + **RBAC de equipe** + **Exportação CSV/PDF** + **BYO Gateway** |
| **Meu Bilhete** (`meubilhete.com.br`) | **Ingresso Reembolsável** (seguro opcional no checkout com estorno do valor nominal) |
| **Zig Tickets** (`zig.tickets`) | **Apple Wallet / Google Wallet com NFC** + **Pré-carga Cashless no checkout** + **API Pública v1 & Portal `/developers`** |

---

## 2. Fase 1 — Conversão, Receita e Paridade Rápida

### Schema Prisma & Motor Financeiro
- **`packages/database/prisma/schema.prisma`**: adicionados em `Order`:
  - `isGuestCheckout`, `guestEmail`, `guestPhone`
  - `isRefundable`, `refundableFeeCents`
  - `cashlessPreloadCents`, `parkingAddonCents`, `parkingQty`
- **`packages/shared-types/src/financial.ts`**:
  - Constantes: `REFUNDABLE_TICKET_FEE_PERCENT = 12`, `CASHLESS_PRELOAD_OPTIONS_CENTS = [5000, 10000, 20000]`, `CASHLESS_PRELOAD_BONUS_PERCENT = 5`, `PARKING_ADDON_PRICE_CENTS = 3500`.
  - `calculateOrderSplit` atualizado para separar receita líquida do produtor (ingressos + pré-carga bar + estacionamento) da receita Moova (taxa de serviço + seguro reembolsável) e calcular bônus de `+5%` em Moovs na pré-carga.

### Checkout & Wallet
- **`apps/web-portal/src/app/actions/create-order.ts`** & **`apps/web-portal/src/components/CheckoutDrawer.tsx`**:
  - **Guest Checkout:** cria/reaproveita `User` por e-mail sem exigir senha.
  - **Ingresso Reembolsável (+12%):** toggle opcional no Passo 1.
  - **Pré-carga Cashless (R$ 50 / R$ 100 / R$ 200):** cria `NfcCashlessTag` vinculada ao evento e credita `+5%` em Moovs.
  - **Estacionamento Antecipado:** contador de vagas integrado ao split do produtor.
- **`apps/web-portal/src/app/actions/wallet-actions.ts`**, **`wallet-squad-data.ts`** e **`WalletClient.tsx`**:
  - Nova action `requestTicketRefundAction` (valida titularidade, status e janela de 24h antes do evento, devolve unidade ao lote e estorna valor nominal).
  - Selo **Reembolsável** e botão **Reembolsar** nos cards da `/wallet`.

### Transparência B2B & Exportações
- **`apps/web-portal/src/app/para-produtores/page.tsx`**: calculadora interativa conectada ao `calculateOrderSplit` com seletor **Comprador / 50-50 / Produtor** e slider de taxa (`6,5%` a `12%`).
- **`apps/web-portal/src/lib/partner-export.ts`** + **`PartnerDashboardClient.tsx`** (aba *Financeiro & Split*):
  - **Central de Exportações:** `Borderô Financeiro (CSV UTF-8 com BOM)`, `Borderô Gerencial (PDF imprimível)`, `Lista de Compradores & Check-in (CSV)` e `Relatório de Promoters & Comissões (CSV)`.

---

## 3. Fase 2 — Operação Real de Eventos, RBAC, Impressão 58mm & Mobile Portaria

- **RBAC de Equipe por Organização:**
  - Enum `OrgMemberRole` (`OWNER`, `ADMIN`, `PRODUCER`, `FINANCE`, `POS`, `VALIDATOR`) e model `OrganizationMember` no `schema.prisma`.
  - Server actions em **`apps/web-portal/src/app/actions/org-member-actions.ts`**.
  - Painel **`apps/web-portal/src/components/PartnerTeamRbacPanel.tsx`** integrado no `/parceiro`.
- **Impressão Térmica 58mm / 80mm + ESC/POS:**
  - **`apps/web-portal/src/lib/thermal-print.ts`**: `printThermalBarTokens58mm` (1 ficha destacável por unidade), `printThermalTicket58mm` (ingresso físico) e `buildEscPosReceiptBytes` (payload binário ESC/POS pronto para impressoras Bluetooth/USB).
  - Botão **Imprimir Ficha Térmica (58mm)** integrado em **`BarDigitalClient.tsx`** (somando-se ao Totem).
- **App Mobile B2B — Portaria Offline-First:**
  - Nova aba **`apps/mobile-app/app/(tabs)/portaria.tsx`** registrada em `_layout.tsx`: alternância **Offline ↔ Online**, perfis **Validador Portaria / PDV**, cache local de ingressos, feedback visual imediato (Verde / Amarelo / Vermelho) e fila local de sincronização (`wasOffline`).

---

## 4. Desenhador de Estacionamento & Apple/Google Wallet com NFC

- **Parking Map Builder (`/parceiro/estacionamento-builder`):**
  - **`apps/web-portal/src/components/ParkingMapBuilder.tsx`** + rota **`apps/web-portal/src/app/parceiro/estacionamento-builder/page.tsx`**.
  - Planta interativa `14 × 10` com pintura por arrasto (*drag-to-paint*), 9 ferramentas (`Vaga Padrão`, `VIP Coberta`, `PCD`, `Moto`, `Valet`, `Via/Corredor`, `Cancela Entrada`, `Cancela Saída`, `Borracha`), tarifa configurável por tipo, KPIs ao vivo, Modo Preview do motorista, salvamento local e exportação JSON.
- **Apple Wallet (NFC VAS) & Google Wallet (Smart Tap NFC):**
  - **`apps/web-portal/src/app/api/wallet-pass/route.ts`**: gera manifestos padronizados (`pass.json` com bloco `nfc` + QR fallback para Apple; `genericObject`/`eventTicketObject` com `smartTapRedemptionValue` para Google) tanto para o **Cartão MOOVA Pass & Cashless** quanto para **Ingressos Individuais**.
  - Botões **Apple Wallet (NFC)**, **Google Wallet (NFC)** e **Wallet NFC** + modal de preview/download integrados em **`WalletClient.tsx`**.

---

## 5. Sincronização entre PCs & Correção de Infraestrutura

- **Inventário do que já veio pronto do outro PC (evitando retrabalho):**
  - Microserviço Rust **`services/moova-ledger-core`** (`http://localhost:8090`, ledger de dupla entrada `i64`, TOTP 15s anti-replay, reserva atômica de estoque).
  - Bridges mobile NFC (`apps/mobile-app/src/services/nfc-pay-bridge.ts` e `tap-to-pay-orchestrator.ts`).
  - Cartão 3D (`MoovaCard3D.tsx`), checkout Moova Pass via Asaas (`MoovaPassAsaasModal.tsx`), pré-venda de bar (`EventBarPresaleSection.tsx`), seletor de estacionamento no evento (`EventParkingSelector.tsx`), OAuth Google/Apple + Admin Vault, Moderação/Segurança, `OfficialResaleModal`, `SecureTicketTransferModal`, `NoPhoneFacialCheckinModal`, `public/sw.js` e SEO completo (`sitemap.ts`, `robots.ts`, `opengraph-image.tsx`).
- **Correção de Build Error (`Can't resolve '@moova/database'`):**
  - Identificados e corrigidos os *Junctions* de workspace em `node_modules/@moova/*` e `node_modules/web-portal` que ainda apontavam para o diretório antigo do outro PC (`...\@@ Ticket\Ticket\...`).

---

## 6. Fases 3 e 4 — AI Event Builder, WhatsApp, API Pública `/developers` & BYO Gateway

- **AI Event Builder:**
  - **`apps/web-portal/src/app/api/ai/event-builder/route.ts`** (Gemini API quando `GEMINI_API_KEY` está configurada + parser inteligente PT-BR local) + **`PartnerAiEventBuilderPanel.tsx`** no `/parceiro`.
- **Entrega de Ingresso via WhatsApp:**
  - **`apps/web-portal/src/app/api/whatsapp/send-ticket/route.ts`** (Evolution API + WhatsApp Cloud API Meta + fallback `wa.me`) integrado na tela de sucesso do **`CheckoutDrawer.tsx`**.
- **API Pública v1, OpenAPI 3.1 & Portal `/developers`:**
  - Models `OrgApiKey` e `OrgWebhookEndpoint` adicionados ao `schema.prisma`.
  - Endpoints **`GET /api/v1/events`** e **`GET /api/v1/openapi.json`**.
  - Portal interativo **`apps/web-portal/src/app/developers/page.tsx`** com gerador/rotação de API Key sandbox, exemplos `cURL`, catálogo de Webhooks (`HMAC-SHA256`) e Playground JSON ao vivo.
- **BYO Gateway (Recebimento Imediato):**
  - Campos `payoutMode`, `byoGatewayProvider` e `byoGatewayAccountId` em `Organization` (`schema.prisma`).
  - Painel **`PartnerByoGatewayPanel.tsx`** na aba *Financeiro & Split* do `/parceiro` (Split Nativo vs. Conta Própria Mercado Pago / Asaas / PagSeguro).

---

## 7. Bibliotecas Open-Source (GitHub), Scroll Personalizado & Blindagem iOS/Patrocinados

- **Pacotes instalados em `apps/web-portal`:**
  - `sonner` (toasts empilháveis glassmorphism), `canvas-confetti` + `@types/canvas-confetti` (celebração na confirmação do pedido), `@number-flow/react` (números animados no total do checkout), `lenis` (smooth scroll cinematográfico no desktop), `cmdk` (Command Palette global `Ctrl+K` / `Cmd+K`), `embla-carousel-react` + `embla-carousel-autoplay`, `clsx` + `tailwind-merge` (`src/lib/cn.ts`).
- **Provider global:** **`apps/web-portal/src/components/MoovaExperienceProvider.tsx`** plugado em `layout.tsx`.
- **Scroll Personalizado & Blindagem iOS / Anúncios Patrocinados (Instagram, Facebook, TikTok, WhatsApp WebView):**
  - **`apps/web-portal/src/app/globals.css`**: scrollbar personalizada MOOVA (`8px`, gradiente `#b15edb → #963ebf → #ebcb7f`), classe `.moova-scroll-thin`, `color-scheme: dark`, `padding-bottom: env(safe-area-inset-bottom)`, remoção de `overflow-x: clip` da tag `html` (preservando `position: sticky` no Safari iOS) e trava `@supports (-webkit-touch-callout: none)` com `font-size: 16px !important` em inputs para zerar auto-zoom no iPhone.
  - **`MoovaExperienceProvider.tsx`**: `detectInAppBrowser()` desativa automaticamente o `Lenis` em iOS, dispositivos touch e WebViews de anúncios patrocinados (preservando 120Hz nativo e evitando travamento de WKWebView) + `data-lenis-prevent` no `CheckoutDrawer`.

---

## 8. Skills Instaladas & Cirurgia de Copy + Design (Anti-AI-Slop + Steve Jobs + CRO)

### Skills instaladas em `C:\Users\Corttex\.gemini\config\skills\`
- **Sob medida (PT-BR):** `steve-jobs-product-critic`, `anti-ai-slop-ptbr`.
- **GitHub:** `unslop-design` (`marcosnovo/unslop-design`), `no-ai-slop` (`petergyang/no-ai-slop`), `mkt-copywriting`, `mkt-copy-editing`, `mkt-marketing-psychology`, `mkt-ad-creative` (`coreyhaines31/marketingskills`), `mentor-steve-jobs`, `mentor-elon-musk`, `mentor-bill-gates` (`K-Dense-AI/mimeographs`).
- **Contexto do Design System:** criado **`.unslop/context.md`** registrando `#b15edb` e `#ebcb7f` como cores oficiais da logo MOOVA.

### Melhorias aplicadas no Produto
- **Placar `unslop-design` na Home:** evoluiu de **`17/100`** para **`54/100`** (**+37 pontos**), zerando glows neon (`#32`), inputs sem `:focus-visible` (`#53`), texto branco semitransparente (`#22`), animações sem `reduced-motion` (`#63`) e larguras fixas `400px+` (`#57`).
- **`/para-produtores`:** eliminada contradição de taxas no topo, removido clichê *"Mais do que uma plataforma..."* e *"v2"*; novo Hero direto: **"Venda o ingresso, o bar e a vaga."**
- **Home (`HomeClient.tsx` + `i18n.ts` + `AppShowcaseBanner.tsx` + `MinhaGaleraShowcase.tsx`):**
  - Categorias reduzidas de 16 para **6 essenciais** (`Em alta`, `Festas e Shows`, `Gastronomia`, `Teatro e Stand-up`, `Gratuitos`, `Passeios e Guias`).
  - Hero limpo (sem pílula decorativa, sem `truncate` cortando `<h1>`, sem shimmer artificial).
  - Copy PT-BR reescrita sem vícios de IA (*"O que rola esta semana"*, *"eventos abertos"*, *"Onde comer em Brasília"*, *"Roteiros da cidade"*).
  - Seção de **Guias / Roteiros da cidade** movida para ficar exatamente entre **Minha Galera** (`MinhaGaleraShowcase`) e **Encontre seu próximo rolê / Revenda** (`HomeDiscoverResellShowcase`).
- **`/moova-pass` & `CheckoutDrawer.tsx` (`mkt-copywriting` + `mkt-marketing-psychology`):**
  - `/moova-pass` abre por padrão no plano **Anual (25% OFF)** com preço mensal riscado (Ancoragem), *Payback Framing* (*"Se paga em 1 ingresso + 1 jantar por mês"*) e *Risk Reversal* (*"cancele em 1 clique na Wallet"*).
  - `CheckoutDrawer` com *Loss Aversion* real na linha da taxa (*"Com Moova Pass Black você economizaria R$ XX,XX nesta compra"*), framing de ganho imediato no Cashless e linha de confiança no botão final.

---

## 9. Checklist de Variáveis de Ambiente para Produção

Para ativar os conectores reais (atualmente operando com fallback/preview seguro no ambiente local):

```env
# IA (AI Event Builder)
GEMINI_API_KEY=

# WhatsApp (escolher Evolution API ou Meta Cloud API)
EVOLUTION_API_URL=
EVOLUTION_API_KEY=
EVOLUTION_INSTANCE=
WHATSAPP_CLOUD_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=

# Apple Wallet (.pkpass + NFC VAS)
APPLE_PASS_TYPE_ID=
APPLE_TEAM_ID=
APPLE_PASS_CERT_PEM=
APPLE_VAS_NFC_PUBLIC_KEY=

# Google Wallet (Smart Tap NFC)
GOOGLE_WALLET_ISSUER_ID=
GOOGLE_WALLET_SERVICE_ACCOUNT=
GOOGLE_WALLET_PRIVATE_KEY=

# Banco de dados (rodar migração quando PostgreSQL estiver ativo)
# npm run db:migrate
```
