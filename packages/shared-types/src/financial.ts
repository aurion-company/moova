export const MOOVS_MIN_ORDER_CENTS = 5000; // R$ 50,00
export const MOOVS_EXPIRATION_DAYS = 30;
export const DEFAULT_PLATFORM_FEE_PERCENT = 10;
export const DEFAULT_MIN_TICKET_FEE_CENTS = 300; // R$ 3,00 mínimo por ingresso
export const DEFAULT_CASHBACK_PERCENT = 3; // 2% a 5% conforme tier/regra
export const REFUNDABLE_TICKET_FEE_PERCENT = 12; // 12% opcional (Ingresso Reembolsável)
export const CASHLESS_PRELOAD_OPTIONS_CENTS = [5000, 10000, 20000] as const; // R$ 50, R$ 100, R$ 200
export const CASHLESS_PRELOAD_BONUS_PERCENT = 5; // +5% bônus em Moovs na pré-carga
export const PARKING_ADDON_PRICE_CENTS = 3500; // R$ 35,00 estacionamento antecipado

export type FeeAbsorptionMode = "CLIENT_PAYS" | "PRODUCER_ABSORBS" | "SPLIT_50_50";

export interface CommercialTierPreset {
  id: string;
  name: string;
  segment: "SMALL_EVENT" | "LARGE_EVENT" | "THEATER" | "RESTAURANT";
  feePercentMin: number;
  feePercentMax: number;
  defaultFeePercent: number;
  minFeeCents: number;
  monthlySaasCents?: number;
  payPerCoverCents?: number;
  anticipationMonthlyPercent: number; // 1.5% a 2.5% a.m.
  resaleFeePercent: number;           // 5% a 10%
  description: string;
}

export const COMMERCIAL_PLANS: CommercialTierPreset[] = [
  {
    id: "plan-small-events",
    name: "Bilheteria Pequenos & Independentes",
    segment: "SMALL_EVENT",
    feePercentMin: 10,
    feePercentMax: 12,
    defaultFeePercent: 10,
    minFeeCents: 300,
    anticipationMonthlyPercent: 2.5,
    resaleFeePercent: 10,
    description: "10% a 12% (mín. R$ 3,00/ingresso) • Split nativo sem bitributação.",
  },
  {
    id: "plan-large-events",
    name: "Bilheteria Médios & Grandes",
    segment: "LARGE_EVENT",
    feePercentMin: 8,
    feePercentMax: 10,
    defaultFeePercent: 8.5,
    minFeeCents: 300,
    anticipationMonthlyPercent: 1.8,
    resaleFeePercent: 7,
    description: "8% a 10% com opção de taxa dividida (50/50) entre cliente e produtor.",
  },
  {
    id: "plan-theaters",
    name: "Teatros & Cultura",
    segment: "THEATER",
    feePercentMin: 8,
    feePercentMax: 10,
    defaultFeePercent: 9,
    minFeeCents: 300,
    anticipationMonthlyPercent: 1.5,
    resaleFeePercent: 5,
    description: "Mapa de assentos SVG incluso + meia-entrada e virada automática.",
  },
  {
    id: "plan-gastronomy",
    name: "Gastronomia (SaaS / Pay-per-Cover / Voucher)",
    segment: "RESTAURANT",
    feePercentMin: 8,
    feePercentMax: 10,
    defaultFeePercent: 9,
    minFeeCents: 0,
    monthlySaasCents: 14900, // R$ 99 a R$ 249/mês
    payPerCoverCents: 400,   // R$ 3,00 a R$ 6,00/pessoa concluída
    anticipationMonthlyPercent: 1.9,
    resaleFeePercent: 0,
    description: "SaaS R$ 99–249/mês, R$ 3–6/pessoa reservada ou 8–10% em vouchers pré-pagos.",
  },
];

