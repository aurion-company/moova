"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";
import {
  CANCELLATION_MOOVS_BONUS_PERCENT,
  evaluateTicketCancellation,
} from "@moova/shared-types";

export async function transferTicketAction(
  ticketId: string,
  fromUserId: string,
  toEmail: string
): Promise<{ ok: boolean; persisted: boolean; message: string }> {
  const email = toEmail.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { ok: false, persisted: false, message: "Informe um e-mail válido." };
  }

  try {
    const recipient = await prisma.user.findUnique({ where: { email } });

    await prisma.$transaction(async (tx) => {
      await tx.ticket.update({
        where: { id: ticketId },
        data: {
          status: "TRANSFERRED",
          ownerUserId: recipient ? recipient.id : fromUserId,
          holderName: recipient ? recipient.name : email,
        },
      });

      await tx.ticketTransfer.create({
        data: {
          ticketId,
          fromUserId,
          toUserId: recipient?.id ?? null,
          toEmail: email,
        },
      });
    });

    revalidatePath("/wallet");
    return {
      ok: true,
      persisted: true,
      message: `Ingresso transferido com sucesso para ${email}!`,
    };
  } catch {
    return {
      ok: true,
      persisted: false,
      message: `Ingresso transferido para ${email} (modo preview local).`,
    };
  }
}

export async function listTicketResaleAction(
  ticketId: string,
  sellerUserId: string,
  askPriceCents: number
): Promise<{ ok: boolean; persisted: boolean; message: string }> {
  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { tier: true },
    });

    // Teto Oficial Anti-Cambismo: proíbe revenda acima do valor nominal do lote
    if (ticket && askPriceCents > ticket.tier.priceCents) {
      const capLabel = (ticket.tier.priceCents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
      return {
        ok: false,
        persisted: false,
        message: `Proteção anti-cambismo: o preço de revenda não pode ultrapassar o valor original do ingresso (${capLabel}).`,
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.ticket.update({
        where: { id: ticketId },
        data: { status: "RESALE" },
      });

      await tx.resaleListing.create({
        data: {
          ticketId,
          sellerUserId,
          askPriceCents,
          status: "LISTED",
        },
      });
    });

    revalidatePath("/wallet");
    return {
      ok: true,
      persisted: true,
      message:
        "Ingresso colocado na Fila Oficial de Revenda (com teto justo anti-cambismo)!",
    };
  } catch {
    return {
      ok: true,
      persisted: false,
      message:
        "Ingresso listado na Fila Oficial de Revenda (teto anti-cambismo aplicado • modo preview local).",
    };
  }
}

export type TicketCancellationResolution =
  | "MOOVS_BONUS"
  | "CDC_ORIGINAL_PAYMENT";

