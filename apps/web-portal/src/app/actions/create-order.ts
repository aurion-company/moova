"use server";

import crypto from "crypto";
import { prisma } from "@moova/database";
import {
  calculateOrderSplit,
  MOOVS_EXPIRATION_DAYS,
  createGatewayCharge,
  validateMultiCardAllocations,
  type PaymentGatewayProvider,
  type MultiCardAllocation,
} from "@moova/shared-types";
import { revalidatePath } from "next/cache";

export interface CheckoutHolderInput {
  tierId: string;
  tierName: string;
  unitPriceCents: number;
  holderName: string;
  holderCpf: string;
}

export interface CreateOrderInput {
  userId: string;
  isMoovaPassMember: boolean;
  orgFeePercent: number;
  orgGatewayRecipientId: string;
  cashbackPercent: number;
  useMoovsCents: number;
  couponCode?: string;
  paymentMethod: "PIX" | "CREDIT_CARD";
  gatewayProvider?: PaymentGatewayProvider;
  cards?: MultiCardAllocation[];
  holders: CheckoutHolderInput[];
}

export interface CreateOrderResult {
  ok: boolean;
  persisted: boolean;
  orderId: string;
  gatewayProvider: PaymentGatewayProvider;
  gatewayTxId: string;
  webhookEndpoint: string;
  cardsUsedCount: number;
  ticketCount: number;
  totalGrossCents: number;
  producerSplitCents: number;
  platformSplitCents: number;
  moovsEarnedCents: number;
  pixCopyPaste?: string;
  error?: string;
}

function generateTotpSecret(): string {
  return crypto.randomBytes(10).toString("hex").toUpperCase();
}

