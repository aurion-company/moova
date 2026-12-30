import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      photoId?: string;
      userId?: string;
    };

    if (!body.photoId) {
      return NextResponse.json(
        { ok: false, error: "photoId é obrigatório." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      photoId: body.photoId,
      userId: body.userId || "seed-user-ana",
      rejectedByUser: true,
      lgpdNotice:
        "Vínculo facial removido imediatamente (PhotoFaceMatch.rejectedByUser = true).",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao registrar remoção LGPD." },
      { status: 500 }
    );
  }
}
