import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

// Store em memória para impedir replay attack (uso único do QR TOTP 15s) no modo preview
const globalForMoovaPay = globalThis as unknown as {
  __moovaPayUsedNonces?: Set<string>;
};
const usedNonces =
  globalForMoovaPay.__moovaPayUsedNonces ??
  (globalForMoovaPay.__moovaPayUsedNonces = new Set<string>());

function computeExpectedTotp15s(secret: string, bucket: number): string {
  let hash = 2166136261;
  const input = `${secret}:${bucket}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return String(Math.abs(hash) % 1000000).padStart(6, "0");
}

function parseMoovaPayPayload(raw: string): {
  userId: string;
  code: string;
  bucket: number;
} | null {
  const trimmed = raw.trim();
  const parts = trimmed.split(":");
  // Formato: MOOVA-PAY:<userId>:<code6>:<bucket>
  if (parts.length !== 4 || parts[0] !== "MOOVA-PAY") return null;
  const userId = parts[1];
  const code = parts[2];
  const bucket = Number.parseInt(parts[3], 10);
  if (!userId || !/^\d{6}$/.test(code) || !Number.isFinite(bucket)) return null;
  return { userId, code, bucket };
}

/**
 * POST /api/moova-pay/charge
 * Cobra diretamente do Cartão Moova Virtual (Cashless/Moovs) validando o QR Dinâmico TOTP 15s.
 * Bloqueia prints de tela e replay attack (uso único do par userId:bucket:code).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      qrPayload: string;
      amountCents: number;
      description?: string;
      eventSlug?: string;
      operatorId?: string;
    };

    const amountCents = Math.round(Number(body.amountCents ?? 0));
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      return NextResponse.json(
        { ok: false, error: "Informe um valor válido maior que zero." },
        { status: 400 }
      );
    }

    const parsed = parseMoovaPayPayload(body.qrPayload ?? "");
    if (!parsed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "QR Code inválido. Peça para o cliente abrir o Cartão Moova Virtual na Wallet (formato MOOVA-PAY).",
        },
        { status: 400 }
      );
    }

    const currentBucket = Math.floor(Date.now() / 15000);
    // Tolerância de ±1 janela (15s) para diferença de relógio entre celular e servidor
    if (Math.abs(currentBucket - parsed.bucket) > 1) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "QR Code expirado (print de tela ou código antigo). Aguarde o novo código de 15s.",
          code: "EXPIRED_TOTP",
        },
        { status: 401 }
      );
    }

    const expected = computeExpectedTotp15s(
      `MOOVA-PAY-${parsed.userId}`,
      parsed.bucket
    );
    if (expected !== parsed.code) {
      return NextResponse.json(
        {
          ok: false,
          error: "Assinatura TOTP inválida. Possível tentativa de fraude.",
          code: "INVALID_TOTP",
        },
        { status: 401 }
      );
    }

    const nonce = `${parsed.userId}:${parsed.bucket}:${parsed.code}`;
    if (usedNonces.has(nonce)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Este QR Code de 15s já foi utilizado. Aguarde a renovação automática para nova cobrança.",
          code: "REPLAY_BLOCKED",
        },
        { status: 409 }
      );
    }
    usedNonces.add(nonce);
    // Limpeza simples para não crescer indefinidamente
    if (usedNonces.size > 2000) {
      usedNonces.clear();
    }

    const txId = `mpay_${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    let persisted = false;

    if (canQueryDb()) {
      try {
        await withDbTimeout(
          prisma.walletLedger.create({
            data: {
              userId: parsed.userId,
              type: "DEBIT",
              source: "RESTAURANT",
              amountMoovs: amountCents,
            },
          })
        );
        persisted = true;
      } catch {
        // Fallback gracioso em modo local sem PostgreSQL
      }
    }

    return NextResponse.json({
      ok: true,
      persisted,
      txId,
      userId: parsed.userId,
      amountCents,
      description: body.description?.trim() || "Consumo via MOOVA Pay",
      eventSlug: body.eventSlug ?? "evento-moova",
      totpBucket: parsed.bucket,
      antiReplayNonce: nonce,
      chargedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro ao processar débito MOOVA Pay.",
      },
      { status: 500 }
    );
  }
}
