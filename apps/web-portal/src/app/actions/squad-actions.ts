"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";

export async function createSquadAction(
  creatorId: string,
  name: string,
  affinityTags: string[]
): Promise<{ ok: boolean; persisted: boolean; inviteCode: string }> {
  const cleanName = name.trim();
  const inviteCode = `${cleanName
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 6)
    .toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    await prisma.squad.create({
      data: {
        creatorId,
        name: cleanName,
        affinityTagsJson: affinityTags,
        inviteCode,
        members: {
          create: { userId: creatorId, role: "ADMIN" },
        },
      },
    });
    revalidatePath("/squads");
    return { ok: true, persisted: true, inviteCode };
  } catch {
    return { ok: true, persisted: false, inviteCode };
  }
}

export async function voteSquadPollExtended(
  pollId: string,
  userId: string,
  choice: "SIM" | "TALVEZ" | "PASSO"
): Promise<{ ok: boolean; persisted: boolean }> {
  try {
    await prisma.squadPollVote.upsert({
      where: { pollId_userId: { pollId, userId } },
      update: { choice },
      create: { pollId, userId, choice },
    });
    revalidatePath("/squads");
    return { ok: true, persisted: true };
  } catch {
    return { ok: true, persisted: false };
  }
}
