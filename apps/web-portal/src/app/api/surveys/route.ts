import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";

function computeNpsStats(scores: number[]) {
  const total = scores.length;
  if (total === 0) {
    return { total: 0, promoters: 0, passives: 0, detractors: 0, nps: 0, average: 0 };
  }
  const promoters = scores.filter((s) => s >= 9).length;
  const passives = scores.filter((s) => s >= 7 && s <= 8).length;
  const detractors = scores.filter((s) => s <= 6).length;
  const nps = Math.round(((promoters - detractors) / total) * 100);
  const average = Number((scores.reduce((a, b) => a + b, 0) / total).toFixed(1));
  return { total, promoters, passives, detractors, nps, average };
}

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("eventId")?.trim() || undefined;
  try {
    const responses = await prisma.eventSurveyResponse.findMany({
      where: eventId ? { eventId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 150,
    });
    const stats = computeNpsStats(responses.map((r) => r.npsScore));
    return NextResponse.json({ ok: true, persisted: true, responses, stats });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      persisted: false,
      responses: [],
      stats: computeNpsStats([]),
      warning: err instanceof Error ? err.message : "Database offline",
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventId = String(body.eventId ?? "").trim();
    const npsScore = Number(body.npsScore);

    if (!eventId || !Number.isFinite(npsScore) || npsScore < 0 || npsScore > 10) {
      return NextResponse.json(
        { ok: false, error: "Informe eventId e nota NPS entre 0 e 10." },
        { status: 400 }
      );
    }

    const rounded = Math.round(npsScore);
    const respondentName = body.respondentName ? String(body.respondentName).trim() : null;
    const comment = body.comment ? String(body.comment).trim() : null;

    try {
      const response = await prisma.eventSurveyResponse.create({
        data: {
          eventId,
          userId: body.userId ? String(body.userId) : null,
          ticketId: body.ticketId ? String(body.ticketId) : null,
          respondentName,
          npsScore: rounded,
          comment,
        },
      });
      return NextResponse.json({ ok: true, persisted: true, response }, { status: 201 });
    } catch {
      return NextResponse.json({
        ok: true,
        persisted: false,
        response: {
          id: `sim_nps_${Date.now()}`,
          eventId,
          respondentName,
          npsScore: rounded,
          comment,
          createdAt: new Date().toISOString(),
        },
      });
    }
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao salvar pesquisa." },
      { status: 400 }
    );
  }
}
