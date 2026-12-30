import { NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      matchId: string;
      userId: string;
      shareWhatsapp: "HIDDEN" | "REQUESTED" | "SHARED" | "REVOKED";
      shareInstagram: "HIDDEN" | "REQUESTED" | "SHARED" | "REVOKED";
      requireMutual?: boolean;
    };

    if (!body.matchId || !body.userId) {
      return NextResponse.json(
        { ok: false, error: "matchId e userId são obrigatórios." },
        { status: 400 }
      );
    }

    let persisted = false;
    if (canQueryDb()) {
      try {
        await withDbTimeout(
          prisma.roleMatchConsent.upsert({
            where: {
              matchId_userId: {
                matchId: body.matchId,
                userId: body.userId,
              },
            },
            update: {
              shareWhatsapp: body.shareWhatsapp,
              shareInstagram: body.shareInstagram,
              requireMutual: body.requireMutual ?? true,
            },
            create: {
              matchId: body.matchId,
              userId: body.userId,
              shareWhatsapp: body.shareWhatsapp,
              shareInstagram: body.shareInstagram,
              requireMutual: body.requireMutual ?? true,
            },
          })
        );
        persisted = true;
      } catch {
        // Fallback gracioso offline
      }
    }

    return NextResponse.json({
      ok: true,
      persisted,
      matchId: body.matchId,
      shareWhatsapp: body.shareWhatsapp,
      shareInstagram: body.shareInstagram,
      requireMutual: body.requireMutual ?? true,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao atualizar autorização de contato." },
      { status: 400 }
    );
  }
}
