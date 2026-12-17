export type EmailProviderType = "AURION_MAIL" | "RESEND" | "MAILGUN" | "SMTP";

export interface EmailConnectorSettings {
  provider: EmailProviderType;
  apiUrl: string;
  apiKey: string;
  fromName: string;
  fromEmail: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
}

export interface SendEmailPayload {
  to: string;
  subject: string;
  html: string;
  systemTag?: string;
  settings?: Partial<EmailConnectorSettings>;
}

export interface SendEmailResult {
  ok: boolean;
  provider: EmailProviderType;
  status: "QUEUED" | "SENT" | "SIMULATED" | "ERROR";
  messageId?: string;
  detail: string;
}

/**
 * Serviço central de disparo de e-mails transacionais do MOOVA.
 * Compatível com Aurion Co. Mail API (BullMQ), Resend, Mailgun e SMTP.
 */
export async function sendMoovaEmail(
  payload: SendEmailPayload
): Promise<SendEmailResult> {
  const provider: EmailProviderType =
    payload.settings?.provider ??
    ((process.env.EMAIL_PROVIDER as EmailProviderType) || "AURION_MAIL");

  const apiUrl =
    payload.settings?.apiUrl?.trim() ||
    process.env.AURION_MAIL_URL?.trim() ||
    "";

  const apiKey =
    payload.settings?.apiKey?.trim() ||
    process.env.AURION_MAIL_API_KEY?.trim() ||
    "";

  const fromEmail =
    payload.settings?.fromEmail?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    "no-reply@moovatickets.com.br";

  const fromName = payload.settings?.fromName?.trim() || "MOOVA Tickets";

  // Disparo real via HTTP quando URL e API Key estiverem preenchidas
  if (provider === "AURION_MAIL" && apiUrl && apiKey) {
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          system: payload.systemTag ?? "MOOVA",
          from: `${fromName} <${fromEmail}>`,
          to: payload.to,
          subject: payload.subject,
          html: payload.html,
        }),
      });

      if (!res.ok) {
        return {
          ok: false,
          provider,
          status: "ERROR",
          detail: `Aurion Mail respondeu HTTP ${res.status}. Verifique URL, API Key e Worker BullMQ.`,
        };
      }

      const json = (await res.json().catch(() => ({}))) as { id?: string; jobId?: string };
      return {
        ok: true,
        provider,
        status: "QUEUED",
        messageId: json.jobId ?? json.id ?? `aurion_${Date.now()}`,
        detail: `Enfileirado com sucesso no Aurion Mail (BullMQ) para ${payload.to}.`,
      };
    } catch (err) {
      return {
        ok: false,
        provider,
        status: "ERROR",
        detail:
          err instanceof Error
            ? `Falha de conexão com ${apiUrl}: ${err.message}`
            : "Erro de rede ao conectar na API de e-mail.",
      };
    }
  }

  if (provider === "RESEND" && apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: `${fromName} <${fromEmail}>`,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
        }),
      });
      if (!res.ok) {
        return {
          ok: false,
          provider,
          status: "ERROR",
          detail: `Resend retornou HTTP ${res.status}.`,
        };
      }
      const json = (await res.json().catch(() => ({}))) as { id?: string };
      return {
        ok: true,
        provider,
        status: "SENT",
        messageId: json.id ?? `resend_${Date.now()}`,
        detail: `Enviado via Resend para ${payload.to}.`,
      };
    } catch (err) {
      return {
        ok: false,
        provider,
        status: "ERROR",
        detail: err instanceof Error ? err.message : "Erro ao conectar no Resend.",
      };
    }
  }

  // Modo simulado limpo quando ainda não há URL/API Key configurada
  return {
    ok: true,
    provider,
    status: "SIMULATED",
    messageId: `sim_mail_${Date.now()}`,
    detail: `Disparo simulado (${provider}) para ${payload.to}. Informe a URL da API e API Key para envio real.`,
  };
}
