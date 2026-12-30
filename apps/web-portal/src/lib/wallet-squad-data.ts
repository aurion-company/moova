import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "./db-guard";
import { getHomeData, type ActiveUserDTO, type HomeEventDTO, type HomeVenueDTO } from "./home-data";

export interface WalletTicketDTO {
  id: string;
  eventTitle: string;
  eventSlug: string;
  venueName: string;
  startAt: string;
  tierName: string;
  priceCents: number;
  holderName: string;
  holderCpf: string;
  totpSecret: string;
  status: string;
  isRefundable: boolean;
}

export interface WalletReservationDTO {
  id: string;
  venueName: string;
  venueSlug: string;
  neighborhood: string | null;
  partySize: number;
  reservedFor: string;
  status: string;
}

export interface WalletLedgerItemDTO {
  id: string;
  type: "CREDIT" | "DEBIT";
  source: string;
  amountMoovs: number;
  expiresAt: string | null;
  createdAt: string;
}

export interface WalletPageData {
  activeUser: ActiveUserDTO;
  tickets: WalletTicketDTO[];
  reservations: WalletReservationDTO[];
  ledger: WalletLedgerItemDTO[];
  squadFriends: { name: string; email: string }[];
}

export interface SquadFullDTO {
  id: string;
  name: string;
  inviteCode: string;
  affinityTags: string[];
  members: { id: string; name: string; initials: string; role: string }[];
  polls: {
    id: string;
    question: string;
    targetTitle: string;
    votes: { choice: string; count: number }[];
    userVote: string | null;
  }[];
  splitOrders: {
    id: string;
    title: string;
    totalGrossCents: number;
    shareCount: number;
    paidCount: number;
    expiresAt: string;
  }[];
}