export interface SplitCalculationInput {
  ticketNetAmountCents: number; // Valor base dos ingressos
  ticketCount?: number;         // Quantidade de ingressos (para taxa mínima R$ 3/ingresso)
  platformFeePercent?: number;  // Taxa de conveniência Moova (padrão 10%)
  minTicketFeeCents?: number;   // Taxa mínima por ingresso (padrão R$ 3,00)
  feeMode?: FeeAbsorptionMode;  // Quem absorve a taxa
  cashbackUsedCents?: number;   // Saldo Moovs aplicado pelo cliente
  couponDiscountCents?: number; // Cupom promocional
  isMoovaPassMember?: boolean;  // Assinante Moova Pass (isenção de taxa)
  cashbackPercent?: number;     // % de Moovs gerados nesta compra (2% a 5%)
  isRefundable?: boolean;       // Ingresso Reembolsável (+12% opcional)
  cashlessPreloadCents?: number;// Pré-carga de saldo cashless no checkout
  barPresaleCents?: number;     // Compra antecipada de itens/combos do bar com desconto
  parkingAddonCents?: number;   // Adicional de estacionamento antecipado
}

export interface SplitCalculationResult {
  ticketNetAmountCents: number;
  platformFeeAmountCents: number;
  clientFeePortionCents: number;
  producerFeePortionCents: number;
  refundableFeeCents: number;
  cashlessPreloadCents: number;
  barPresaleCents: number;
  parkingAddonCents: number;
  cashbackUsedCents: number;
  couponDiscountCents: number;
  totalGrossCents: number;
  producerSplitCents: number;
  platformSplitCents: number;
  moovsEarnedCents: number;
}

/**
 * Calcula o Split Financeiro e o Cashback (Moovs) em centavos,
 * suportando taxa mínima (R$ 3/ingresso), absorção Cliente / Produtor / Dividida,
 * Ingresso Reembolsável, Pré-carga Cashless e Estacionamento.
 */
export function calculateOrderSplit(input: SplitCalculationInput): SplitCalculationResult {
  const feePercent = input.isMoovaPassMember
    ? 0
    : (input.platformFeePercent ?? DEFAULT_PLATFORM_FEE_PERCENT);

  const count = Math.max(1, input.ticketCount ?? 1);
  const minFeeTotal = input.isMoovaPassMember
    ? 0
    : (input.minTicketFeeCents ?? DEFAULT_MIN_TICKET_FEE_CENTS) * count;

  const rawPercentFee = Math.round(input.ticketNetAmountCents * (feePercent / 100));
  const platformFeeAmountCents =
    feePercent === 0 ? 0 : Math.max(rawPercentFee, minFeeTotal);

  const mode: FeeAbsorptionMode = input.feeMode ?? "CLIENT_PAYS";
  const clientFeePortionCents =
    mode === "CLIENT_PAYS"
      ? platformFeeAmountCents
      : mode === "SPLIT_50_50"
        ? Math.round(platformFeeAmountCents / 2)
        : 0;
  const producerFeePortionCents = platformFeeAmountCents - clientFeePortionCents;

  const refundableFeeCents = input.isRefundable
    ? Math.round(input.ticketNetAmountCents * (REFUNDABLE_TICKET_FEE_PERCENT / 100))
    : 0;
  const cashlessPreloadCents = Math.max(0, input.cashlessPreloadCents ?? 0);
  const barPresaleCents = Math.max(0, input.barPresaleCents ?? 0);
  const parkingAddonCents = Math.max(0, input.parkingAddonCents ?? 0);

  // Trava de uso de Moovs: apenas em compras >= R$ 50,00
  const canUseMoovs = input.ticketNetAmountCents >= MOOVS_MIN_ORDER_CENTS;
  const requestedMoovs = canUseMoovs ? Math.max(0, input.cashbackUsedCents ?? 0) : 0;
  const maxMoovsAllowed = Math.max(0, platformFeeAmountCents);
  const cashbackUsedCents = Math.min(requestedMoovs, maxMoovsAllowed);

  const couponDiscountCents = Math.max(0, input.couponDiscountCents ?? 0);

  const totalGrossCents = Math.max(
    0,
    input.ticketNetAmountCents +
      clientFeePortionCents +
      refundableFeeCents +
      cashlessPreloadCents +
      barPresaleCents +
      parkingAddonCents -
      cashbackUsedCents -
      couponDiscountCents
  );

  // Produtor recebe ingressos líquidos + pré-carga de bar + bar antecipado + estacionamento
  const producerBaseCents =
    input.ticketNetAmountCents -
    producerFeePortionCents +
    cashlessPreloadCents +
    barPresaleCents +
    parkingAddonCents;

  const producerSplitCents = Math.max(
    0,
    Math.min(producerBaseCents, totalGrossCents)
  );
  const platformSplitCents = Math.max(0, totalGrossCents - producerSplitCents);

  const cashbackRate = input.cashbackPercent ?? DEFAULT_CASHBACK_PERCENT;
  const ticketMoovsCents = Math.round(input.ticketNetAmountCents * (cashbackRate / 100));
  const preloadBonusMoovsCents = Math.round(
    (cashlessPreloadCents + barPresaleCents) * (CASHLESS_PRELOAD_BONUS_PERCENT / 100)
  );
  const moovsEarnedCents = ticketMoovsCents + preloadBonusMoovsCents;

  return {
    ticketNetAmountCents: input.ticketNetAmountCents,
    platformFeeAmountCents,
    clientFeePortionCents,
    producerFeePortionCents,
    refundableFeeCents,
    cashlessPreloadCents,
    barPresaleCents,
    parkingAddonCents,
    cashbackUsedCents,
    couponDiscountCents,
    totalGrossCents,
    producerSplitCents,
    platformSplitCents,
    moovsEarnedCents,
  };
}

