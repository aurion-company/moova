export type PaymentGatewayProvider = "MERCADO_PAGO" | "ASAAS" | "STRIPE";

export interface MultiCardAllocation {
  cardIndex: 1 | 2 | 3;
  holderName: string;
  last4: string;
  brand: "VISA" | "MASTERCARD" | "ELO" | "AMEX";
  installments: number;
  amountCents: number;
}

export interface GatewayChargeRequest {
  provider: PaymentGatewayProvider;
  orderId: string;
  totalGrossCents: number;
  producerSplitCents: number;
  platformSplitCents: number;
  producerRecipientId: string;
  method: "PIX" | "MULTI_CARD";
  cards?: MultiCardAllocation[];
}

export interface GatewayChargeResponse {
  provider: PaymentGatewayProvider;
  gatewayTxId: string;
  status: "PENDING_PIX" | "PAID";
  pixQrPayload?: string;
  webhookEndpoint: string;
}

export const PAYMENT_GATEWAYS: {
  id: PaymentGatewayProvider;
  name: string;
  badge: string;
  supportsPix: boolean;
  supportsMultiCard: boolean;
  supportsNativeSplit: boolean;
}[] = [
  {
    id: "MERCADO_PAGO",
    name: "Mercado Pago",
    badge: "Pix + Split Marketplace",
    supportsPix: true,
    supportsMultiCard: true,
    supportsNativeSplit: true,
  },
  {
    id: "ASAAS",
    name: "Asaas",
    badge: "Pix Instantâneo + Split BR",
    supportsPix: true,
    supportsMultiCard: true,
    supportsNativeSplit: true,
  },
  {
    id: "STRIPE",
    name: "Stripe",
    badge: "Stripe Connect + Cartões",
    supportsPix: true,
    supportsMultiCard: true,
    supportsNativeSplit: true,
  },
];

/**
 * Valida se a soma de até 3 cartões bate exatamente com o total do pedido.
 */
export function validateMultiCardAllocations(
  cards: MultiCardAllocation[],
  totalGrossCents: number
): { valid: boolean; error?: string } {
  if (cards.length < 1 || cards.length > 3) {
    return { valid: false, error: "Informe entre 1 e 3 cartões de crédito." };
  }
  const sum = cards.reduce((acc, c) => acc + Math.max(0, c.amountCents), 0);
  if (sum !== totalGrossCents) {
    return {
      valid: false,
      error: `A soma dos cartões (R$ ${(sum / 100).toFixed(2)}) precisa ser igual ao total (R$ ${(totalGrossCents / 100).toFixed(2)}).`,
    };
  }
  return { valid: true };
}

/**
 * Adapter unificado para criação de cobrança em Mercado Pago, Asaas ou Stripe.
 */
export function createGatewayCharge(
  req: GatewayChargeRequest
): GatewayChargeResponse {
  const prefix =
    req.provider === "MERCADO_PAGO"
      ? "mp"
      : req.provider === "ASAAS"
        ? "asaas"
        : "stripe_pi";

  const gatewayTxId = `${prefix}_${req.orderId.slice(0, 8)}_${Date.now()}`;

  if (req.method === "PIX") {
    return {
      provider: req.provider,
      gatewayTxId,
      status: "PENDING_PIX",
      pixQrPayload: `00020126580014BR.GOV.BCB.PIX0136moova-${prefix}-${Date.now()}5204000053039865406${(
        req.totalGrossCents / 100
      ).toFixed(2)}5802BR5913MOOVA TICKETS6008BRASILIA63049F2A`,
      webhookEndpoint: `/api/webhooks/pix?provider=${req.provider}`,
    };
  }

  return {
    provider: req.provider,
    gatewayTxId,
    status: "PAID",
    webhookEndpoint: `/api/webhooks/pix?provider=${req.provider}`,
  };
}
