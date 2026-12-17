# Arquitetura de Telas & Fluxos Principais (User Journey)

Mapeamento das rotas e telas dos três ecossistemas do **Moova**.

---

## A. Ecossistema do Usuário (Web & App)

1. **Onboarding & Afinidades (`/onboarding` — meta: 30s)**
   - Login rápido: Apple, Google ou Telefone (OTP via SMS/WhatsApp).
   - Seleção visual de interesses em bolhas interativas (`interests_json`): Eletrônica, Sertanejo, Gastronomia Japonesa, Hambúrguer Artesanal, Teatro, Stand-up, Trilhas, Rooftops.
2. **Home Híbrida (`/`)**
   - **Hero Banner em Vídeo:** Teasers verticais/horizontais curtos dos eventos da semana.
   - **Abas de Contexto:** `Explorar Tudo` | `Eventos & Festas` | `Onde Comer` | `Teatro & Cultura` | `Guias Moova`.
   - **Carrossel "Perto de Você / Hoje":** Ordenado por geolocalização (`geo_lat`/`geo_lng`) e bairro (Asa Sul, Asa Norte, Sudoeste, Águas Claras).
3. **Página do Evento (`/eventos/[slug]`)**
   - Vídeo capa, Line-up clicável, "Quem vai" (amigos da rede/Squad), mapa do local, seleção de lotes com contador regressivo e CTA fixo **Comprar Ingressos**.
4. **Página do Restaurante (`/restaurantes/[slug]`)**
   - Galeria de fotos, selo de nota verificada (`avg_rating` + `verified_reviews_count`), botão **Reservar Mesa**, **Resgatar Benefício Moova Pass** e lista de avaliações reais (`is_verified = true`).
5. **Checkout em 3 Cliques (Bottom Sheet)**
   - **Passo 1:** Quantidade / setor + aplicação automática de saldo Moovs (se `>= R$ 50,00`) ou cupom.
   - **Passo 2:** Titulares dos ingressos com autocompletar de amigos do Moova Squad.
   - **Passo 3:** Pagamento Pix Copia e Cola / QR Code (aprovação instantânea) ou Cartão em 1 clique.
6. **Moova Squad (`/squads/[id]`)**
   - Chat/planejamento do grupo, enquetes de data/local (`squad_polls`), lista de quem já comprou e link de **Pagamento Rateado** (`squad_split_orders`).
7. **Carteira & Moova Pass (`/wallet`)**
   - Ingressos ativos com QR Code Dinâmico (TOTP renovado a cada 15s), botões **Transferir Ingresso** e **Colocar na Fila de Revenda**.
   - Extrato de Moovs (ganhos, usos e datas de expiração) e cartão digital **Moova Pass**.

---

## B. Ecossistema B2B (Produtor, Restaurante & Portaria)

1. **Dashboard do Parceiro (`/partner/dashboard` — Web)**
   - Gráfico de vendas por hora/dia, origem do tráfego (`promoter_links`), saldo disponível para saque e status do split.
2. **Criador de Eventos / Ofertas (`/partner/events/new`, `/partner/venues/offers`)**
   - Configuração de lotes (`DATE` ou `STOCK`), mapas de assentos/mesas, geração de cortesias nominais e links de promoters.
3. **App Moova Check-in (Mobile Portaria)**
   - Câmera em tela cheia, feedback sonoro/vibratório:
     - **Verde:** Liberado (`ALLOWED`)
     - **Vermelho:** Já utilizado / Inválido (`ALREADY_USED` / `INVALID`)
     - **Amarelo:** Ingresso VIP / Meia-entrada (`VIP_OR_HALF_PRICE`)
   - Operação 100% Offline (SQLite local) com sincronização automática em segundo plano.

---

## C. Super Admin (Torre de Controle — `/admin`)

1. **Visão Executiva (`/admin/overview`)**
   - GMV total, Receita Líquida (Taxas + Assinaturas Moova Pass + Ads), usuários ativos e fila de aprovações pendentes.
2. **Gestor de Parceiros & Taxas (`/admin/partners`)**
   - Aprovação de CNPJs, definição individual de `custom_fee_percent`, `payout_delay_days` e `allow_anticipation`.
3. **CMS Editorial & Vitrine (`/admin/cms`)**
   - Editor de guias temáticos (`editorial_guides`) com CTAs embutidos de compra/reserva (`editorial_guide_items`) e gestão de banners patrocinados (`sponsored_banners`).
