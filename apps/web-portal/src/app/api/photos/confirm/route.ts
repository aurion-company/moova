import { NextResponse } from "next/server";
import { processEventPhoto } from "@/lib/photo-processor";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      photoId?: string;
      eventId?: string;
      originalR2Key?: string;
      fallbackPreviewUrl?: string;
    };

    if (!body.photoId) {
      return NextResponse.json(
        { ok: false, error: "photoId é obrigatório para confirmar o upload." },
        { status: 400 }
      );
    }

    // Enfileira no Redis/BullMQ em produção e executa processEventPhoto
    const result = await processEventPhoto(body.photoId, {
      eventId: body.eventId,
      originalR2Key: body.originalR2Key,
      fallbackPreviewUrl: body.fallbackPreviewUrl,
    });

    return NextResponse.json({
      ok: true,
      queued: true,
      queue: "moova:photos:process",
      result,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao confirmar e processar foto na fila." },
      { status: 500 }
    );
  }
}
