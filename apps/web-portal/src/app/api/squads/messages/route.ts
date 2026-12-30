import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

export interface StoredMatchMessage {
  id: string;
  matchId: string;
  senderId: string;
  senderName: string;
  isMe: boolean;
  text: string;
  kind?: "TEXT" | "BAR_TRANSFER" | "MEETING_POINT" | "BUCKET_SPLIT";
  createdAt: string;
}

const globalForMatchChat = globalThis as unknown as {
  __moovaMatchMessages?: Record<string, StoredMatchMessage[]>;
};

function getMemoryStore(): Record<string, StoredMatchMessage[]> {
  if (!globalForMatchChat.__moovaMatchMessages) {
    globalForMatchChat.__moovaMatchMessages = {};
  }
  return globalForMatchChat.__moovaMatchMessages;
}

export async function GET(req: NextRequest) {
  const matchId = req.nextUrl.searchParams.get("matchId")?.trim();
  if (!matchId) {
    return NextResponse.json(
      { ok: false, error: "matchId obrigatório." },
      { status: 400 }
    );
  }

  if (canQueryDb()) {
    try {
      const dbRows = await withDbTimeout(
        prisma.roleMessage.findMany({
          where: { matchId },
          orderBy: { createdAt: "asc" },
          take: 100,
        })
      );
      if (dbRows.length > 0) {
        return NextResponse.json({
          ok: true,
          source: "database",
          messages: dbRows.map((m) => ({
            id: m.id,
            matchId: m.matchId,
            senderId: m.senderId,
            senderName: m.senderId === "me" ? "Você" : m.senderId,
            isMe: m.senderId === "me",
            text: m.body,
            kind: "TEXT" as const,
            createdAt: m.createdAt.toISOString(),
          })),
        });
      }
    } catch {
      // Fallback em memória
    }
  }

  const store = getMemoryStore();
  return NextResponse.json({
    ok: true,
    source: "memory",
    messages: store[matchId] ?? [],
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      matchId?: string;
      senderId?: string;
      senderName?: string;
      text?: string;
      kind?: StoredMatchMessage["kind"];
    };

    const matchId = body.matchId?.trim() || "";
    const text = body.text?.trim() || "";
    if (!matchId || !text) {
      return NextResponse.json(
        { ok: false, error: "matchId e text são obrigatórios." },
        { status: 400 }
      );
    }

    const msg: StoredMatchMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      matchId,
      senderId: body.senderId || "me",
      senderName: body.senderName || "Você",
      isMe: (body.senderId || "me") === "me",
      text,
      kind: body.kind || "TEXT",
      createdAt: new Date().toISOString(),
    };

    const store = getMemoryStore();
    store[matchId] = [...(store[matchId] ?? []), msg];

    let persisted = false;
    if (canQueryDb()) {
      try {
        await withDbTimeout(
          prisma.roleMessage.create({
            data: {
              matchId,
              senderId: msg.senderId,
              body: msg.text,
            },
          })
        );
        persisted = true;
      } catch {
        // Match demo pode não ter FK no PostgreSQL; mantém em memória
      }
    }

    return NextResponse.json({
      ok: true,
      persisted,
      message: msg,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao enviar mensagem." },
      { status: 400 }
    );
  }
}
