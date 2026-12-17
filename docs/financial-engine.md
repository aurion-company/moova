# Motor Financeiro — Split de Pagamento & Cashback (Moovs)

Este documento define as regras de negócio financeiras do **Moova** para garantir:
1. **Zero bitributação** (NF-e emitida apenas sobre a taxa de intermediação da Moova).
2. **Margem saudável** ao financiar o cashback (Moovs) sem quebrar o caixa.
3. **Auditabilidade total** via livro-razão imutável (`wallet_ledger` e `order_splits`).

---

## 1. Split Automático no Gateway (Compra de R$ 100,00)

Todos os valores no banco são armazenados em **centavos** (`Int`).

| Componente | Valor | Destino | Regra Fiscal |
| :--- | :---: | :--- | :--- |
| **Valor do Ingresso (`subtotal_cents`)** | R$ 100,00 (`10000`) | Conta do Produtor (`gateway_recipient_id`) | Receita do produtor (não transita como receita Moova) |
| **Taxa de Conveniência (`platform_fee`, 10%)** | R$ 10,00 (`1000`) | Conta da Moova | **Base de cálculo da NF-e de intermediação** |
| **Total Pago no Checkout (`total_gross`)** | **R$ 110,00 (`11000`)** | Split automático no Gateway | — |
| **Taxa do Gateway (~1% Pix / ~3,5% Cartão)** | ~R$ 1,10 a R$ 3,85 | Gateway de Pagamento | Descontada conforme regra comercial acordada (produtor ou Moova) |

### Fórmula de Cálculo

```text
platform_fee   = round(subtotal_cents * (organization.custom_fee_percent / 100))
total_gross    = subtotal_cents + platform_fee - cashback_used - discount_cents
producer_split = subtotal_cents
platform_split = total_gross - producer_split
```

> **Atenção:** Quando o cliente usa **Moovs (`cashback_used`)** em uma compra de ingresso, o desconto sai **exclusivamente da fatia da Moova (`platform_split`)**, preservando 100% do repasse líquido (`subtotal_cents`) do produtor — salvo campanhas co-patrocinadas.

---

## 2. Economia dos Moovs (Cashback Sustentável)

1 Moov = R$ 0,01 (`100 moovs = R$ 1,00`). O saldo do usuário é sempre calculado pela soma das entradas válidas (`expires_at > NOW()` ou `expires_at IS NULL`) em `wallet_ledger`.

### Regra 1: Cashback Financiado pela Taxa Moova (Ingressos)
- **Ganho:** 2% a 3% do `subtotal_cents` do ingresso (ex: R$ 2,00 a R$ 3,00 em um ingresso de R$ 100,00), financiado pela margem de R$ 10,00 da taxa de conveniência.
- **Liberação:** Crédito em `wallet_ledger` com `type = CREDIT`, `source = TICKET_CASHBACK` após confirmação do pagamento (`Order.status = PAID`).
- **Trava de Uso:**
  - Resgate permitido apenas em pedidos com `subtotal_cents >= 5000` (R$ 50,00).
  - **Expiração:** `expires_at = created_at + 30 dias`. Job diário gera lançamento de `EXPIRATION` para saldos vencidos.

### Regra 2: Cashback Patrocinado por Restaurantes
- Restaurantes parceiros (`Venue.acceptsMoovsDiscount = true`) aceitam Moovs como desconto direto na conta (até `maxMoovsDiscountCents`, ex: R$ 15,00).
- O valor subsidiado pelo restaurante atua como **CAC (Custo de Aquisição de Cliente)** em troca de tráfego qualificado e destaque no app.
- No resgate presencial, o app gera um código único validado pelo restaurante, debitando o saldo em `wallet_ledger` (`type = DEBIT`, `source = RESTAURANT`).

---

## 3. Pagamento Rateado (Moova Squad)

1. O organizador do Squad seleciona os ingressos e inicia um `SquadSplitOrder` com prazo de expiração (`expires_at`, ex: 2 horas).
2. O estoque fica reservado temporariamente no Redis/DB.
3. Cada membro recebe um link individual para pagar sua `SquadSplitShare` (gerando seu próprio `Order` com Pix ou Cartão).
4. **Se todos pagarem no prazo:** Todos os ingressos são emitidos e vinculados aos respectivos titulares.
5. **Se o prazo expirar sem completar 100%:** As cotas já pagas podem (configurável por evento) ser convertidas em ingressos individuais ou estornadas automaticamente (em dinheiro ou Moovs, conforme escolha do usuário).

---

## 4. Estornos e Chargebacks

- **Estorno total (`REFUNDED`):**
  - Cancela os `tickets` (`status = REFUNDED`) e invalida o `totp_secret`.
  - Estorna o valor no gateway proporcionalmente ao split (`OrderSplit`).
  - Se o pedido gerou cashback (`TICKET_CASHBACK`), lança débito compensatório em `wallet_ledger`.
  - Se o pedido consumiu Moovs (`cashback_used > 0`), devolve os Moovs ao usuário (`source = REFUND`).
- **Responsabilidade por Chargeback:** Definida por contrato no campo `OrderSplit.liableForChargeback`.
