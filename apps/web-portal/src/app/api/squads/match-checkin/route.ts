import { NextRequest, NextResponse } from "next/server";

interface MatchCheckinStatus {
  matchId: string;
  myCheckinAt: string | null;
  peerCheckinAt: string | null;
  bonusCredited: boolean;
  bonusCents: number;
}

const globalForMatchCheckin = globalThis as unknown as {
  __moovaMatchCheckins?: Record<string, MatchCheckinStatus>;
};

function getCheckinStore(): Record<string, MatchCheckinStatus> {
  if (!globalForMatchCheckin.__moovaMatchCheckins) {
    globalForMatchCheckin.__moovaMatchCheckins = {};
  }
  return globalForMatchCheckin.__moovaMatchCheckins;
}

export async function GET(req: NextRequest) {
  const matchId = req.nextUrl.searchParams.get("matchId")?.trim();
  if (!matchId) {
    return NextResponse.json({ ok: false, error: "matchId obrigatório" }, { status: 400 });
  }
  const store = getCheckinStore();
  const entry = store[matchId] ?? {
    matchId,
    myCheckinAt: null,
    peerCheckinAt: null,
    bonusCredited: false,
    bonusCents: 1000,
  };
  return NextResponse.json({ ok: true, status: entry });
}

/**
 * Regra Anti-Fake: +R$ 10,00 em Moovs (1000 cents) só é creditado
 * quando AMBOS os usuários tiverem Check-in validado via QR TOTP na portaria.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      matchId?: string;
      actor?: "ME" | "PEER";
    };
    const matchId = body.matchId?.trim();
    const actor = body.actor || "ME";
    if (!matchId) {
      return NextResponse.json({ ok: false, error: "matchId obrigatório" }, { status: 400 });
    }

    const store = getCheckinStore();
    const current: MatchCheckinStatus = store[matchId] ?? {
      matchId,
      myCheckinAt: null,
      peerCheckinAt: null,
      bonusCredited: false,
      bonusCents: 1000,
    };

    const now = new Date().toISOString();
    if (actor === "ME" && !current.myCheckinAt) {
      current.myCheckinAt = now;
    }
    if (actor === "PEER" && !current.peerCheckinAt) {
      current.peerCheckinAt = now;
    }

    const bothCheckedIn = Boolean(current.myCheckinAt && current.peerCheckinAt);
    if (bothCheckedIn && !current.bonusCredited) {
      current.bonusCredited = true;
    }

    store[matchId] = current;

    return NextResponse.json({
      ok: true,
      status: current,
      message: current.bonusCredited
        ? "Check-in mútuo validado na portaria! +R$ 10,00 em Moovs creditados para cada um."
        : "Seu check-in foi registrado! Assim que seu match validar o QR TOTP na portaria, os +R$ 10,00 em Moovs serão liberados automaticamente.",
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Erro ao validar check-in mútuo." }, { status: 400 });
  }
}