export interface SquadsPageData {
  activeUser: ActiveUserDTO;
  squads: SquadFullDTO[];
  events: HomeEventDTO[];
  venues: HomeVenueDTO[];
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export async function getWalletPageData(): Promise<WalletPageData> {
  const home = await getHomeData();

  try {
    if (!home.dbConnected || !canQueryDb()) {
      throw new Error("DB_OFFLINE");
    }

    const [ticketRows, resRows, ledgerRows] = await withDbTimeout(
      Promise.all([
      prisma.ticket.findMany({
        where: { ownerUserId: home.activeUser.id },
        include: {
          order: { select: { isRefundable: true } },
          tier: { include: { event: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.venueReservation.findMany({
        where: { userId: home.activeUser.id },
        include: { venue: true },
        orderBy: { reservedFor: "desc" },
      }),
      prisma.walletLedger.findMany({
        where: { userId: home.activeUser.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ])
    );

    return {
      activeUser: home.activeUser,
      tickets: ticketRows.map((t) => ({
        id: t.id,
        eventTitle: t.tier.event.title,
        eventSlug: t.tier.event.slug,
        venueName: t.tier.event.venueName,
        startAt: t.tier.event.startAt.toISOString(),
        tierName: t.tier.name,
        priceCents: t.tier.priceCents,
        holderName: t.holderName,
        holderCpf: t.holderCpf,
        totpSecret: t.totpSecret,
        status: t.status,
        isRefundable: t.order?.isRefundable ?? false,
      })),
      reservations: resRows.map((r) => ({
        id: r.id,
        venueName: r.venue.name,
        venueSlug: r.venue.slug,
        neighborhood: r.venue.neighborhood,
        partySize: r.partySize,
        reservedFor: r.reservedFor.toISOString(),
        status: r.status,
      })),
      ledger: ledgerRows.map((l) => ({
        id: l.id,
        type: l.type,
        source: l.source,
        amountMoovs: l.amountMoovs,
        expiresAt: l.expiresAt ? l.expiresAt.toISOString() : null,
        createdAt: l.createdAt.toISOString(),
      })),
      squadFriends: [
        { name: "Bruno Costa", email: "bruno.costa@moova.app" },
        { name: "Carla Ribeiro", email: "carla.ribeiro@moova.app" },
        { name: "Diego Nunes", email: "diego.nunes@moova.app" },
      ],
    };
  } catch {
    const now = Date.parse("2026-12-22T22:00:00-03:00");
    return {
      activeUser: home.activeUser,
      tickets: [
        {
          id: "seed-ticket-ana-techno-001",
          eventTitle: "ECLIPSE // Open Air Techno",
          eventSlug: "eclipse-techno-setor-de-clubes",
          venueName: "Orla Club — Setor de Clubes Sul",
          startAt: new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString(),
          tierName: "Pista — 1º Lote",
          priceCents: 10000,
          holderName: home.activeUser.name,
          holderCpf: "111.222.333-01",
          totpSecret: "JBSWY3DPEHPK3PXP",
          status: "ACTIVE",
          isRefundable: true,
        },
        {
          id: "seed-ticket-ana-ccbb-002",
          eventTitle: "O Auto da Compadecida — Temporada CCBB",
          eventSlug: "o-auto-da-compadecida-ccbb-bsb",
          venueName: "CCBB Brasília — Teatro I",
          startAt: new Date(now + 4 * 24 * 60 * 60 * 1000).toISOString(),
          tierName: "Plateia — Meia-Entrada",
          priceCents: 4500,
          holderName: home.activeUser.name,
          holderCpf: "111.222.333-01",
          totpSecret: "KRSXG5CTMVRXEZLU",
          status: "ACTIVE",
          isRefundable: false,
        },
      ],
      reservations: [
        {
          id: "seed-res-ana-casacerrado",
          venueName: "Casa Cerrado Cozinha Contemporânea",
          venueSlug: "casa-cerrado-contemporaneo-asa-sul",
          neighborhood: "Asa Sul",
          partySize: 2,
          reservedFor: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
          status: "CONFIRMED",
        },
      ],
      ledger: [
        {
          id: "seed-moovs-1",
          type: "CREDIT",
          source: "CAMPAIGN",
          amountMoovs: 2000,
          expiresAt: new Date(now + 25 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "seed-moovs-2",
          type: "CREDIT",
          source: "TICKET_CASHBACK",
          amountMoovs: 500,
          expiresAt: new Date(now + 28 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      squadFriends: [
        { name: "Bruno Costa", email: "bruno.costa@moova.app" },
        { name: "Carla Ribeiro", email: "carla.ribeiro@moova.app" },
        { name: "Diego Nunes", email: "diego.nunes@moova.app" },
      ],
    };
  }
}

export async function getSquadsPageData(): Promise<SquadsPageData> {
  const home = await getHomeData();

  try {
    if (!home.dbConnected || !canQueryDb()) {
      throw new Error("DB_OFFLINE");
    }

    const squadRows = await withDbTimeout(
      prisma.squad.findMany({
        include: {
          members: { include: { user: true } },
          polls: {
            include: { event: true, venue: true, votes: true },
            orderBy: { createdAt: "desc" },
          },
          splitOrders: {
            include: { shares: true },
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      })
    );

    return {
      activeUser: home.activeUser,
      events: home.events,
      venues: home.venues,
      squads: squadRows.map((sq) => ({
        id: sq.id,
        name: sq.name,
        inviteCode: sq.inviteCode,
        affinityTags: Array.isArray(sq.affinityTagsJson)
          ? (sq.affinityTagsJson as string[])
          : [],
        members: sq.members.map((m) => ({
          id: m.userId,
          name: m.user.name,
          initials: initials(m.user.name),
          role: m.role,
        })),
        polls: sq.polls.map((p) => ({
          id: p.id,
          question: p.question,
          targetTitle: p.event?.title ?? p.venue?.name ?? "Rolê em Brasília",
          votes: [
            { choice: "SIM", count: p.votes.filter((v) => v.choice === "SIM").length },
            { choice: "TALVEZ", count: p.votes.filter((v) => v.choice === "TALVEZ").length },
            { choice: "PASSO", count: p.votes.filter((v) => v.choice === "PASSO").length },
          ],
          userVote: p.votes.find((v) => v.userId === home.activeUser.id)?.choice ?? null,
        })),
        splitOrders: sq.splitOrders.map((so) => ({
          id: so.id,
          title: `Rateio do Grupo (${so.shares.length} cotas)`,
          totalGrossCents: so.totalGrossCents,
          shareCount: so.shares.length,
          paidCount: so.shares.filter((s) => s.status === "PAID").length,
          expiresAt: so.expiresAt.toISOString(),
        })),
      })),
    };
  } catch {
    return {
      activeUser: home.activeUser,
      events: home.events,
      venues: home.venues,
      squads: [
        {
          id: "seed-sq-1",
          name: "Bonde do Techno BSB",
          inviteCode: "TECHNO-BSB-2026",
          affinityTags: ["Eletrônica", "Rooftops", "Setor de Clubes"],
          members: [
            { id: "u1", name: "Ana Clara Silva", initials: "AC", role: "ADMIN" },
            { id: "u2", name: "Bruno Costa", initials: "BC", role: "MEMBER" },
            { id: "u3", name: "Diego Nunes", initials: "DN", role: "MEMBER" },
          ],
          polls: [
            {
              id: "seed-poll-techno-001",
              question: "Bora rachar o Backstage VIP na ECLIPSE sexta?",
              targetTitle: "ECLIPSE // Open Air Techno",
              votes: [
                { choice: "SIM", count: 2 },
                { choice: "TALVEZ", count: 1 },
                { choice: "PASSO", count: 0 },
              ],
              userVote: null,
            },
          ],
          splitOrders: [
            {
              id: "split-1",
              title: "Combo 4 Ingressos — ECLIPSE Open Air",
              totalGrossCents: 40000,
              shareCount: 4,
              paidCount: 2,
              expiresAt: new Date(Date.parse("2026-12-22T22:00:00-03:00") + 2 * 60 * 60 * 1000).toISOString(),
            },
          ],
        },
        {
          id: "seed-sq-2",
          name: "Roteiro Gastronômico Asa Sul",
          inviteCode: "GASTRO-ASASUL-2026",
          affinityTags: ["Gastronomia", "Japonesa", "Brunch"],
          members: [
            { id: "u4", name: "Carla Ribeiro", initials: "CR", role: "ADMIN" },
            { id: "u1", name: "Ana Clara Silva", initials: "AC", role: "MEMBER" },
          ],
          polls: [
            {
              id: "seed-poll-gastro-001",
              question: "Jantar de quinta no Kuro Izakaya ou Casa Cerrado?",
              targetTitle: "Kuro Izakaya & Ramen",
              votes: [
                { choice: "SIM", count: 2 },
                { choice: "TALVEZ", count: 0 },
                { choice: "PASSO", count: 0 },
              ],
              userVote: null,
            },
          ],
          splitOrders: [],
        },
      ],
    };
  }
}
