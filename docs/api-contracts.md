# Contratos Iniciais da API REST — Moova

Prefixo base: `/api/v1`

---

## 1. Auth & Onboarding
- `POST /auth/otp/request` — Envia OTP via SMS/WhatsApp.
- `POST /auth/otp/verify` — Valida OTP e retorna JWT + Refresh Token.
- `POST /auth/oauth` — Login social (Apple / Google).
- `PATCH /users/me/interests` — Salva bolhas de afinidade (`interests_json`).

## 2. Descoberta (Home, Eventos, Restaurantes & Guias)
- `GET /discover/home?lat=&lng=&tab=&neighborhood=` — Retorna Hero Videos, carrossel "Perto de Você / Hoje" e destaques personalizados.
- `GET /events/:slug` — Detalhes do evento, lotes ativos, lineup e amigos que vão.
- `GET /venues/:slug` — Detalhes do restaurante, benefícios Moova Pass e avaliações verificadas.
- `GET /guides` & `GET /guides/:slug` — Guias editoriais com CTAs de eventos/restaurantes.

## 3. Checkout, Pagamentos & Moova Squad
- `POST /orders/preview` — Calcula `subtotal_cents`, `platform_fee`, `cashback_used` (validando trava de R$ 50,00) e `total_gross`.
- `POST /orders` — Cria pedido, trava estoque e gera cobrança com Split no gateway (Pix ou Cartão).
- `POST /webhooks/gateway` — Recebe confirmação de pagamento, emite `tickets` com `totp_secret` e credita cashback em `wallet_ledger`.
- `POST /squads` — Cria grupo Moova Squad.
- `POST /squads/:id/polls` & `POST /squads/:id/polls/:pollId/vote` — Enquetes do grupo.
- `POST /squads/:id/split-orders` — Cria carrinho de pagamento rateado com link individual por membro.

## 4. Carteira, Ingressos & Revenda
- `GET /wallet/tickets` — Lista ingressos ativos do usuário (inclui `totp_secret` para geração offline do QR dinâmico).
- `GET /wallet/moovs` — Saldo disponível, extrato e valores prestes a expirar.
- `POST /tickets/:id/transfer` — Transfere ingresso para outro usuário/e-mail.
- `POST /tickets/:id/resale` — Coloca ingresso na fila oficial de revenda.

## 5. Reservas & Avaliações (Restaurantes)
- `POST /venues/:id/reservations` — Reserva de mesa.
- `POST /venues/:id/reservations/:resId/checkin` — Confirma presença (habilita avaliação verificada).
- `POST /venues/:id/reviews` — Publica avaliação (notas de comida, serviço e ambiente).

## 6. B2B & Portaria (Check-in Offline)
- `GET /partner/dashboard` — Métricas de vendas, origem por promoter e status de repasse/split.
- `POST /partner/events` & `POST /partner/events/:id/tiers` — Criação de eventos e lotes.
- `GET /checkin/events/:eventId/sync-bundle` — Baixa pacote criptografado de ingressos para operação 100% offline.
- `POST /checkin/events/:eventId/sync-logs` — Envia lote de check-ins realizados offline para reconciliação.

## 7. Super Admin
- `GET /admin/metrics` — GMV, Receita Líquida, usuários ativos e pendências.
- `PATCH /admin/organizations/:id/fees` — Ajusta `custom_fee_percent`, `payout_delay_days` e `allow_anticipation`.
- `POST /admin/guides` & `POST /admin/banners` — Gestão do CMS editorial e vitrine patrocinada.
