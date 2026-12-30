import { NextResponse } from "next/server";
import { generateR2DownloadPresignedUrl } from "@/lib/r2-photo-pipeline";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderId?: string;
      orderStatus?: string;
      originalR2Key?: string;
      photoId?: string;
    };

    if ((body.orderStatus || "PAID").toUpperCase() !== "PAID") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Download bloqueado: o pedido precisa estar confirmado (PhotoOrder.status = PAID).",
        },
        { status: 403 }
      );
    }

    const key =
      body.originalR2Key ||
      `events/eclipse-techno-setor-de-clubes/orig/${body.photoId || "foto-hd"}.jpg`;

    // Presigned URL temporária de 15 minutos (900s) — nunca expõe link permanente do bucket privado
    const download = generateR2DownloadPresignedUrl(key, 900);

    return NextResponse.json({
      ok: true,
      orderId: body.orderId || `po-${Date.now()}`,
      downloadUrl: download.url,
      expiresInSeconds: download.expiresInSeconds,
      expiresAtIso: download.expiresAtIso,
      mode: download.mode,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao gerar link temporário de download no R2." },
      { status: 500 }
    );
  }
}
