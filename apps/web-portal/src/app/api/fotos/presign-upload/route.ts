import { NextResponse } from "next/server";
import { generateR2UploadPresignedUrl } from "@/lib/r2-photo-pipeline";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      eventId?: string;
      filename?: string;
      priceCents?: number;
      photographerId?: string;
    };

    const eventId = (body.eventId || "eclipse-techno-setor-de-clubes").trim();
    const filename = (body.filename || "foto-evento.jpg").trim();
    const priceCents = Number(body.priceCents ?? 1200);

    const presigned = generateR2UploadPresignedUrl(eventId, filename);

    return NextResponse.json({
      ok: true,
      presignedUpload: presigned,
      photoDraft: {
        eventId,
        photographerId: body.photographerId ?? null,
        originalR2Key: presigned.key,
        priceCents,
        status: "PROCESSING",
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao gerar Presigned URL de upload para o R2." },
      { status: 500 }
    );
  }
}
