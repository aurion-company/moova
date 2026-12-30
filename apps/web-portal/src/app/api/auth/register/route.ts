import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function normalizeNickname(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name: string;
      nickname: string;
      email: string;
      cpf?: string;
      phone?: string;
      birthDate?: string;
      password: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const nickname = normalizeNickname(body.nickname ?? "");
    const cpf = body.cpf?.replace(/\D/g, "") || null;
    const phone = body.phone?.trim() || null;

    if (name.length < 3 || !email.includes("@") || (body.password ?? "").length < 6) {
      return NextResponse.json(
        { ok: false, error: "Preencha nome, e-mail válido e senha com 6+ caracteres." },
        { status: 400 }
      );
    }

    if (nickname.length < 3 || nickname.length > 20) {
      return NextResponse.json(
        { ok: false, error: "Escolha um @nickname entre 3 e 20 caracteres." },
        { status: 400 }
      );
    }

    if (!canQueryDb()) {
      return NextResponse.json(
        {
          ok: false,
          dbOffline: true,
          error:
            "Banco PostgreSQL offline. Inicie o Docker Desktop e rode 'docker compose up -d' para persistir cadastros reais.",
        },
        { status: 503 }
      );
    }

    const passwordHash = hashPassword(body.password);

    const created = await withDbTimeout(
      prisma.user.create({
        data: {
          name,
          nickname,
          email,
          cpf,
          phone,
          passwordHash,
          birthDate: body.birthDate ? new Date(`${body.birthDate}T12:00:00Z`) : null,
          passTier: "FREE",
        },
        select: {
          id: true,
          name: true,
          nickname: true,
          email: true,
          passTier: true,
          createdAt: true,
        },
      })
    );

    return NextResponse.json({ ok: true, persisted: true, user: created });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Erro ao cadastrar usuário.";
    if (msg.includes("Unique constraint")) {
      return NextResponse.json(
        {
          ok: false,
          error: "E-mail, CPF, telefone ou @nickname já cadastrado no banco.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
