export const MOOVS_MIN_ORDER_CENTS = 5000; // R$ 50,00
export const MOOVS_EXPIRATION_DAYS = 30;
export const DEFAULT_PLATFORM_FEE_PERCENT = 10;
export const DEFAULT_MIN_TICKET_FEE_CENTS = 300; // R$ 3,00 mínimo por ingresso
export const DEFAULT_CASHBACK_PERCENT = 3; // 2% a 5% conforme tier/regra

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
}

export interface SplitCalculationResult {
  ticketNetAmountCents: number;
  platformFeeAmountCents: number;
  clientFeePortionCents: number;
  producerFeePortionCents: number;
  cashbackUsedCents: number;
  couponDiscountCents: number;
  totalGrossCents: number;
  producerSplitCents: number;
  platformSplitCents: number;
  moovsEarnedCents: number;
}

/**
 * Calcula o Split Financeiro e o Cashback (Moovs) em centavos,
 * suportando taxa mínima (R$ 3/ingresso) e absorção Cliente / Produtor / Dividida.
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

  // Trava de uso de Moovs: apenas em compras >= R$ 50,00
  const canUseMoovs = input.ticketNetAmountCents >= MOOVS_MIN_ORDER_CENTS;
  const requestedMoovs = canUseMoovs ? Math.max(0, input.cashbackUsedCents ?? 0) : 0;
  const maxMoovsAllowed = Math.max(0, platformFeeAmountCents);
  const cashbackUsedCents = Math.min(requestedMoovs, maxMoovsAllowed);

  const couponDiscountCents = Math.max(0, input.couponDiscountCents ?? 0);

  const totalGrossCents = Math.max(
    0,
    input.ticketNetAmountCents + clientFeePortionCents - cashbackUsedCents - couponDiscountCents
  );

  const producerSplitCents = Math.max(
    0,
    Math.min(input.ticketNetAmountCents - producerFeePortionCents, totalGrossCents)
  );
  const platformSplitCents = Math.max(0, totalGrossCents - producerSplitCents);

  const cashbackRate = input.cashbackPercent ?? DEFAULT_CASHBACK_PERCENT;
  const moovsEarnedCents = Math.round(input.ticketNetAmountCents * (cashbackRate / 100));

  return {
    ticketNetAmountCents: input.ticketNetAmountCents,
    platformFeeAmountCents,
    clientFeePortionCents,
    producerFeePortionCents,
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
