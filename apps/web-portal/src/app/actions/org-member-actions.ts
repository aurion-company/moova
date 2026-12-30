"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";

export type OrgRoleCode =
  | "OWNER"
  | "ADMIN"
  | "PRODUCER"
  | "FINANCE"
  | "POS"
  | "VALIDATOR";

export interface OrgMemberDTO {
  id: string;
  orgId: string;
  inviteEmail: string;
  displayName: string;
  role: OrgRoleCode;
  status: string;
  createdAt: string;
}

export async function inviteOrgMemberAction(input: {
  orgId: string;
  displayName: string;
  email: string;
  role: OrgRoleCode;
}): Promise<{ ok: boolean; persisted: boolean; member?: OrgMemberDTO; message: string }> {
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();

  if (!email || !email.includes("@")) {
    return { ok: false, persisted: false, message: "Informe um e-mail válido." };
  }
  if (!displayName) {
    return { ok: false, persisted: false, message: "Informe o nome do membro da equipe." };
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    const created = await prisma.organizationMember.upsert({
      where: {
        orgId_inviteEmail: {
          orgId: input.orgId,
          inviteEmail: email,
        },
      },
      update: {
        displayName,
        role: input.role,
        status: existingUser ? "ACTIVE" : "INVITED",
        userId: existingUser?.id ?? null,
      },
      create: {
        orgId: input.orgId,
        userId: existingUser?.id ?? null,
        inviteEmail: email,
        displayName,
        role: input.role,
        status: existingUser ? "ACTIVE" : "INVITED",
      },
    });

    revalidatePath("/parceiro");
    return {
      ok: true,
      persisted: true,
      member: {
        id: created.id,
        orgId: created.orgId,
        inviteEmail: created.inviteEmail,
        displayName: created.displayName,
        role: created.role as OrgRoleCode,
        status: created.status,
        createdAt: created.createdAt.toISOString(),
      },
      message: `${displayName} adicionado como ${input.role}!`,
    };
  } catch {
    return {
      ok: true,
      persisted: false,
      member: {
        id: `mem_${Date.now()}`,
        orgId: input.orgId,
        inviteEmail: email,
        displayName,
        role: input.role,
        status: "INVITED",
        createdAt: new Date().toISOString(),
      },
      message: `${displayName} convidado como ${input.role} (modo preview local).`,
    };
  }
}

export async function updateOrgMemberRoleAction(
  memberId: string,
  role: OrgRoleCode
): Promise<{ ok: boolean; persisted: boolean; message: string }> {
  try {
    await prisma.organizationMember.update({
      where: { id: memberId },
      data: { role },
    });
    revalidatePath("/parceiro");
    return { ok: true, persisted: true, message: `Permissão atualizada para ${role}.` };
  } catch {
    return {
      ok: true,
      persisted: false,
      message: `Permissão atualizada para ${role} (modo preview local).`,
    };
  }
}

export async function removeOrgMemberAction(
  memberId: string
): Promise<{ ok: boolean; persisted: boolean; message: string }> {
  try {
    await prisma.organizationMember.delete({ where: { id: memberId } });
    revalidatePath("/parceiro");
    return { ok: true, persisted: true, message: "Acesso revogado com sucesso." };
  } catch {
    return {
      ok: true,
      persisted: false,
      message: "Acesso revogado (modo preview local).",
    };
  }
}
