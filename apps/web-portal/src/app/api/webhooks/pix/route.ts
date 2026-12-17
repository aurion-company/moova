import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { MOOVS_EXPIRATION_DAYS } from "@moova/shared-types";

/**
 * Webhook unificado de confirmação PIX (Mercado Pago, Asaas e Stripe).
 * POST /api/webhooks/pix?provider=MERCADO_PAGO|ASAAS|STRIPE
 */
export async function POST(request: NextRequest) {
  try {
    const provider =
      request.nextUrl.searchParams.get("provider") ?? "MERCADO_PAGO";
    const body = (await request.json()) as {
      event?: string;
      gatewayTxId?: string;
      orderId?: string;
      paidAmountCents?: number;
    };

    const gatewayTxId = body.gatewayTxId;
    const orderId = body.orderId;

    if (!gatewayTxId && !orderId) {
      return NextResponse.json(
        { ok: false, error: "gatewayTxId ou orderId é obrigatório." },
        { status: 400 }
      );
    }

    try {
      const order = await prisma.order.findFirst({
        where: orderId ? { id: orderId } : { gatewayTxId },
      });

      if (order && order.status !== "PAID") {
        await prisma.$transaction(async (tx) => {
          await tx.order.update({
            where: { id: order.id },
            data: { status: "PAID", paidAt: new Date() },
          });

          const cashbackMoovs = Math.round(order.subtotalCents * 0.03);
          if (cashbackMoovs > 0) {
            await tx.walletLedger.create({
              data: {
                userId: order.userId,
                orderId: order.id,
                type: "CREDIT",
                source: "TICKET_CASHBACK",
                amountMoovs: cashbackMoovs,
                expiresAt: new Date(
                  Date.now() + MOOVS_EXPIRATION_DAYS * 24 * 60 * 60 * 1000
                ),
              },
            });
          }
        });
      }

      return NextResponse.json({
        ok: true,
        provider,
        persisted: true,
        event: body.event ?? "PAYMENT_CONFIRMED",
        orderId: order?.id ?? orderId,
        confirmedAt: new Date().toISOString(),
      });
    } catch {
      // Fallback limpo caso PostgreSQL local esteja offline
      return NextResponse.json({
        ok: true,
        provider,
        persisted: false,
        event: body.event ?? "PAYMENT_CONFIRMED",
        orderId: orderId ?? gatewayTxId,
        confirmedAt: new Date().toISOString(),
      });
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON inválido no webhook PIX." },
      { status: 400 }
    );
  }
}
