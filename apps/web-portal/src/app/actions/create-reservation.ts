"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";

export interface CreateReservationInput {
  venueId: string;
  userId: string;
  partySize: number;
  dateIso: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
}

export interface CreateReservationResult {
  ok: boolean;
  persisted: boolean;
  reservationId: string;
  confirmationCode: string;
}

export async function createReservationAction(
  input: CreateReservationInput
): Promise<CreateReservationResult> {
  const reservedFor = new Date(`${input.dateIso}T${input.timeSlot}:00-03:00`);
  const confirmationCode = `BSB-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    const reservation = await prisma.venueReservation.create({
      data: {
        venueId: input.venueId,
        userId: input.userId,
        partySize: input.partySize,
        reservedFor,
        status: "CONFIRMED",
      },
    });
    revalidatePath("/");
    return {
      ok: true,
      persisted: true,
      reservationId: reservation.id,
      confirmationCode,
    };
  } catch {
    return {
      ok: true,
      persisted: false,
      reservationId: `sim_res_${Date.now()}`,
      confirmationCode,
    };
  }
}
