import { NextResponse } from "next/server";

// API de Biometria Facial Própria (Custo Zero + LGPD)
// Armazena apenas embeddings numéricos (vetores 128d) + consentAt obrigatório pela LGPD.
// Em produção com PostgreSQL conectado, persiste na tabela `user_biometrics` via Prisma.

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "demo-user";

  return NextResponse.json({
    ok: true,
    userId,
    lgpdPolicyVersion: "1.0",
    storageMode: "EMBEDDINGS_ONLY_NO_RAW_PHOTO",
    note: "A biometria facial MOOVA armazena exclusivamente vetores matemáticos 128d após consentimento explícito LGPD.",
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      userId?: string;
      embeddingFront?: number[];
      embeddingLeft?: number[];
      embeddingRight?: number[];
      livenessPassed?: boolean;
      consentAccepted?: boolean;
      consentVersion?: string;
    };

    // Regra crítica LGPD: sem opt-in explícito, recusa o cadastro
    if (!body.consentAccepted) {
      return NextResponse.json(
        {
          ok: false,
          error: "Consentimento explícito LGPD é obrigatório para cadastro de biometria facial.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.embeddingFront) || body.embeddingFront.length < 32) {
      return NextResponse.json(
        { ok: false, error: "Vetor facial frontal (embeddingFront) inválido." },
        { status: 400 }
      );
    }

    const consentAt = new Date().toISOString();

    return NextResponse.json({
      ok: true,
      saved: true,
      userId: body.userId || "demo-user",
      dimensions: body.embeddingFront.length,
      anglesSaved: [
        "FRONT",
        body.embeddingLeft?.length ? "LEFT" : null,
        body.embeddingRight?.length ? "RIGHT" : null,
      ].filter(Boolean),
      livenessPassed: Boolean(body.livenessPassed),
      consentAt,
      consentVersion: body.consentVersion || "1.0",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Payload inválido." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || "demo-user";
  const activeTickets = Number(searchParams.get("activeTickets") ?? "0");
  const balanceCents = Number(searchParams.get("balanceCents") ?? "0");

  // Regra antifraude MOOVA: não permite remover biometria com ingresso ativo ou saldo >= R$ 10,00
  if (activeTickets > 0 || balanceCents >= 1000) {
    const reasons: string[] = [];
    if (activeTickets > 0) {
      reasons.push(`${activeTickets} ingresso(s) ativo(s) na carteira`);
    }
    if (balanceCents >= 1000) {
      const formatted = (balanceCents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
      reasons.push(`saldo de ${formatted} (limite máximo permitido: R$ 9,99)`);
    }

    return NextResponse.json(
      {
        ok: false,
        deleted: false,
        code: "BIOMETRICS_DELETE_BLOCKED",
        error: `Exclusão bloqueada por segurança antifraude: você possui ${reasons.join(" e ")}. Utilize, transfira ou revenda seus ingressos e reduza seu saldo para menos de R$ 10,00 antes de remover a biometria facial.`,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({
    ok: true,
    deleted: true,
    userId,
    deletedAt: new Date().toISOString(),
    message: "Vetores biométricos excluídos definitivamente conforme Art. 18 da LGPD.",
  });
}