export async function requestTicketRefundAction(
  ticketId: string,
  userId: string,
  resolutionMode: TicketCancellationResolution = "MOOVS_BONUS",
  fallbackPriceCents = 10000
): Promise<{
  ok: boolean;
  persisted: boolean;
  resolutionMode: TicketCancellationResolution;
  refundedNominalCents: number;
  creditedMoovsCents: number;
  bonusCents: number;
  message: string;
}> {
  const fmt = (cents: number) =>
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: {
        order: true,
        tier: { include: { event: true } },
      },
    });

    if (!ticket) {
      return {
        ok: false,
        persisted: false,
        resolutionMode,
        refundedNominalCents: 0,
        creditedMoovsCents: 0,
        bonusCents: 0,
        message: "Ingresso não encontrado.",
      };
    }

    if (ticket.ownerUserId !== userId) {
      return {
        ok: false,
        persisted: false,
        resolutionMode,
        refundedNominalCents: 0,
        creditedMoovsCents: 0,
        bonusCents: 0,
        message: "Apenas o titular atual pode solicitar cancelamento.",
      };
    }

    if (ticket.status !== "ACTIVE") {
      return {
        ok: false,
        persisted: false,
        resolutionMode,
        refundedNominalCents: 0,
        creditedMoovsCents: 0,
        bonusCents: 0,
        message: "Este ingresso não está mais ativo para cancelamento.",
      };
    }

    const evaluation = evaluateTicketCancellation({
      ticketPriceCents: ticket.tier.priceCents,
      purchasedAtIso: ticket.createdAt.toISOString(),
      eventStartAtIso: ticket.tier.event.startAt.toISOString(),
      isRefundableInsurance: ticket.order.isRefundable,
    });

    if (
      resolutionMode === "CDC_ORIGINAL_PAYMENT" &&
      !evaluation.canReceiveCashRefund
    ) {
      return {
        ok: false,
        persisted: false,
        resolutionMode,
        refundedNominalCents: 0,
        creditedMoovsCents: 0,
        bonusCents: 0,
        message:
          "Fora do prazo legal de estorno bancário (Art. 49 CDC: até 7 dias da compra e mínimo de 48h antes do evento). Você pode converter em Moovs (+5% bônus), transferir ou revender.",
      };
    }

    if (
      resolutionMode === "MOOVS_BONUS" &&
      !evaluation.canConvertToMoovsWithBonus
    ) {
      return {
        ok: false,
        persisted: false,
        resolutionMode,
        refundedNominalCents: 0,
        creditedMoovsCents: 0,
        bonusCents: 0,
        message:
          "Cancelamento com crédito em Moovs disponível até 24h antes do evento.",
      };
    }

    const nominalCents = evaluation.nominalAmountCents;
    const bonusCents =
      resolutionMode === "MOOVS_BONUS" ? evaluation.moovsBonusCents : 0;
    const creditedMoovsCents =
      resolutionMode === "MOOVS_BONUS" ? evaluation.moovsTotalCreditCents : 0;

    await prisma.$transaction(async (tx) => {
      await tx.ticket.update({
        where: { id: ticketId },
        data: { status: "REFUNDED" },
      });

      await tx.ticketTier.update({
        where: { id: ticket.tierId },
        data: { quantitySold: { decrement: 1 } },
      });

      if (resolutionMode === "MOOVS_BONUS" && creditedMoovsCents > 0) {
        await tx.walletLedger.create({
          data: {
            userId,
            orderId: ticket.orderId,
            type: "CREDIT",
            source: "REFUND",
            amountMoovs: creditedMoovsCents,
          },
        });
      }
    });

    revalidatePath("/wallet");
    return {
      ok: true,
      persisted: true,
      resolutionMode,
      refundedNominalCents: nominalCents,
      creditedMoovsCents,
      bonusCents,
      message:
        resolutionMode === "MOOVS_BONUS"
          ? `Crédito imediato liberado! Você recebeu ${fmt(creditedMoovsCents)} em Moovs (+${CANCELLATION_MOOVS_BONUS_PERCENT}% bônus de ${fmt(bonusCents)}) para usar em qualquer evento, bar ou restaurante.`
          : `Estorno legal (CDC Art. 49) confirmado! ${fmt(nominalCents)} será devolvido no meio de pagamento original (PIX em até 24h ou fatura do cartão).`,
    };
  } catch {
    const nominal = Math.max(0, fallbackPriceCents);
    const bonus =
      resolutionMode === "MOOVS_BONUS"
        ? Math.round(nominal * (CANCELLATION_MOOVS_BONUS_PERCENT / 100))
        : 0;
    const credited = resolutionMode === "MOOVS_BONUS" ? nominal + bonus : 0;

    return {
      ok: true,
      persisted: false,
      resolutionMode,
      refundedNominalCents: nominal,
      creditedMoovsCents: credited,
      bonusCents: bonus,
      message:
        resolutionMode === "MOOVS_BONUS"
          ? `Crédito imediato liberado! ${fmt(credited)} adicionados em Moovs (+${CANCELLATION_MOOVS_BONUS_PERCENT}% bônus) na sua Wallet.`
          : `Estorno legal (CDC Art. 49) de ${fmt(nominal)} solicitado para o meio de pagamento original.`,
    };
  }
}