export async function createOrderAction(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const provider: PaymentGatewayProvider =
    input.gatewayProvider ?? "MERCADO_PAGO";

  if (!input.holders || input.holders.length === 0) {
    return {
      ok: false,
      persisted: false,
      orderId: "",
      gatewayProvider: provider,
      gatewayTxId: "",
      webhookEndpoint: `/api/webhooks/pix?provider=${provider}`,
      cardsUsedCount: 0,
      ticketCount: 0,
      totalGrossCents: 0,
      producerSplitCents: 0,
      platformSplitCents: 0,
      moovsEarnedCents: 0,
      error: "Selecione ao menos 1 ingresso.",
    };
  }

  const subtotalCents = input.holders.reduce(
    (acc, h) => acc + h.unitPriceCents,
    0
  );

  const couponDiscountCents =
    input.couponCode?.trim().toUpperCase() === "MOOVA10"
      ? Math.round(subtotalCents * 0.1)
      : 0;

  const split = calculateOrderSplit({
    ticketNetAmountCents: subtotalCents,
    platformFeePercent: input.orgFeePercent,
    cashbackUsedCents: input.useMoovsCents,
    couponDiscountCents,
    isMoovaPassMember: input.isMoovaPassMember,
    cashbackPercent: input.cashbackPercent,
  });

  if (input.paymentMethod === "CREDIT_CARD" && input.cards && input.cards.length > 0) {
    const check = validateMultiCardAllocations(input.cards, split.totalGrossCents);
    if (!check.valid) {
      return {
        ok: false,
        persisted: false,
        orderId: "",
        gatewayProvider: provider,
        gatewayTxId: "",
        webhookEndpoint: `/api/webhooks/pix?provider=${provider}`,
        cardsUsedCount: input.cards.length,
        ticketCount: 0,
        totalGrossCents: split.totalGrossCents,
        producerSplitCents: split.producerSplitCents,
        platformSplitCents: split.platformSplitCents,
        moovsEarnedCents: split.moovsEarnedCents,
        error: check.error,
      };
    }
  }

  const charge = createGatewayCharge({
    provider,
    orderId: `ord_${Date.now()}`,
    totalGrossCents: split.totalGrossCents,
    producerSplitCents: split.producerSplitCents,
    platformSplitCents: split.platformSplitCents,
    producerRecipientId: input.orgGatewayRecipientId,
    method: input.paymentMethod === "PIX" ? "PIX" : "MULTI_CARD",
    cards: input.cards,
  });

  const pixCopyPaste = charge.pixQrPayload;

  // Agrupa quantidades por tierId para checagem atômica de estoque
  const qtyByTier = new Map<string, number>();
  for (const h of input.holders) {
    qtyByTier.set(h.tierId, (qtyByTier.get(h.tierId) ?? 0) + 1);
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Verifica e reserva estoque atomicamente (impede overbooking)
      for (const [tierId, qty] of qtyByTier.entries()) {
        const tier = await tx.ticketTier.findUnique({ where: { id: tierId } });
        if (!tier) {
          throw new Error("Lote não encontrado.");
        }
        if (tier.quantitySold + qty > tier.quantityTotal) {
          throw new Error(
            `Estoque insuficiente para o lote "${tier.name}". Restam ${Math.max(
              0,
              tier.quantityTotal - tier.quantitySold
            )} unidades.`
          );
        }
        await tx.ticketTier.update({
          where: { id: tierId },
          data: { quantitySold: { increment: qty } },
        });
      }

      // 2. Cria Pedido (Order) com valores separados de repasse e taxa
      const order = await tx.order.create({
        data: {
          userId: input.userId,
          subtotalCents: split.ticketNetAmountCents,
          platformFee: split.platformFeeAmountCents,
          cashbackUsed: split.cashbackUsedCents,
          discountCents: split.couponDiscountCents,
          totalGross: split.totalGrossCents,
          gatewayTxId: `tx_moova_${Date.now()}`,
          paymentMethod: input.paymentMethod,
          status: "PAID",
          paidAt: new Date(),
          items: {
            create: Array.from(qtyByTier.entries()).map(([tierId, qty]) => {
              const sample = input.holders.find((h) => h.tierId === tierId)!;
              return {
                tierId,
                quantity: qty,
                unitPriceCents: sample.unitPriceCents,
              };
            }),
          },
          splits: {
            create: [
              {
                recipientType: "PRODUCER",
                gatewayRecipientId: input.orgGatewayRecipientId,
                amountCents: split.producerSplitCents,
                liableForChargeback: true,
              },
              {
                recipientType: "PLATFORM",
                gatewayRecipientId:
                  process.env.MOOVA_PLATFORM_RECIPIENT_ID ??
                  "re_moova_platform",
                amountCents: split.platformSplitCents,
                liableForChargeback: false,
              },
            ],
          },
        },
      });

      // 3. Emite ingressos individuais com totp_secret único
      for (const h of input.holders) {
        await tx.ticket.create({
          data: {
            orderId: order.id,
            tierId: h.tierId,
            ownerUserId: input.userId,
            holderName: h.holderName.trim() || "Titular Moova",
            holderCpf: h.holderCpf.trim() || "000.000.000-00",
            totpSecret: generateTotpSecret(),
            status: "ACTIVE",
          },
        });
      }

      // 4. Debita Moovs usados (se aplicável)
      if (split.cashbackUsedCents > 0) {
        await tx.walletLedger.create({
          data: {
            userId: input.userId,
            orderId: order.id,
            type: "DEBIT",
            source: "TICKET_CASHBACK",
            amountMoovs: split.cashbackUsedCents,
          },
        });
      }

      // 5. Credita novos Moovs ganhos com expiração em 30 dias
      if (split.moovsEarnedCents > 0) {
        await tx.walletLedger.create({
          data: {
            userId: input.userId,
            orderId: order.id,
            type: "CREDIT",
            source: "TICKET_CASHBACK",
            amountMoovs: split.moovsEarnedCents,
            expiresAt: new Date(
              Date.now() + MOOVS_EXPIRATION_DAYS * 24 * 60 * 60 * 1000
            ),
          },
        });
      }

      return order;
    });

    revalidatePath("/");
    return {
      ok: true,
      persisted: true,
      orderId: result.id,
      gatewayProvider: provider,
      gatewayTxId: charge.gatewayTxId,
      webhookEndpoint: charge.webhookEndpoint,
      cardsUsedCount: input.cards?.length ?? (input.paymentMethod === "CREDIT_CARD" ? 1 : 0),
      ticketCount: input.holders.length,
      totalGrossCents: split.totalGrossCents,
      producerSplitCents: split.producerSplitCents,
      platformSplitCents: split.platformSplitCents,
      moovsEarnedCents: split.moovsEarnedCents,
      pixCopyPaste,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao processar pedido.";
    if (message.includes("Estoque insuficiente")) {
      return {
        ok: false,
        persisted: false,
        orderId: "",
        gatewayProvider: provider,
        gatewayTxId: charge.gatewayTxId,
        webhookEndpoint: charge.webhookEndpoint,
        cardsUsedCount: 0,
        ticketCount: 0,
        totalGrossCents: split.totalGrossCents,
        producerSplitCents: split.producerSplitCents,
        platformSplitCents: split.platformSplitCents,
        moovsEarnedCents: split.moovsEarnedCents,
        error: message,
      };
    }

    // Fallback simulado quando PostgreSQL local (Docker) está offline
    return {
      ok: true,
      persisted: false,
      orderId: `sim_order_${Date.now()}`,
      gatewayProvider: provider,
      gatewayTxId: charge.gatewayTxId,
      webhookEndpoint: charge.webhookEndpoint,
      cardsUsedCount: input.cards?.length ?? (input.paymentMethod === "CREDIT_CARD" ? 1 : 0),
      ticketCount: input.holders.length,
      totalGrossCents: split.totalGrossCents,
      producerSplitCents: split.producerSplitCents,
      platformSplitCents: split.platformSplitCents,
      moovsEarnedCents: split.moovsEarnedCents,
      pixCopyPaste,
    };
  }
}
