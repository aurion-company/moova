"use server";

import { prisma, Prisma } from "@moova/database";
import type { StoredTranslationsMap } from "@moova/i18n";
import { revalidatePath } from "next/cache";
import { generateEntityTranslations } from "@/lib/auto-translate-service";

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
): Promise<{
  ok: boolean;
  persisted: boolean;
  slug: string;
  translationsJson: StoredTranslationsMap;
  engine: "GEMINI_API" | "MOOVA_GLOSSARY";
}> {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const bodyMd = `# ${title}\n\n${summary}`;
  const { translationsJson, engine } = await generateEntityTranslations({
    title,
    summary,
    bodyMd,
  });

  try {
    await prisma.editorialGuide.create({
      data: {
        title,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        summary,
        bodyMd,
        isPublished: true,
        publishedAt: new Date(),
        translationsJson: translationsJson as unknown as Prisma.InputJsonValue,
      },
    });
    revalidatePath("/");
    revalidatePath("/admin");
    return { ok: true, persisted: true, slug, translationsJson, engine };
  } catch {
    return { ok: true, persisted: false, slug, translationsJson, engine };
  }
}

export async function createPartnerEventWithAutoI18nAction(input: {
  title: string;
  category: string;
  description: string;
  venueName: string;
  neighborhood?: string;
  tiers?: { id: string; name: string; priceCents: number; quantityTotal: number }[];
}): Promise<{
  ok: boolean;
  persisted: boolean;
  slug: string;
  translationsJson: StoredTranslationsMap;
  engine: "GEMINI_API" | "MOOVA_GLOSSARY";
}> {
  const slugBase = input.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = `${slugBase || "evento-moova"}-${Date.now().toString().slice(-4)}`;

  const tiersRecord: Record<string, string> | undefined = input.tiers
    ? Object.fromEntries(input.tiers.map((t) => [t.id, t.name]))
    : undefined;

  const { translationsJson, engine } = await generateEntityTranslations({
    title: input.title,
    category: input.category,
    description: input.description,
    tiers: tiersRecord,
  });

  try {
    const firstOrg = await prisma.organization.findFirst({
      select: { id: true },
    });
    if (!firstOrg) {
      return { ok: true, persisted: false, slug, translationsJson, engine };
    }

    const startAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const endAt = new Date(startAt.getTime() + 6 * 60 * 60 * 1000);

    await prisma.event.create({
      data: {
        orgId: firstOrg.id,
        title: input.title,
        slug,
        category: input.category,
        description: input.description,
        venueName: input.venueName || "Arena Moova Brasília",
        neighborhood: input.neighborhood || "Asa Sul",
        address: `${input.venueName || "Arena Moova"}, ${input.neighborhood || "Asa Sul"} — Brasília, DF`,
        startAt,
        endAt,
        status: "PUBLISHED",
        translationsJson: translationsJson as unknown as Prisma.InputJsonValue,
      },
    });
    revalidatePath("/");
    revalidatePath("/parceiro");
    return { ok: true, persisted: true, slug, translationsJson, engine };
  } catch {
    return { ok: true, persisted: false, slug, translationsJson, engine };
  }
}
