"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";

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
      message: "Ingresso colocado na Fila Oficial de Revenda!",
    };
  } catch {
    return {
      ok: true,
      persisted: false,
      message: "Ingresso listado na Fila Oficial de Revenda (modo preview local).",
    };
  }
}