/**
 * Simulador de Antecipação de Recebíveis (1,5% a 2,5% a.m.).
 */
export function simulateAnticipation(
  grossReceivableCents: number,
  monthlyRatePercent: number,
  daysAhead: number
) {
  const proratedRate = (monthlyRatePercent / 100) * (daysAhead / 30);
  const feeCents = Math.round(grossReceivableCents * proratedRate);
  return {
    grossReceivableCents,
    feeCents,
    netPayoutCents: Math.max(0, grossReceivableCents - feeCents),
  };
}

// ============================================================================
// RÉGUA DE RESERVA DE REPASSE (PIX D+1 VS. CARTÃO COM ROLLING RESERVE)
// ============================================================================

export type ProducerRiskTier = "NEW_PRODUCER" | "VERIFIED" | "GOLD_PARTNER";

export interface PayoutReserveTierRule {
  tier: ProducerRiskTier;
  label: string;
  criteria: string;
  pixFeePercent: number;
  cardFeePercent: number;
  pixImmediatePercent: number;       // Liberado D+1
  pixPostEventPercent: number;       // Liberado D+2 após evento
  pixReservePercent: number;         // Reserva anti-MED/CDC
  pixReserveDays: number;
  cardImmediatePercent: number;      // Liberado antes do evento (D+2)
  cardPostEventPercent: number;      // Liberado D+2 após o evento
  cardRollingReservePercent: number; // Retido contra chargeback tardio
  cardRollingReserveDays: number;
  card3dsThresholdCents: number;     // Exige 3DS 2.0 (Liability Shift) acima deste valor
}

export const PAYOUT_RESERVE_RULES: Record<
  ProducerRiskTier,
  PayoutReserveTierRule
> = {
  NEW_PRODUCER: {
    tier: "NEW_PRODUCER",
    label: "Produtor Novo (1º–2º evento)",
    criteria: "Primeiras operações na plataforma sem histórico de portaria concluída.",
    pixFeePercent: 7.99,
    cardFeePercent: 10.9,
    pixImmediatePercent: 0,
    pixPostEventPercent: 85,
    pixReservePercent: 15,
    pixReserveDays: 15,
    cardImmediatePercent: 0,
    cardPostEventPercent: 85,
    cardRollingReservePercent: 15,
    cardRollingReserveDays: 45,
    card3dsThresholdCents: 15000, // R$ 150
  },
  VERIFIED: {
    tier: "VERIFIED",
    label: "Produtor Verificado (3+ eventos)",
    criteria: "CNPJ validado, 3+ eventos realizados com índice de chargeback < 0,5%.",
    pixFeePercent: 6.99,
    cardFeePercent: 9.9,
    pixImmediatePercent: 80,
    pixPostEventPercent: 20,
    pixReservePercent: 0,
    pixReserveDays: 0,
    cardImmediatePercent: 50,
    cardPostEventPercent: 35,
    cardRollingReservePercent: 15,
    cardRollingReserveDays: 45,
    card3dsThresholdCents: 20000, // R$ 200
  },
  GOLD_PARTNER: {
    tier: "GOLD_PARTNER",
    label: "Parceiro Ouro (Casa / Recorrente)",
    criteria: "Agenda recorrente mensal na MOOVA, baixo risco e fluxo contínuo de caixa.",
    pixFeePercent: 6.99,
    cardFeePercent: 8.9,
    pixImmediatePercent: 85,
    pixPostEventPercent: 15,
    pixReservePercent: 0,
    pixReserveDays: 0,
    cardImmediatePercent: 70,
    cardPostEventPercent: 20,
    cardRollingReservePercent: 10,
    cardRollingReserveDays: 30,
    card3dsThresholdCents: 30000, // R$ 300
  },
};

