export type PaymentGatewayProvider = "MERCADO_PAGO" | "ASAAS" | "STRIPE";

export interface MultiCardAllocation {
  cardIndex: 1 | 2 | 3;
  holderName: string;
  last4: string;
  brand: "VISA" | "MASTERCARD" | "ELO" | "AMEX";
  installments: number;
  amountCents: number;
}

export interface EvidencePackDTO {
  buyerIp: string;
  buyerUserAgent: string;
  termsAcceptedAt: string;
  deviceFingerprint?: string;
  threeDsAuthenticated: boolean;
  biometricVerified?: boolean;
}

export interface GatewayChargeRequest {
  provider: PaymentGatewayProvider;
  orderId: string;
  totalGrossCents: number;
  producerSplitCents: number;
  platformSplitCents: number;
  producerRecipientId: string;
  method: "PIX" | "MULTI_CARD";
  requireThreeDSecure?: boolean;
  evidencePack?: EvidencePackDTO;
  cards?: MultiCardAllocation[];
}

export interface GatewayChargeResponse {
  provider: PaymentGatewayProvider;
  gatewayTxId: string;
  status: "PENDING_PIX" | "PAID" | "THREE_DS_CHALLENGE";
  threeDsRedirectUrl?: string;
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

// ============================================================================
// SOFTPOS / TAP TO PAY (STONE, CIELO, STRIPE, PAGBANK) + HARDWARE POS + NFC-e
// ============================================================================

export type SoftPosProvider =
  | "STONE_TAP"
  | "MERCADO_PAGO_TAP"
  | "CIELO_TAP"
  | "STRIPE_TERMINAL"
  | "PAGBANK_TAP"
  | "MOOVA_PAY_NFC_QR"
  | "ADYEN_TAP"
  | "FISERV_TAP";

export interface SoftPosProviderInfo {
  id: SoftPosProvider;
  name: string;
  sdkName: string;
  pinOnGlass: boolean;
  requiresNativeSdk: boolean;
  supportedOs: string;
}

export const SOFTPOS_PROVIDERS: SoftPosProviderInfo[] = [
  {
    id: "STONE_TAP",
    name: "Stone TapStone",
    sdkName: "TapStone SDK (Android/iOS NFC)",
    pinOnGlass: true,
    requiresNativeSdk: true,
    supportedOs: "Android 10+ / iOS XS+",
  },
  {
    id: "MERCADO_PAGO_TAP",
    name: "Mercado Pago Tap to Pay",
    sdkName: "Mercado Pago Point/Tap SDK + Split",
    pinOnGlass: true,
    requiresNativeSdk: true,
    supportedOs: "Android 10+ / iOS XS+",
  },
  {
    id: "CIELO_TAP",
    name: "Cielo Tap",
    sdkName: "Cielo Tap SDK (PCI MPoC)",
    pinOnGlass: true,
    requiresNativeSdk: true,
    supportedOs: "Android 10+ / iOS XS+",
  },
  {
    id: "STRIPE_TERMINAL",
    name: "Stripe Tap to Pay",
    sdkName: "Stripe Terminal SDK + Connect",
    pinOnGlass: true,
    requiresNativeSdk: true,
    supportedOs: "Android 10+ / iOS XS+",
  },
  {
    id: "PAGBANK_TAP",
    name: "PagBank Tap On",
    sdkName: "PagBank PlugPag / Tap On",
    pinOnGlass: true,
    requiresNativeSdk: true,
    supportedOs: "Android 10+ NFC",
  },
  {
    id: "MOOVA_PAY_NFC_QR",
    name: "MOOVA Pay (Wallet NFC / QR 15s)",
    sdkName: "MOOVA TOTP 15s + Pulseira/HCE NFC",
    pinOnGlass: false,
    requiresNativeSdk: false,
    supportedOs: "Todos (Web PWA + Android + iOS)",
  },
];

export interface SoftPosChargeRequest {
  provider: SoftPosProvider;
  orderId: string;
  amountCents: number;
  cardMode: "CONTACTLESS_NFC" | "HARDWARE_CHIP_FALLBACK";
  installments?: number;
  paymentType?: "CREDIT" | "DEBIT";
}

export interface SoftPosChargeResult {
  provider: SoftPosProvider;
  txId: string;
  nsu: string;
  authCode: string;
  cardBrand: "VISA" | "MASTERCARD" | "ELO";
  last4: string;
  cardMode: "CONTACTLESS_NFC" | "HARDWARE_CHIP_FALLBACK";
  pinOnGlassUsed: boolean;
  status: "APPROVED" | "DECLINED";
  approvedAt: string;
}

/**
 * Abstração SoftPosAdapter pronta para plugar SDK nativo (Stone / Cielo / Stripe / PagBank)
 * ou fallback de maquininha física (Chip) para contingência no caixa central.
 */
export function createSoftPosCharge(req: SoftPosChargeRequest): SoftPosChargeResult {
  const now = Date.now();
  const nsu = String(now).slice(-6);
  const authCode = `MVA${String(now).slice(-4)}`;
  const brands: Array<"VISA" | "MASTERCARD" | "ELO"> = ["VISA", "MASTERCARD", "ELO"];
  const cardBrand = brands[now % brands.length];

  return {
    provider: req.provider,
    txId: `softpos_${req.provider.toLowerCase()}_${req.orderId.slice(0, 8)}_${now}`,
    nsu,
    authCode,
    cardBrand,
    last4: String(4100 + (now % 899)),
    cardMode: req.cardMode,
    pinOnGlassUsed: req.amountCents >= 20000, // Acima de R$ 200 exige PIN on Glass
    status: "APPROVED",
    approvedAt: new Date(now).toISOString(),
  };
}

export type FiscalNfceProvider = "FOCUS_NFE" | "ENOTAS" | "PLUGNOTAS";

export interface FiscalNfceRequest {
  provider: FiscalNfceProvider;
  cnpj: string;
  orderRef: string;
  totalCents: number;
  environment: "HOMOLOGACAO" | "PRODUCAO";
  itemsCount: number;
}

export interface FiscalNfceResponse {
  provider: FiscalNfceProvider;
  accessKey: string;
  protocol: string;
  series: string;
  number: string;
  environment: "HOMOLOGACAO" | "PRODUCAO";
  danfeUrl: string;
  status: "AUTHORIZED";
  issuedAt: string;
}

/**
 * Abstração FiscalNfceAdapter pronta para Focus NFe, eNotas ou PlugNotas.
 */
export function emitFiscalNfcePreview(req: FiscalNfceRequest): FiscalNfceResponse {
  const digits = String(Date.now()).padEnd(14, "7").slice(0, 14);
  const cleanCnpj = req.cnpj.replace(/\D/g, "").padEnd(14, "0").slice(0, 14);
  const accessKey = `532612${cleanCnpj}65001000${digits.slice(0, 9)}1${digits.slice(0, 8)}9`;
  const number = String(10000 + (Date.now() % 89999));

  return {
    provider: req.provider,
    accessKey,
    protocol: `15326${digits.slice(0, 10)}`,
    series: "001",
    number,
    environment: req.environment,
    danfeUrl: `https://nfce.fazenda.df.gov.br/consulta?chNFe=${accessKey}`,
    status: "AUTHORIZED",
    issuedAt: new Date().toISOString(),
  };
}
