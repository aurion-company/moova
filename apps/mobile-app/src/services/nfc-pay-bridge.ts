/**
 * NfcPayBridge — Ponte NFC para Arranjo Fechado MOOVA Pay
 * Suporta:
 *  1) Pulseira/Cartão físico NFC (NTAG/MIFARE — Android e iPhone)
 *  2) Celular-com-celular Android via HCE (Host Card Emulation) com TOTP 15s
 *  3) Fallback universal QR Dinâmico TOTP 15s (iPhone e Android sem hardware extra)
 *  4) Leitores externos Apple VAS / Google Smart Tap (USB-C / Bluetooth)
 */

export type NfcReadSource =
  | "PHYSICAL_WRISTBAND_TAG"
  | "ANDROID_HCE_PHONE"
  | "APPLE_VAS_READER"
  | "GOOGLE_SMART_TAP_READER"
  | "DYNAMIC_QR_TOTP_15S";

export interface NfcPayPayload {
  source: NfcReadSource;
  token: string;
  uid?: string;
  userId?: string;
  totpCode?: string;
  totpBucket?: number;
  readAtIso: string;
}

export interface OfflineCashlessDebit {
  id: string;
  uid: string;
  amountCents: number;
  description: string;
  eventSlug: string;
  operatorId: string;
  debitedAtIso: string;
  synced: boolean;
}

/**
 * Gera payload dinâmico MOOVA-PAY com janela de 15 segundos (anti-print / anti-clone).
 */
export function buildMoovaPayTotpToken(userId: string, nowMs = Date.now()): {
  payload: string;
  code: string;
  bucket: number;
  secondsLeft: number;
} {
  const bucket = Math.floor(nowMs / 15000);
  const secondsLeft = 15 - Math.floor((nowMs % 15000) / 1000);
  let hash = 2166136261;
  const input = `MOOVA-PAY-${userId}:${bucket}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = String(Math.abs(hash) % 1000000).padStart(6, "0");
  return {
    payload: `MOOVA-PAY:${userId}:${code}:${bucket}`,
    code,
    bucket,
    secondsLeft,
  };
}

/**
 * Fila offline local para débitos de pulseira/cartão NFC sem internet no evento.
 * Quando conectado à API/Rust core, drena com chave de idempotência `id`.
 */
export class OfflineCashlessQueue {
  private queue: OfflineCashlessDebit[] = [];

  enqueue(entry: Omit<OfflineCashlessDebit, "id" | "debitedAtIso" | "synced">) {
    const record: OfflineCashlessDebit = {
      ...entry,
      id: `off_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      debitedAtIso: new Date().toISOString(),
      synced: false,
    };
    this.queue.push(record);
    return record;
  }

  pending(): OfflineCashlessDebit[] {
    return this.queue.filter((item) => !item.synced);
  }

  markSynced(ids: string[]) {
    const set = new Set(ids);
    this.queue = this.queue.map((item) =>
      set.has(item.id) ? { ...item, synced: true } : item
    );
  }
}

/**
 * Envia uma cobrança MOOVA Pay (QR Dinâmico TOTP 15s) para o backend web ou Rust core.
 */
export async function chargeMoovaPayRemote(input: {
  apiBaseUrl: string;
  qrPayload: string;
  amountCents: number;
  description: string;
  eventSlug?: string;
}): Promise<{ ok: boolean; txId?: string; error?: string }> {
  try {
    const res = await fetch(`${input.apiBaseUrl}/api/moova-pay/charge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        qrPayload: input.qrPayload,
        amountCents: input.amountCents,
        description: input.description,
        eventSlug: input.eventSlug,
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      return { ok: true, txId: data.txId };
    }
    return { ok: false, error: data.error || "Falha ao debitar MOOVA Pay." };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Sem conexão com o servidor MOOVA Pay.",
    };
  }
}