export interface PayoutScheduleResult {
  producerTier: ProducerRiskTier;
  paymentMethod: "PIX" | "CREDIT_CARD";
  netProducerAmountCents: number;
  recommendedFeePercent: number;
  immediateReleaseCents: number;
  immediateReleaseLabel: string;
  postEventReleaseCents: number;
  rollingReserveCents: number;
  rollingReserveDays: number;
  requires3ds2: boolean;
  riskSummary: string;
}

export function calculatePayoutSchedule(input: {
  netProducerAmountCents: number;
  paymentMethod: "PIX" | "CREDIT_CARD";
  producerTier: ProducerRiskTier;
  customRule?: Partial<PayoutReserveTierRule>;
}): PayoutScheduleResult {
  const baseRule = PAYOUT_RESERVE_RULES[input.producerTier];
  const rule: PayoutReserveTierRule = {
    ...baseRule,
    ...(input.customRule ?? {}),
  };

  const amount = Math.max(0, Math.round(input.netProducerAmountCents));

  if (input.paymentMethod === "PIX") {
    const immediateReleaseCents = Math.round(
      amount * (rule.pixImmediatePercent / 100)
    );
    const rollingReserveCents = Math.round(
      amount * (rule.pixReservePercent / 100)
    );
    const postEventReleaseCents = Math.max(
      0,
      amount - immediateReleaseCents - rollingReserveCents
    );

    return {
      producerTier: input.producerTier,
      paymentMethod: "PIX",
      netProducerAmountCents: amount,
      recommendedFeePercent: rule.pixFeePercent,
      immediateReleaseCents,
      immediateReleaseLabel:
        rule.pixImmediatePercent > 0 ? "Liberado em D+1 (PIX)" : "Retido até o evento",
      postEventReleaseCents,
      rollingReserveCents,
      rollingReserveDays: rule.pixReserveDays,
      requires3ds2: false,
      riskSummary:
        rule.pixImmediatePercent > 0
          ? `PIX com risco mínimo: ${rule.pixImmediatePercent}% liberado em D+1 e ${rule.pixPostEventPercent}% em D+2 pós-evento (cobre CDC/MED).`
          : `Produtor novo: 85% liberado em D+2 pós-evento e 15% por ${rule.pixReserveDays}d como garantia de realização.`,
    };
  }

  const immediateReleaseCents = Math.round(
    amount * (rule.cardImmediatePercent / 100)
  );
  const rollingReserveCents = Math.round(
    amount * (rule.cardRollingReservePercent / 100)
  );
  const postEventReleaseCents = Math.max(
    0,
    amount - immediateReleaseCents - rollingReserveCents
  );

  return {
    producerTier: input.producerTier,
    paymentMethod: "CREDIT_CARD",
    netProducerAmountCents: amount,
    recommendedFeePercent: rule.cardFeePercent,
    immediateReleaseCents,
    immediateReleaseLabel:
      rule.cardImmediatePercent > 0
        ? "Antecipável em D+2 (Cartão)"
        : "Retido até pós-evento",
    postEventReleaseCents,
    rollingReserveCents,
    rollingReserveDays: rule.cardRollingReserveDays,
    requires3ds2: amount >= rule.card3dsThresholdCents,
    riskSummary: `Cartão protegido: ${rule.cardRollingReservePercent}% em Rolling Reserve por ${rule.cardRollingReserveDays} dias contra chargebacks + 3DS 2.0 (Liability Shift) acima de R$ ${(rule.card3dsThresholdCents / 100).toFixed(0)}.`,
  };
}

// ============================================================================
// CANCELAMENTO INTELIGENTE (CDC ART. 49 — 7 DIAS/48H VS. MOOVS +5% BÔNUS)
// ============================================================================

export const CDC_WITHDRAWAL_DAYS = 7;
export const CDC_MIN_HOURS_BEFORE_EVENT = 48;
export const REFUNDABLE_INSURANCE_MIN_HOURS = 24;
export const CANCELLATION_MOOVS_BONUS_PERCENT = 5;

