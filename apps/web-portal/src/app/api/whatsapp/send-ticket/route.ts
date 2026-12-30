import { NextResponse } from "next/server";

interface SendWhatsappTicketRequest {
  phone: string;
  holderName: string;
  eventTitle: string;
  tierName: string;
  orderId: string;
  walletUrl?: string;
}

function normalizeBrPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("55")) return digits;
  return `55${digits}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as SendWhatsappTicketRequest;
    const cleanPhone = normalizeBrPhone(body.phone ?? "");

    if (cleanPhone.length < 12) {
      return NextResponse.json(
        {
          ok: false,
          error: "Informe um número de WhatsApp válido com DDD (ex.: (61) 99999-0000).",
        },
        { status: 400 }
      );
    }

    const walletLink =
      body.walletUrl ??
      `${process.env.NEXT_PUBLIC_APP_URL ?? "https://moovatickets.com.br"}/wallet`;

    const messageText = [
      `🎟️ *MOOVA TICKETS — Seu ingresso está garantido!*`,
      ``,
      `*Evento:* ${body.eventTitle}`,
      `*Setor / Lote:* ${body.tierName}`,
      `*Titular:* ${body.holderName}`,
      `*Pedido:* ${body.orderId}`,
      ``,
      `Acesse seu QR Code dinâmico (ou adicione na Apple/Google Wallet NFC):`,
      walletLink,
    ].join("\n");

    // 1. Evolution API (se configurada)
    if (
      process.env.EVOLUTION_API_URL &&
      process.env.EVOLUTION_API_KEY &&
      process.env.EVOLUTION_INSTANCE
    ) {
      const evoRes = await fetch(
        `${process.env.EVOLUTION_API_URL.replace(/\/$/, "")}/message/sendText/${process.env.EVOLUTION_INSTANCE}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: process.env.EVOLUTION_API_KEY,
          },
          body: JSON.stringify({
            number: cleanPhone,
            text: messageText,
          }),
        }
      );

      if (evoRes.ok) {
        return NextResponse.json({
          ok: true,
          provider: "EVOLUTION_API",
          dispatched: true,
          phone: cleanPhone,
          message: `Ingresso enviado via WhatsApp para +${cleanPhone}!`,
        });
      }
    }

    // 2. WhatsApp Cloud API Oficial (Meta) (se configurada)
    if (
      process.env.WHATSAPP_CLOUD_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID
    ) {
      const metaRes = await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanPhone,
            type: "text",
            text: { body: messageText },
          }),
        }
      );

      if (metaRes.ok) {
        return NextResponse.json({
          ok: true,
          provider: "META_CLOUD_API",
          dispatched: true,
          phone: cleanPhone,
          message: `Ingresso enviado via WhatsApp Oficial para +${cleanPhone}!`,
        });
      }
    }

    // 3. Fallback local com deep-link wa.me pronto para envio imediato
    const waDeepLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
    return NextResponse.json({
      ok: true,
      provider: "PREVIEW_WA_LINK",
      dispatched: false,
      phone: cleanPhone,
      waDeepLink,
      previewText: messageText,
      message: `Mensagem de ingresso pronta para +${cleanPhone} (configure EVOLUTION_API_URL ou WHATSAPP_CLOUD_TOKEN para disparo automático em background).`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro ao enviar ingresso via WhatsApp.",
      },
      { status: 500 }
    );
  }
}
