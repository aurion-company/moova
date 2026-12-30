import { NextResponse } from "next/server";
import {
  buildAntiAiWatermarkSvg,
  matchFaceAgainstEventAttendees,
  type AttendeeBiometricVector,
} from "@/lib/r2-photo-pipeline";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      photoId?: string;
      eventId?: string;
      originalR2Key?: string;
      faceEmbedding?: number[];
      attendees?: AttendeeBiometricVector[];
      threshold?: number;
    };

    const photoId = body.photoId || `photo-${Date.now()}`;
    const originalR2Key =
      body.originalR2Key || `events/${body.eventId || "demo"}/orig/${photoId}.jpg`;
    const publicPrefix =
      process.env.R2_PUBLIC_BASE_URL?.trim() ||
      "https://fotos-preview.moovatickets.com.br";
    const watermarkR2Url = `${publicPrefix}/${originalR2Key.replace(
      "/orig/",
      "/preview-1080w-wm/"
    )}`;

    // Gera SVG da grade diagonal anti-IA (pronto para composição via sharp no worker BullMQ)
    const watermarkSvgBytes = Buffer.byteLength(
      buildAntiAiWatermarkSvg(1080, 720),
      "utf8"
    );

    // Match facial 1-para-N apenas entre participantes do evento (>= 0.72)
    const threshold = body.threshold ?? 0.72;
    const matches =
      Array.isArray(body.faceEmbedding) && Array.isArray(body.attendees)
        ? matchFaceAgainstEventAttendees(
            body.faceEmbedding,
            body.attendees,
            threshold
          )
        : [
            {
              userId: "seed-user-ana",
              userName: "Ana Clara Silva",
              userEmail: "ana.clara@moova.app",
              confidence: 0.89,
            },
          ];

    return NextResponse.json({
      ok: true,
      queueEngine: "BullMQ + Redis",
      photoId,
      status: "READY",
      watermarkSpec: {
        maxWidthPx: 1080,
        format: "webp",
        quality: 75,
        antiAiSvgBytes: watermarkSvgBytes,
        watermarkR2Url,
      },
      matchSummary: {
        threshold,
        matchesFound: matches.length,
        matches,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro no processamento da fila de fotos." },
      { status: 500 }
    );
  }
}
