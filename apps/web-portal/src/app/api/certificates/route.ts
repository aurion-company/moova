import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";

function generateValidationCode(): string {
  return `MOOVA-CERT-${crypto.randomBytes(2).toString("hex").toUpperCase()}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;
}

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("eventId")?.trim() || undefined;
  const code = req.nextUrl.searchParams.get("code")?.trim().toUpperCase() || undefined;

  try {
    if (code) {
      const certificate = await prisma.eventCertificate.findUnique({
        where: { validationCode: code },
        include: { event: { select: { id: true, title: true, startAt: true, venueName: true } } },
      });
      return NextResponse.json({ ok: true, persisted: true, certificate });
    }

    const certificates = await prisma.eventCertificate.findMany({
      where: eventId ? { eventId } : undefined,
      include: { event: { select: { id: true, title: true, startAt: true, venueName: true } } },
      orderBy: { issuedAt: "desc" },
      take: 150,
    });
    return NextResponse.json({ ok: true, persisted: true, certificates });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      certificate: null,
      certificates: [],
      warning: err instanceof Error ? err.message : "Database offline",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventId = String(body.eventId ?? "").trim();
    const holderName = String(body.holderName ?? "").trim();
    const holderCpf = body.holderCpf ? String(body.holderCpf).trim() : null;
    const workloadHours = Math.max(1, Math.min(200, Number(body.workloadHours ?? 4) || 4));

    if (!eventId || !holderName) {
      return NextResponse.json(
        { ok: false, error: "Informe eventId e nome do participante." },
        { status: 400 }
      );
    }

    const validationCode = generateValidationCode();

    try {
      const certificate = await prisma.eventCertificate.create({
        data: {
          eventId,
          ticketId: body.ticketId ? String(body.ticketId) : null,
          userId: body.userId ? String(body.userId) : null,
          holderName,
          holderCpf,
          workloadHours,
          validationCode,
        },
      });
      return NextResponse.json({ ok: true, persisted: true, certificate }, { status: 201 });
    } catch {
      return NextResponse.json({
        ok: true,
        persisted: false,
        certificate: {
          id: `sim_cert_${Date.now()}`,
          eventId,
          holderName,
          holderCpf,
          workloadHours,
          validationCode,
          issuedAt: new Date().toISOString(),
        },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao emitir certificado." },
      { status: 400 }
    );
  }
}
