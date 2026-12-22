import { NextResponse } from "next/server";
import { sendMoovaEmail } from "@/lib/email-service";

interface OnboardingBody {
  action: "SEND_CODE" | "COMPLETE_REGISTRATION";
  cnpj?: string;
  legalName?: string;
  tradeName?: string;
  pillar?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  website?: string;
  address?: string;
  city?: string;
  enableReservationsSubscription?: boolean;
  reservationDepositCents?: number;
  code?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as OnboardingBody;

    if (body.action === "SEND_CODE") {
      const email = body.email?.trim();
      if (!email || !email.includes("@")) {
        return NextResponse.json(
          { ok: false, error: "Informe um e-mail válido para confirmação." },
          { status: 400 }
        );
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const tradeName = body.tradeName?.trim() || "seu negócio";

      const mailRes = await sendMoovaEmail({
        to: email,
        subject: `Código de confirmação MOOVA: ${code}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #0A0A0C; color: #FFFFFF; border-radius: 16px;">
            <h2 style="margin: 0 0 8px; color: #A3E635;">Confirme seu e-mail na MOOVA</h2>
            <p style="color: #D4D4D8; font-size: 14px;">Olá! Recebemos a solicitação de cadastro para <strong>${tradeName}</strong> (CNPJ ${body.cnpj ?? "informado"}).</p>
            <div style="margin: 20px 0; padding: 16px; background: #18181B; border: 1px solid #3F3F46; border-radius: 12px; text-align: center;">
              <span style="font-size: 28px; font-weight: 900; letter-spacing: 6px; color: #FFFFFF;">${code}</span>
            </div>
            <p style="color: #A1A1AA; font-size: 12px;">Digite este código de 6 dígitos na página de cadastro para validar o seu e-mail.</p>
          </div>
        `,
      });

      return NextResponse.json({
        ok: true,
        devCode: code,
        provider: mailRes.provider,
        messageId: mailRes.messageId,
      });
    }

    if (body.action === "COMPLETE_REGISTRATION") {
      const email = body.email?.trim() || "";
      const tradeName = body.tradeName?.trim() || "Parceiro MOOVA";
      const slug = tradeName
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const reservationStatus = body.enableReservationsSubscription
        ? "Assinatura de Reservas Online HABILITADA (com sinal antecipado + controle anti no-show)"
        : "Cadastro Institucional no Guia da Cidade (sem módulo de reservas online ativo)";

      const mailRes = await sendMoovaEmail({
        to: email,
        subject: `Cadastro recebido — ${tradeName} na MOOVA`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #FAF9F6; color: #141416; border-radius: 16px; border: 1px solid #E4E4E7;">
            <h2 style="margin: 0 0 10px; color: #6D28D9;">Bem-vindo(a) à MOOVA, ${tradeName}!</h2>
            <p style="font-size: 14px; line-height: 1.5;">Seu cadastro por CNPJ foi confirmado com sucesso e enviado para os contatos registrados.</p>
            <ul style="font-size: 13px; line-height: 1.7; padding-left: 18px;">
              <li><strong>CNPJ:</strong> ${body.cnpj || "-"}</li>
              <li><strong>Razão Social:</strong> ${body.legalName || tradeName}</li>
              <li><strong>Categoria:</strong> ${body.pillar || "Gastronomia"}</li>
              <li><strong>Endereço:</strong> ${body.address || "-"} (${body.city || "Brasília - DF"})</li>
              <li><strong>WhatsApp cadastrado:</strong> ${body.whatsapp || body.phone || "-"}</li>
              <li><strong>Módulo de Reservas:</strong> ${reservationStatus}</li>
            </ul>
            <p style="font-size: 13px; margin-top: 16px;">
              Link prévio do guia: <strong>https://moovatickets.com.br/guia-cidade/${slug}</strong><br/>
              Acesso ao painel: <strong>https://moovatickets.com.br/parceiro/login</strong>
            </p>
          </div>
        `,
      });

      const cleanWa = (body.whatsapp || body.phone || "").replace(/\D/g, "");
      const waDigits = cleanWa.startsWith("55") ? cleanWa : `55${cleanWa}`;
      const waText = [
        `Olá *${tradeName}*!`,
        `Seu cadastro por CNPJ na *MOOVA* foi confirmado com sucesso.`,
        `Categoria: ${body.pillar || "Guia da Cidade"}`,
        body.enableReservationsSubscription
          ? `Assinatura de Reservas na Plataforma: *HABILITADA*`
          : `Perfil no Guia da Cidade: *Ativo*`,
        `Acesse seu painel em: https://moovatickets.com.br/parceiro/login`,
      ].join("\n");

      return NextResponse.json({
        ok: true,
        slug,
        emailDispatched: mailRes.ok,
        emailProvider: mailRes.provider,
        whatsappUrl:
          cleanWa.length >= 10
            ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
            : null,
      });
    }

    return NextResponse.json(
      { ok: false, error: "Ação inválida." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Falha ao processar cadastro." },
      { status: 500 }
    );
  }
}
