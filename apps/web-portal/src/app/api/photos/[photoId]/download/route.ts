import { NextResponse } from "next/server";
import { createDownloadPresignedUrl } from "@/lib/r2";

export async function GET(
  req: Request,
  context: { params: Promise<{ photoId: string }> }
) {
  try {
    const { photoId } = await context.params;
    const url = new URL(req.url);
    const orderStatus = (url.searchParams.get("orderStatus") || "PAID").toUpperCase();
    const eventId = url.searchParams.get("eventId") || "eclipse-techno-setor-de-clubes";
    const key =
      url.searchParams.get("key") ||
      `events/${eventId}/orig/${photoId}.jpg`;
    const redirectMode = url.searchParams.get("redirect") === "1";

    // Valida se o PhotoOrder está pago (status = PAID)
    if (orderStatus !== "PAID") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Acesso negado: é necessário um PhotoOrder com status PAID para baixar a foto original.",
        },
        { status: 403 }
      );
    }

    const signed = createDownloadPresignedUrl({ key });

    if (redirectMode && signed.mode === "CLOUDFLARE_R2_SIGNED") {
      return NextResponse.redirect(signed.url, 302);
    }

    return NextResponse.json({
      ok: true,
      photoId,
      downloadUrl: signed.url,
      expiresInSeconds: signed.expiresInSeconds,
      expiresAtIso: signed.expiresAtIso,
      mode: signed.mode,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao gerar link de download temporário." },
      { status: 500 }
    );
  }
}
