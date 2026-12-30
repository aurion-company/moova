import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("eventId")?.trim() || undefined;
  try {
    const entries = await prisma.waitlistEntry.findMany({
      where: eventId ? { eventId } : undefined,
      include: { tier: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ ok: true, persisted: true, entries });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      entries: [],
      warning: err instanceof Error ? err.message : "Database offline",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventId = String(body.eventId ?? "").trim();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = body.phone ? String(body.phone).trim() : null;
    const tierId = body.tierId ? String(body.tierId).trim() : null;
    const quantity = Math.max(1, Math.min(20, Number(body.quantity ?? 1) || 1));

    if (!eventId || !name || !email) {
      return NextResponse.json(
        { ok: false, error: "Informe eventId, nome e e-mail." },
        { status: 400 }
      );
    }

    try {
      const entry = await prisma.waitlistEntry.create({
        data: { eventId, tierId, name, email, phone, quantity },
      });
      return NextResponse.json({ ok: true, persisted: true, entry }, { status: 201 });
    } catch {
      return NextResponse.json({
        ok: true,
        persisted: false,
        entry: {
          id: `sim_wait_${Date.now()}`,
          eventId,
          tierId,
          name,
          email,
          phone,
          quantity,
          notifiedAt: null,
          createdAt: new Date().toISOString(),
        },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao entrar na lista de espera." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id ?? "").trim();
    if (!id) {
      return NextResponse.json({ ok: false, error: "ID obrigatório." }, { status: 400 });
    }

    try {
      const entry = await prisma.waitlistEntry.update({
        where: { id },
        data: { notifiedAt: new Date() },
      });
      return NextResponse.json({ ok: true, persisted: true, entry });
    } catch {
      return NextResponse.json({
        ok: true,
        persisted: false,
        entry: { id, notifiedAt: new Date().toISOString() },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao atualizar lista de espera." },
      { status: 400 }
    );
  }
}
