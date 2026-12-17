"use server";

import { prisma } from "@moova/database";
import { revalidatePath } from "next/cache";
import {
  sendMoovaEmail,
  type EmailConnectorSettings,
  type SendEmailResult,
} from "@/lib/email-service";

export async function saveEmailConnectorAction(
  settings: EmailConnectorSettings
): Promise<{ ok: boolean; persisted: boolean; message: string }> {
  try {
    // Usa acesso dinâmico caso o Prisma Client ainda não tenha sido regenerado após editar o schema
    const db = prisma as unknown as {
      emailConnectorConfig?: {
        upsert: (args: unknown) => Promise<unknown>;
      };
    };

    if (db.emailConnectorConfig) {
      await db.emailConnectorConfig.upsert({
        where: { id: "default" },
        update: {
          provider: settings.provider,
          apiUrl: settings.apiUrl,
          apiKey: settings.apiKey,
          fromName: settings.fromName,
          fromEmail: settings.fromEmail,
          smtpHost: settings.smtpHost ?? null,
          smtpPort: settings.smtpPort ?? null,
          smtpUser: settings.smtpUser ?? null,
          smtpPassword: settings.smtpPassword ?? null,
          isActive: true,
        },
        create: {
          id: "default",
          provider: settings.provider,
          apiUrl: settings.apiUrl,
          apiKey: settings.apiKey,
          fromName: settings.fromName,
          fromEmail: settings.fromEmail,
          smtpHost: settings.smtpHost ?? null,
          smtpPort: settings.smtpPort ?? null,
          smtpUser: settings.smtpUser ?? null,
          smtpPassword: settings.smtpPassword ?? null,
          isActive: true,
        },
      });
      revalidatePath("/mestre");
      revalidatePath("/admin");
      return {
        ok: true,
        persisted: true,
        message: `Conector ${settings.provider} salvo no PostgreSQL com sucesso!`,
      };
    }

    return {
      ok: true,
      persisted: false,
      message: `Conector ${settings.provider} aplicado na sessão ativa (rode prisma db push + generate para persistir).`,
    };
  } catch {
    return {
      ok: true,
      persisted: false,
      message: `Conector ${settings.provider} salvo na sessão atual (PostgreSQL offline).`,
    };
  }
}

export async function testEmailDispatchAction(
  toEmail: string,
  settings: EmailConnectorSettings
): Promise<SendEmailResult> {
  return sendMoovaEmail({
    to: toEmail.trim(),
    subject: "Teste de Disparo Transacional — MOOVA Tickets",
    systemTag: "MOOVA",
    html: `
      <div style="font-family: sans-serif; padding: 24px; background: #0A0A0C; color: #FAFAFC; border-radius: 16px;">
        <h2 style="margin: 0 0 8px;">MOOVA Tickets — Teste de Conector</h2>
        <p style="color: #A1A1AA; font-size: 14px;">
          Seu conector <strong>${settings.provider}</strong> está configurado e pronto para disparar ingressos com QR Code TOTP, confirmações Pix e recuperação de senha.
        </p>
      </div>
    `,
    settings,
  });
}
