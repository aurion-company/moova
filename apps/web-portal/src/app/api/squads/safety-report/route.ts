import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

export interface SafetyReportItem {
  id: string;
  reporterId: string;
  reportedUserId: string;
  matchId: string | null;
  reason: string;
  details: string | null;
  status: "OPEN" | "REVIEWED" | "BANNED";
  createdAt: string;
}

const globalForSafety = globalThis as unknown as {
  __moovaSafetyReports?: SafetyReportItem[];
};

function getMemoryReports(): SafetyReportItem[] {
  if (!globalForSafety.__moovaSafetyReports) {
    globalForSafety.__moovaSafetyReports = [
      {
        id: "rep-demo-1",
        reporterId: "@ana.clara",
        reportedUserId: "@perfil_suspeito99",
        matchId: "m-demo-spam",
        reason: "SPAM",
        details: "Tentou enviar link externo suspeito na primeira mensagem.",
        status: "OPEN",
        createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
      },
    ];
  }
  return globalForSafety.__moovaSafetyReports;
}

export async function GET() {
  const mem = getMemoryReports();

  if (canQueryDb()) {
    try {
      const dbRows = await withDbTimeout(
        prisma.roleSafetyReport.findMany({
          orderBy: { createdAt: "desc" },
          take: 50,
        })
      );
      if (dbRows.length > 0) {
        return NextResponse.json({
          ok: true,
          source: "database",
          reports: dbRows.map((r) => ({
            id: r.id,
            reporterId: r.reporterId,
            reportedUserId: r.reportedUserId,
            matchId: r.matchId,
            reason: r.reason,
            details: r.details,
            status: r.status as SafetyReportItem["status"],
            createdAt: r.createdAt.toISOString(),
          })),
        });
      }
    } catch {
      // Fallback para fila em memória
    }
  }

  return NextResponse.json({
    ok: true,
    source: "memory",
    reports: mem,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      reporterId: string;
      reportedUserId: string;
      matchId?: string;
      reason: string;
      details?: string;
    };

    if (!body.reporterId || !body.reportedUserId || !body.reason) {
      return NextResponse.json(
        { ok: false, error: "Dados incompletos para denúncia/bloqueio." },
        { status: 400 }
      );
    }

    const report: SafetyReportItem = {
      id: `rep-${Date.now()}`,
      reporterId: body.reporterId,
      reportedUserId: body.reportedUserId,
      matchId: body.matchId ?? null,
      reason: body.reason,
      details: body.details ?? null,
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };

    const mem = getMemoryReports();
    mem.unshift(report);

    let persisted = false;
    if (canQueryDb()) {
      try {
        await withDbTimeout(
          prisma.roleSafetyReport.create({
            data: {
              reporterId: body.reporterId,
              reportedUserId: body.reportedUserId,
              matchId: body.matchId ?? null,
              reason: body.reason,
              details: body.details ?? null,
              status: "OPEN",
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
      report,
      message: "Usuário bloqueado e denúncia enviada para a fila de moderação do /admin.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao registrar bloqueio/denúncia." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      id?: string;
      status?: "OPEN" | "REVIEWED" | "BANNED";
    };
    if (!body.id || !body.status) {
      return NextResponse.json(
        { ok: false, error: "Informe id e status." },
        { status: 400 }
      );
    }

    const mem = getMemoryReports();
    const target = mem.find((r) => r.id === body.id);
    if (target) target.status = body.status;

    if (canQueryDb()) {
      try {
        await withDbTimeout(
          prisma.roleSafetyReport.update({
            where: { id: body.id },
            data: { status: body.status },
          })
        );
      } catch {
        // Ignora se registro existir apenas na fila em memória
      }
    }

    return NextResponse.json({
      ok: true,
      id: body.id,
      status: body.status,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao atualizar status da denúncia." },
      { status: 400 }
    );
  }
}
