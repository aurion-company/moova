import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("eventId")?.trim() || undefined;
  try {
    const carts = await prisma.abandonedCart.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ ok: true, persisted: true, carts });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      carts: [],
      warning: err instanceof Error ? err.message : "Database offline",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventId = String(body.eventId ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const totalCents = Number(body.totalCents ?? 0);

    if (!eventId || !email || !Number.isFinite(totalCents) || totalCents <= 0) {
      return NextResponse.json(
        { ok: false, error: "Informe eventId, email e totalCents válidos." },
        { status: 400 }
      );
    }

    const recoveryToken = `rec_${crypto.randomBytes(8).toString("hex")}`;
    const currency = ["BRL", "USD", "EUR"].includes(String(body.currency))
      ? String(body.currency)
      : "BRL";

    try {
      const cart = await prisma.abandonedCart.create({
        data: {
          eventId,
          userId: body.userId ? String(body.userId) : null,
          customerName: body.customerName ? String(body.customerName).trim() : null,
          email,
          phone: body.phone ? String(body.phone).trim() : null,
          itemsJson: Array.isArray(body.itemsJson) ? body.itemsJson : [],
          totalCents: Math.round(totalCents),
          currency,
          status: "ABANDONED",
          recoveryToken,
        },
      });
      return NextResponse.json({ ok: true, persisted: true, cart }, { status: 201 });
    } catch {
      return NextResponse.json({
        ok: true,
        persisted: false,
        cart: {
          id: `sim_cart_${Date.now()}`,
          eventId,
          customerName: body.customerName ?? null,
          email,
          phone: body.phone ?? null,
          itemsJson: Array.isArray(body.itemsJson) ? body.itemsJson : [],
          totalCents: Math.round(totalCents),
          currency,
          status: "ABANDONED",
          recoveryToken,
          createdAt: new Date().toISOString(),
        },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao processar requisição." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id ?? "").trim();
    const action = String(body.action ?? "REMIND").toUpperCase();

    if (!id) {
      return NextResponse.json({ ok: false, error: "ID obrigatório." }, { status: 400 });
    }

    const data =
      action === "RECOVER"
        ? { status: "RECOVERED", recoveredAt: new Date() }
        : { status: "REMINDED", remindedAt: new Date() };

    try {
      const cart = await prisma.abandonedCart.update({
        where: { id },
        data,
      });
      return NextResponse.json({ ok: true, persisted: true, cart });
    } catch {
      return NextResponse.json({
        ok: true,
        persisted: false,
        cart: { id, ...data },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao atualizar carrinho." },
      { status: 400 }
    );
  }
}
