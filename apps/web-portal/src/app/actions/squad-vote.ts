"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";

export async function voteOnSquadPoll(
  pollId: string,
  userId: string,
  choice: "SIM" | "TALVEZ"
): Promise<{ ok: boolean; persisted: boolean }> {
  try {
    await prisma.squadPollVote.upsert({
      where: {
        pollId_userId: { pollId, userId },
      },
      update: { choice },
      create: { pollId, userId, choice },
    });
    revalidatePath("/");
    return { ok: true, persisted: true };
  } catch {
    // Permite feedback otimista mesmo quando PostgreSQL local estiver offline
    return { ok: true, persisted: false };
  }
}
