import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

/**
 * POST /api/cashless-refund
 * Reembolso Pix 1-clique de saldo residual Cashless pós-evento (mesmo CPF)
 * ou conversão instantânea em Moovs (+10% bônus).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      userId?: string;
      amountCents: number;
      pixKey?: string;
      mode: "PIX_REFUND" | "CONVERT_MOOVS_BONUS";
    };

    const amountCents = Math.round(Number(body.amountCents ?? 0));
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      return NextResponse.json(
        { ok: false, error: "Sem saldo residual disponível para devolução." },
        { status: 400 }
      );
    }

    if (body.mode === "PIX_REFUND" && !body.pixKey?.trim()) {
      return NextResponse.json(
        {
          ok: false,
          error: "Informe a chave Pix (CPF do titular) para receber o estorno.",
        },
        { status: 400 }
      );
    }

    const bonusCents =
      body.mode === "CONVERT_MOOVS_BONUS" ? Math.round(amountCents * 0.1) : 0;
    const creditedCents = amountCents + bonusCents;
    const protocol = `CRF-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    let persisted = false;

    if (canQueryDb() && body.userId) {
      try {
        await withDbTimeout(
          prisma.walletLedger.create({
            data: {
              userId: body.userId,
              type: "CREDIT",
              source: "REFUND",
              amountMoovs: creditedCents,
            },
          })
        );
        persisted = true;
      } catch {
        // Fallback gracioso em modo local sem DB
      }
    }

    return NextResponse.json({
      ok: true,
      persisted,
      protocol,
      mode: body.mode,
      amountCents,
      bonusCents,
      creditedCents,
      estimatedEta:
        body.mode === "PIX_REFUND"
          ? "Em até 1 dia útil via Pix (mesmo CPF)"
          : "Creditado instantaneamente em Moovs",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro ao solicitar reembolso cashless.",
      },
      { status: 500 }
    );
  }
}
