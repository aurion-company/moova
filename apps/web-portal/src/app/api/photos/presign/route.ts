import crypto from "crypto";
import { NextResponse } from "next/server";
import { createUploadPresignedUrl } from "@/lib/r2";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      eventId?: string;
      filename?: string;
      contentType?: string;
      priceCents?: number;
      photographerId?: string;
    };

    const eventId = (body.eventId || "eclipse-techno-setor-de-clubes").trim();
    const filename = (body.filename || "foto-evento.jpg").trim();
    const contentType = body.contentType || "image/jpeg";
    const ext = (filename.split(".").pop() || "jpg")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 5);

    const photoId = `ep-${crypto.randomUUID().slice(0, 12)}`;
    const originalR2Key = `events/${eventId}/orig/${photoId}.${ext || "jpg"}`;
    const presigned = createUploadPresignedUrl({
      key: originalR2Key,
      contentType,
    });

    return NextResponse.json({
      ok: true,
      photo: {
        id: photoId,
        eventId,
        photographerId: body.photographerId ?? null,
        originalR2Key,
        watermarkR2Url: "",
        priceCents: Number(body.priceCents ?? 1200),
        status: "PROCESSING",
        uploadedAt: new Date().toISOString(),
      },
      upload: {
        url: presigned.url,
        method: presigned.method,
        contentType: presigned.contentType,
        expiresInSeconds: presigned.expiresInSeconds,
        expiresAtIso: presigned.expiresAtIso,
        mode: presigned.mode,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao gerar Presigned URL de upload no R2." },
      { status: 500 }
    );
  }
}