export interface TicketCancellationEvaluation {
  eligibleForCdcCashRefund: boolean;
  eligibleForInsuranceCashRefund: boolean;
  canReceiveCashRefund: boolean;
  canConvertToMoovsWithBonus: boolean;
  daysSincePurchase: number;
  hoursUntilEvent: number;
  nominalAmountCents: number;
  moovsBonusCents: number;
  moovsTotalCreditCents: number;
  cashRefundAmountCents: number;
  policyHeadline: string;
  legalReason: string;
}

export function evaluateTicketCancellation(input: {
  ticketPriceCents: number;
  purchasedAtIso?: string | null;
  eventStartAtIso: string;
  isRefundableInsurance?: boolean;
  nowMs?: number;
}): TicketCancellationEvaluation {
  const now = input.nowMs ?? Date.now();
  const nominal = Math.max(0, Math.round(input.ticketPriceCents));
  const eventMs = new Date(input.eventStartAtIso).getTime();
  // Se não houver purchasedAtIso explícito, assume compra recente (2 dias atrás) para preservar direito CDC
  const purchaseMs = input.purchasedAtIso
    ? new Date(input.purchasedAtIso).getTime()
    : now - 2 * 24 * 60 * 60 * 1000;

  const daysSincePurchase = Math.max(
    0,
    (now - purchaseMs) / (1000 * 60 * 60 * 24)
  );
  const hoursUntilEvent = (eventMs - now) / (1000 * 60 * 60);

  const eligibleForCdcCashRefund =
    daysSincePurchase <= CDC_WITHDRAWAL_DAYS &&
    hoursUntilEvent >= CDC_MIN_HOURS_BEFORE_EVENT;

  const eligibleForInsuranceCashRefund =
    Boolean(input.isRefundableInsurance) &&
    hoursUntilEvent >= REFUNDABLE_INSURANCE_MIN_HOURS;

  const canReceiveCashRefund =
    eligibleForCdcCashRefund || eligibleForInsuranceCashRefund;

  // Conversão em Moovs +5% disponível sempre que o ingresso estiver elegível a cancelamento
  // (ou até 24h antes do evento se a política do produtor liberar troca por crédito)
  const canConvertToMoovsWithBonus =
    canReceiveCashRefund || hoursUntilEvent >= REFUNDABLE_INSURANCE_MIN_HOURS;

  const moovsBonusCents = Math.round(
    nominal * (CANCELLATION_MOOVS_BONUS_PERCENT / 100)
  );
  const moovsTotalCreditCents = nominal + moovsBonusCents;

  let policyHeadline = "Fora do prazo legal de estorno em dinheiro";
  let legalReason =
    "Passados 7 dias da compra (ou a menos de 48h do evento), não há estorno bancário obrigatório pelo Art. 49 do CDC. Você pode transferir grátis, anunciar na Revenda Oficial ou converter em Moovs se faltar mais de 24h.";

  if (eligibleForCdcCashRefund) {
    policyHeadline = "Dentro do Direito de Arrependimento (CDC — Art. 49)";
    legalReason =
      "Sua compra tem menos de 7 dias e faltam mais de 48h para o evento. Você pode receber 105% na hora em Moovs (+5% bônus) ou solicitar o estorno integral no meio de pagamento original.";
  } else if (eligibleForInsuranceCashRefund) {
    policyHeadline = "Coberto pelo Seguro Ingresso Reembolsável";
    legalReason =
      "Seu ingresso possui proteção reembolsável ativa até 24h antes do evento. Escolha receber +5% de bônus imediato em Moovs ou estorno do valor nominal no meio original.";
  }

  return {
    eligibleForCdcCashRefund,
    eligibleForInsuranceCashRefund,
    canReceiveCashRefund,
    canConvertToMoovsWithBonus,
    daysSincePurchase: Number(daysSincePurchase.toFixed(1)),
    hoursUntilEvent: Number(hoursUntilEvent.toFixed(1)),
    nominalAmountCents: nominal,
    moovsBonusCents,
    moovsTotalCreditCents,
    cashRefundAmountCents: canReceiveCashRefund ? nominal : 0,
    policyHeadline,
    legalReason,
  };
}
