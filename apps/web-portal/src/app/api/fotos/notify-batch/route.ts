import { NextResponse } from "next/server";
import {
  groupUnnotifiedMatchesByUser,
  type UnnotifiedMatchRow,
} from "@/lib/r2-photo-pipeline";
import { sendMoovaEmail } from "@/lib/email-service";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      matches?: UnnotifiedMatchRow[];
      baseUrl?: string;
    };

    const rows: UnnotifiedMatchRow[] =
      Array.isArray(body.matches) && body.matches.length > 0
        ? body.matches
        : [
            {
              matchId: "m-1",
              photoId: "p-1",
              userId: "seed-user-ana",
              userName: "Ana Clara Silva",
              userEmail: "ana.clara@moova.app",
              eventTitle: "ECLIPSE // Open Air Techno",
              eventSlug: "eclipse-techno-setor-de-clubes",
              notifiedAt: null,
              rejectedByUser: false,
            },
          ];

    const grouped = groupUnnotifiedMatchesByUser(
      rows,
      body.baseUrl || "https://moovatickets.com.br"
    );

    const dispatched = [];
    for (const item of grouped) {
      const plural = item.photoCount === 1 ? "foto sua" : "fotos suas";
      const subject = `Encontramos ${item.photoCount} ${plural} no ${item.eventTitle} — toque para ver`;
      const html = `
        <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0a0a0c;color:#fafafa;border-radius:16px;">
          <p style="color:#C784EB;font-weight:800;font-size:12px;letter-spacing:2px;">MOOVA FOTOS • IA FACIAL</p>
          <h1 style="font-size:22px;margin:8px 0;">Olá, ${item.userName}!</h1>
          <p style="color:#d4d4d8;font-size:14px;line-height:1.6;">
            Encontramos <strong>${item.photoCount} ${plural}</strong> no evento <strong>${item.eventTitle}</strong>.
            Você pode desbloquear os arquivos originais em alta resolução usando Pix, Cartão ou seu cashback <strong>Moovs</strong>.
          </p>
          <p style="margin:24px 0;">
            <a href="${item.galleryUrl}" style="display:inline-block;padding:12px 24px;background:#963EBF;color:#ffffff;text-decoration:none;font-weight:800;border-radius:999px;">
              Ver minhas ${item.photoCount} fotos →
            </a>
          </p>
          <p style="color:#71717a;font-size:11px;">
            Privacidade LGPD: se alguma foto não for você, clique em "Não sou eu / Remover" com 1 clique direto na galeria.
          </p>
        </div>
      `;

      const mailRes = await sendMoovaEmail({
        to: item.userEmail,
        subject,
        html,
      });

      dispatched.push({
        userId: item.userId,
        to: item.userEmail,
        photoCount: item.photoCount,
        galleryUrl: item.galleryUrl,
        notifiedAt: new Date().toISOString(),
        emailStatus: mailRes.status,
      });
    }

    return NextResponse.json({
      ok: true,
      groupedEmailsSent: dispatched.length,
      dispatched,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao disparar notificações agrupadas por e-mail." },
      { status: 500 }
    );
  }
}
