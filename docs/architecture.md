# Arquitetura Técnica — Moova

Este documento detalha as decisões arquiteturais centrais para garantir escalabilidade, consistência financeira e operação resiliente em eventos de alta demanda.

---

## 1. Domínios do Sistema

```mermaid
flowchart LR
    subgraph Clients["Clientes"]
        Web["Web App (Next.js)"]
        Mobile["App Usuário (Expo)"]
        Checkin["App Portaria (Expo Offline-First)"]
        Admin["Painel B2B & Super Admin"]
    end

    subgraph Core["Moova API (Modular Monolith)"]
        Auth["Auth & Onboarding"]
        Catalog["Eventos, Restaurantes & CMS"]
        Checkout["Checkout, Estoque & Squad Split"]
        Wallet["Wallet, Moovs & Moova Pass"]
        Ticketing["Ingressos, TOTP & Revenda"]
        B2B["Dashboard B2B & Promoters"]
    end

    subgraph Infra["Infraestrutura"]
        PG[(PostgreSQL + PostGIS)]
        Redis[(Redis + BullMQ)]
        Gateway["Gateway de Pagamento (Split)"]
        Media["Cloudflare R2 / Stream"]
    end

    Clients --> Core
    Core --> PG
    Core --> Redis
    Checkout --> Gateway
    Catalog --> Media
```

---

## 2. Segurança de Ingressos (QR Code Dinâmico TOTP)

Para impedir fraudes por print de tela e revenda ilegal:

- Cada ingresso emitido (`tickets`) recebe um `totp_secret` único (Base32, 160 bits) armazenado criptografado no backend e sincronizado com o dispositivo do titular autenticado.
- O QR Code exibido na carteira contém:
  `ticket_id | totp_code (6 dígitos, janela de 15s) | timestamp_bucket`
- **Validação Online:** O App Portaria envia o payload para a API, que valida o TOTP (com tolerância de ±1 janela de 15s para drift de relógio) e marca `checked_in_at` atomicamente.
- **Validação 100% Offline (Portaria):**
  1. Antes do evento, o App Moova Check-in baixa a lista criptografada de ingressos ativos do evento (`ticket_id`, `totp_secret`, `tier_name`, `is_vip`, `is_half_price`, `holder_name`) para um banco local SQLite.
  2. Durante o evento sem internet, o app valida o TOTP localmente e registra o check-in na fila local (`offline_checkin_queue`), impedindo duplicidade no mesmo aparelho.
  3. Assim que a conexão retorna, os eventos de check-in são sincronizados em lote com o backend (resolução de conflitos por `checked_in_at` mais antigo + alerta de duplicidade entre portarias).

---

## 3. Controle de Estoque e Virada de Lote

- **Reserva Temporária (Cart Lock):** Ao iniciar o checkout (ou abrir um rateio no Moova Squad), o sistema cria um lock no Redis + registro `PENDING` com `expires_at` (ex: 10 min para compra individual; configurável até 2h para rateio de Squad).
- **Virada Automática de Lote (`batch_turn_rule`):**
  - `STOCK`: Quando `quantity_sold >= quantity_total`, o próximo lote da mesma categoria é ativado automaticamente em transação serializada.
  - `DATE`: Job agendado (BullMQ) vira o lote exatamente em `valid_until`.

---

## 4. Geolocalização ("Perto de Você / Hoje")

- Eventos e restaurantes armazenam `geo_lat` e `geo_lng` (indexados com PostGIS `geography(Point, 4326)`).
- Consultas de descoberta filtram por raio (ex: 5km, 15km) e região/bairro (Asa Sul, Asa Norte, Sudoeste, Águas Claras) combinados com o vetor de afinidades (`interests_json`) do usuário.

---

## 5. Avaliações Verificadas (Restaurantes)

- Uma avaliação (`reviews`) só recebe `is_verified = true` quando vinculada a uma `venue_reservation` com status `CHECKED_IN` ou a um resgate confirmado de benefício Moova Pass no estabelecimento.
- A média (`avg_rating`) e contagem (`verified_reviews_count`) no restaurante são atualizadas de forma assíncrona via evento interno após publicação da avaliação.
