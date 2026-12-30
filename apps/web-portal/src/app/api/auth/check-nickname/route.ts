import { NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

const RESERVED = new Set([
  "admin",
  "moova",
  "moovatickets",
  "suporte",
  "oficial",
  "staff",
  "root",
  "parceiro",
  "portaria",
]);

function normalizeNickname(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("u") ?? "";
  const nick = normalizeNickname(raw);

  if (nick.length < 3 || nick.length > 20) {
    return NextResponse.json({
      ok: true,
      available: false,
      nickname: nick,
      reason: "Use entre 3 e 20 caracteres (letras minúsculas, números, ponto ou _).",
    });
  }

  if (RESERVED.has(nick)) {
    return NextResponse.json({
      ok: true,
      available: false,
      nickname: nick,
      reason: "Este @nickname é reservado pela plataforma.",
    });
  }

  if (canQueryDb()) {
    try {
      const existing = await withDbTimeout(
        prisma.user.findUnique({ where: { nickname: nick }, select: { id: true } })
      );
      if (existing) {
        return NextResponse.json({
          ok: true,
          available: false,
          nickname: nick,
          reason: "Já está em uso.",
          suggestions: [`${nick}1`, `${nick}.bsb`, `${nick}_oficial`],
        });
      }
      return NextResponse.json({
        ok: true,
        available: true,
        nickname: nick,
        dbChecked: true,
      });
    } catch {
      // DB offline: retorna validação de formato
    }
  }

  return NextResponse.json({
    ok: true,
    available: true,
    nickname: nick,
    dbChecked: false,
  });
}
