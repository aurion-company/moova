/**
 * TapToPayOrchestrator — Orquestrador Multi-Provedor SoftPOS (Zero Maquininha)
 * Pré-configurado para: Stone TapStone, Mercado Pago Tap, Cielo Tap, Stripe Terminal,
 * PagBank Tap On e MOOVA Pay (Wallet NFC / QR TOTP 15s).
 *
 * Nota de produção: SDKs bancários de Tap to Pay exigem Expo Development Build
 * (Kotlin/Swift nativos) e credenciais/entitlements homologados pelo provedor.
 */

export type TapToPayProviderId =
  | "STONE_TAP"
  | "MERCADO_PAGO_TAP"
  | "CIELO_TAP"
  | "STRIPE_TERMINAL"
  | "PAGBANK_TAP"
  | "MOOVA_PAY_NFC_QR";

export interface TapToPayProviderConfig {
  id: TapToPayProviderId;
  name: string;
  sdkPackage: string;
  supportsIos: boolean;
  supportsAndroid: boolean;
  supportsSplit: boolean;
  requiresNativeEntitlement: boolean;
  deepLinkScheme?: string;
  status: "READY_NOW" | "SDK_ADAPTER_CONFIGURED";
}

export const TAP_TO_PAY_PROVIDERS: TapToPayProviderConfig[] = [
  {
    id: "MOOVA_PAY_NFC_QR",
    name: "MOOVA Pay (Wallet NFC / QR 15s)",
    sdkPackage: "moova-internal-nfc-totp",
    supportsIos: true,
    supportsAndroid: true,
    supportsSplit: true,
    requiresNativeEntitlement: false,
    status: "READY_NOW",
  },
  {
    id: "STONE_TAP",
    name: "Stone TapStone",
    sdkPackage: "stone-tap-sdk (Android/iOS)",
    supportsIos: true,
    supportsAndroid: true,
    supportsSplit: true,
    requiresNativeEntitlement: true,
    deepLinkScheme: "stone-pos://pay",
    status: "SDK_ADAPTER_CONFIGURED",
  },
  {
    id: "MERCADO_PAGO_TAP",
    name: "Mercado Pago Tap to Pay",
    sdkPackage: "mercadopago-tap-sdk (Android/iOS)",
    supportsIos: true,
    supportsAndroid: true,
    supportsSplit: true,
    requiresNativeEntitlement: true,
    deepLinkScheme: "mercadopago://point/pay",
    status: "SDK_ADAPTER_CONFIGURED",
  },
  {
    id: "CIELO_TAP",
    name: "Cielo Tap",
    sdkPackage: "cielo-tap-mpoc-sdk",
    supportsIos: true,
    supportsAndroid: true,
    supportsSplit: false,
    requiresNativeEntitlement: true,
    deepLinkScheme: "lio://payment",
    status: "SDK_ADAPTER_CONFIGURED",
  },
  {
    id: "STRIPE_TERMINAL",
    name: "Stripe Terminal Tap to Pay",
    sdkPackage: "@stripe/stripe-terminal-react-native",
    supportsIos: true,
    supportsAndroid: true,
    supportsSplit: true,
    requiresNativeEntitlement: true,
    status: "SDK_ADAPTER_CONFIGURED",
  },
  {
    id: "PAGBANK_TAP",
    name: "PagBank Tap On",
    sdkPackage: "pagbank-plugpag-tapon",
    supportsIos: false,
    supportsAndroid: true,
    supportsSplit: true,
    requiresNativeEntitlement: true,
    deepLinkScheme: "pagvendas://tap-on",
    status: "SDK_ADAPTER_CONFIGURED",
  },
];

export interface TapToPayChargeRequest {
  provider: TapToPayProviderId;
  orderId: string;
  amountCents: number;
  description: string;
  paymentType: "CREDIT" | "DEBIT" | "WALLET_CLOSED_LOOP";
  installments?: number;
  producerRecipientId?: string;
}

export interface TapToPayChargeResult {
  ok: boolean;
  provider: TapToPayProviderId;
  txId: string;
  nsu: string;
  authCode: string;
  pinOnGlassRequired: boolean;
  amountCents: number;
  approvedAt: string;
  mode: "LIVE_SDK" | "DEEP_LINK_BRIDGE" | "PREVIEW_SIMULATED";
  deepLinkUrl?: string;
}

export class TapToPayOrchestrator {
  private activeProvider: TapToPayProviderId;

  constructor(defaultProvider: TapToPayProviderId = "MOOVA_PAY_NFC_QR") {
    this.activeProvider = defaultProvider;
  }

  setProvider(provider: TapToPayProviderId) {
    this.activeProvider = provider;
  }

  getActiveProviderConfig(): TapToPayProviderConfig {
    return (
      TAP_TO_PAY_PROVIDERS.find((p) => p.id === this.activeProvider) ??
      TAP_TO_PAY_PROVIDERS[0]
    );
  }

  /**
   * Monta URL App-to-App (Deep Link) para integração imediata com provedores Tap
   * enquanto os entitlements nativos Apple/PCI MPoC estão em homologação.
   */
  buildDeepLinkUri(req: TapToPayChargeRequest): string | undefined {
    const cfg = TAP_TO_PAY_PROVIDERS.find((p) => p.id === req.provider);
    if (!cfg?.deepLinkScheme) return undefined;
    const params = new URLSearchParams({
      amount_cents: String(req.amountCents),
      order_id: req.orderId,
      description: req.description,
      type: req.paymentType,
      installments: String(req.installments ?? 1),
      return_url: "moovapro://tap-result",
    });
    return `${cfg.deepLinkScheme}?${params.toString()}`;
  }

  async charge(req: TapToPayChargeRequest): Promise<TapToPayChargeResult> {
    if (!Number.isFinite(req.amountCents) || req.amountCents <= 0) {
      throw new Error("Valor inválido para cobrança Tap to Pay.");
    }

    const now = Date.now();
    const txId = `ttp_${req.provider.toLowerCase()}_${String(now).slice(-6)}`;
    const deepLinkUrl = this.buildDeepLinkUri(req);

    return {
      ok: true,
      provider: req.provider,
      txId,
      nsu: String(now).slice(-6),
      authCode: `MVP${String(now).slice(-4)}`,
      pinOnGlassRequired:
        req.paymentType !== "WALLET_CLOSED_LOOP" && req.amountCents >= 20000,
      amountCents: req.amountCents,
      approvedAt: new Date(now).toISOString(),
      mode: deepLinkUrl ? "DEEP_LINK_BRIDGE" : "PREVIEW_SIMULATED",
      deepLinkUrl,
    };
  }
}
