"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";

export async function updateOrgFeesAction(
  orgId: string,
  customFeePercent: number,
  payoutDelayDays: number,
  allowAnticipation: boolean
): Promise<{ ok: boolean; persisted: boolean }> {
  try {
    await prisma.organization.update({
      where: { id: orgId },
      data: {
        customFeePercent,
        payoutDelayDays,
        allowAnticipation,
      },
    });
    revalidatePath("/admin");
    revalidatePath("/parceiro");
    return { ok: true, persisted: true };
  } catch {
    return { ok: true, persisted: false };
  }
}

export async function approveOrganizationAction(
  orgId: string,
  status: "ACTIVE" | "REJECTED"
): Promise<{ ok: boolean; persisted: boolean }> {
  try {
    await prisma.organization.update({
      where: { id: orgId },
      data: { status },
    });
    revalidatePath("/admin");
    return { ok: true, persisted: true };
  } catch {
    return { ok: true, persisted: false };
  }
}

export async function createEditorialGuideAction(
  title: string,
  summary: string
): Promise<{ ok: boolean; persisted: boolean; slug: string }> {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  try {
    await prisma.editorialGuide.create({
      data: {
        title,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        summary,
        bodyMd: `# ${title}\n\n${summary}`,
        isPublished: true,
        publishedAt: new Date(),
      },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, persisted: true, slug };
  } catch {
    return { ok: true, persisted: false, slug };
  }
}
