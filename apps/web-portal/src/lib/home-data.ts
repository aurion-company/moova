import { prisma } from "@moova/database";
import type { StoredTranslationsMap } from "@moova/i18n";
import { canQueryDb, markDbOffline, withDbTimeout } from "./db-guard";

export interface HomeEventDTO {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category: string;
  venueName: string;
  neighborhood: string | null;
  startAt: string;
  coverImageUrl: string | null;
  coverVideoUrl: string | null;
  minPriceCents: number;
  batchBadge: string;
  cashbackPercent: number;
  goingAvatars: { name: string; initials: string }[];
  translationsJson?: StoredTranslationsMap | null;
}

export interface HomeVenueDTO {
  id: string;
  name: string;
  slug: string;
  cuisineType: string;
  priceRange: number;
  neighborhood: string | null;
  coverImageUrl: string;
  tags: string[];
  avgRating: number;
  verifiedReviewsCount: number;
  acceptsMoovsDiscount: boolean;
  maxMoovsDiscountCents: number;
  benefitTitle: string | null;
  translationsJson?: StoredTranslationsMap | null;
}

export interface HomeSquadPollDTO {
  id: string;
  squadId: string;
  squadName: string;
  inviteCode: string;
  memberCount: number;
  question: string;
  targetTitle: string;
  votes: { choice: string; count: number }[];
  userVote: string | null;
}

export interface HomeGuideDTO {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverUrl: string;
  tag: string;
  readTime: string;
}

export interface ActiveUserDTO {
  id: string;
  name: string;
  email: string;
  passTier: string;
  moovsBalanceCents: number;
}

export interface HomeDataPayload {
  dbConnected: boolean;
  totalProducers: number;
  activeUser: ActiveUserDTO;
  events: HomeEventDTO[];
  venues: HomeVenueDTO[];
  squadPolls: HomeSquadPollDTO[];
  guides: HomeGuideDTO[];
}

const DEFAULT_GUIDES: HomeGuideDTO[] = [
  {
    id: "guide-fds-plano-piloto",
    title: "Onde ir neste fim de semana no Plano Piloto",
    slug: "onde-ir-fim-de-semana-plano-piloto",
    summary:
      "Do techno no Setor de Clubes ao brunch artesanal no Sudoeste: o roteiro curado pela equipe Moova.",
    coverUrl:
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=75&auto=format",
    tag: "Roteiro da Semana",
    readTime: "4 min de leitura",
  },
  {
    id: "guide-melhores-rooftops-bsb",
    title: "Os 7 melhores rooftops para ver o pôr do sol em Brasília",
    slug: "melhores-rooftops-por-do-sol-brasilia",
    summary:
      "Drinks autorais, vista panorâmica do Lago Paranoá e benefícios exclusivos para assinantes Moova Pass.",
    coverUrl:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=75&auto=format",
    tag: "Gastronomia & Drinks",
    readTime: "5 min de leitura",
  },
  {
    id: "guide-esquenta-asa-sul",
    title: "Esquenta Oficial na Asa Sul: 5 paradas antes da festa",
    slug: "esquenta-oficial-asa-sul",
    summary:
      "Restaurantes e bares na 405 e 409 Sul onde você usa seu saldo de Moovs direto na conta.",
    coverUrl:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=75&auto=format",
    tag: "Guia Moova",
    readTime: "3 min de leitura",
  },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Busca dados reais do PostgreSQL via @moova/database.
 * Caso o Docker/PostgreSQL esteja offline localmente, retorna um fallback
 * espelhado do seed.ts com dbConnected: false para não quebrar a renderização.
 */
export async function getHomeData(): Promise<HomeDataPayload> {
  try {
    if (!canQueryDb()) {
      throw new Error("DB_OFFLINE");
    }

    const [activeUserRow, eventRows, venueRows, squadRows, guideRows, orgCount] =
      await withDbTimeout(
        Promise.all([
        prisma.user.findUnique({
          where: { email: "ana.clara@moova.app" },
          include: { walletEntries: true },
        }),
        prisma.event.findMany({
          where: { status: "PUBLISHED" },
          include: {
            ticketTiers: {
              where: { isActive: true },
              orderBy: { priceCents: "asc" },
            },
          },
          orderBy: { startAt: "asc" },
          take: 12,
        }),
        prisma.venue.findMany({
          include: {
            benefits: { where: { isActive: true }, take: 1 },
          },
          orderBy: { avgRating: "desc" },
          take: 12,
        }),
        prisma.squad.findMany({
          include: {
            members: { include: { user: true } },
            polls: {
              include: {
                event: true,
                venue: true,
                votes: true,
              },
              orderBy: { createdAt: "desc" },
              take: 1,
            },
          },
          take: 4,
        }),
        prisma.editorialGuide.findMany({
          where: { isPublished: true },
          orderBy: { publishedAt: "desc" },
          take: 6,
        }),
        prisma.organization.count({
          where: { status: "ACTIVE" },
        }),
      ])
      );

    const moovsBalanceCents = (activeUserRow?.walletEntries ?? []).reduce(
      (acc, entry) =>
        entry.type === "CREDIT"
          ? acc + entry.amountMoovs
          : acc - entry.amountMoovs,
      0
    );

    const activeUser: ActiveUserDTO = activeUserRow
      ? {
          id: activeUserRow.id,
          name: activeUserRow.name,
          email: activeUserRow.email,
          passTier: activeUserRow.passTier,
          moovsBalanceCents,
        }
      : {
          id: "seed-user-ana",
          name: "Ana Clara Silva",
          email: "ana.clara@moova.app",
          passTier: "PASS_MONTHLY",
          moovsBalanceCents: 2500,
        };

    const events: HomeEventDTO[] = eventRows.map((ev) => {
      const firstTier = ev.ticketTiers[0];
      const remaining = firstTier
        ? Math.max(0, firstTier.quantityTotal - firstTier.quantitySold)
        : 0;
      const pctSold = firstTier
        ? firstTier.quantitySold / Math.max(1, firstTier.quantityTotal)
        : 0;

      return {
        id: ev.id,
        title: ev.title,
        slug: ev.slug,
        description: ev.description,
        category: ev.category,
        venueName: ev.venueName,
        neighborhood: ev.neighborhood,
        startAt: ev.startAt.toISOString(),
        coverImageUrl: ev.coverImageUrl,
        coverVideoUrl: ev.coverVideoUrl,
        minPriceCents: firstTier?.priceCents ?? 0,
        batchBadge:
          pctSold >= 0.75
            ? `Últimos ${remaining} do ${firstTier?.name ?? "Lote"}`
            : firstTier?.name ?? "Lote Aberto",
        cashbackPercent: ev.category === "Eletrônica" ? 5 : 3,
        goingAvatars: [
          { name: "Ana Clara", initials: "AC" },
          { name: "Bruno Costa", initials: "BC" },
          { name: "Diego Nunes", initials: "DN" },
        ],
        translationsJson:
          (ev.translationsJson as StoredTranslationsMap | null) ?? null,
      };
    });

    const venues: HomeVenueDTO[] = venueRows.map((v) => {
      const gallery = Array.isArray(v.galleryJson)
        ? (v.galleryJson as string[])
        : [];
      const tags = Array.isArray(v.tagsJson) ? (v.tagsJson as string[]) : [];
      return {
        id: v.id,
        name: v.name,
        slug: v.slug,
        cuisineType: v.cuisineType,
        priceRange: v.priceRange,
        neighborhood: v.neighborhood,
        coverImageUrl:
          gallery[0] ??
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=75&auto=format",
        tags,
        avgRating: Number(v.avgRating),
        verifiedReviewsCount: v.verifiedReviewsCount,
        acceptsMoovsDiscount: v.acceptsMoovsDiscount,
        maxMoovsDiscountCents: v.maxMoovsDiscountCents,
        benefitTitle: v.benefits[0]?.title ?? (v.acceptsMoovsDiscount ? "Aceita Moovs na conta" : null),
        translationsJson:
          (v.translationsJson as StoredTranslationsMap | null) ?? null,
      };
    });

    const squadPolls: HomeSquadPollDTO[] = squadRows.flatMap((sq) =>
      sq.polls.map((poll) => {
        const simCount = poll.votes.filter((v) => v.choice === "SIM").length;
        const talvezCount = poll.votes.filter((v) => v.choice === "TALVEZ").length;
        const myVote =
          poll.votes.find((v) => v.userId === activeUser.id)?.choice ?? null;
        return {
          id: poll.id,
          squadId: sq.id,
          squadName: sq.name,
          inviteCode: sq.inviteCode,
          memberCount: sq.members.length,
          question: poll.question,
          targetTitle: poll.event?.title ?? poll.venue?.name ?? "Rolê em Brasília",
          votes: [
            { choice: "SIM", count: simCount },
            { choice: "TALVEZ", count: talvezCount },
          ],
          userVote: myVote,
        };
      })
    );

    const guides: HomeGuideDTO[] =
      guideRows.length > 0
        ? guideRows.map((g) => ({
            id: g.id,
            title: g.title,
            slug: g.slug,
            summary: g.summary ?? "",
            coverUrl:
              g.coverUrl ??
              "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&q=75&auto=format",
            tag: "Guia Moova",
            readTime: "4 min de leitura",
          }))
        : DEFAULT_GUIDES;

    return {
      dbConnected: true,
      totalProducers: orgCount,
      activeUser,
      events,
      venues,
      squadPolls,
      guides,
    };
  } catch {
    markDbOffline();
    // Fallback espelhado do packages/database/prisma/seed.ts quando Docker/Postgres está offline
    const now = Date.parse("2026-12-22T22:00:00-03:00");
    return {
      dbConnected: false,
      totalProducers: 127,
      activeUser: {
        id: "seed-user-ana",
        name: "Ana Clara Silva",
        email: "ana.clara@moova.app",
        passTier: "PASS_MONTHLY",
        moovsBalanceCents: 2500,
      },
      events: [
        {
          id: "seed-ev-1",
          title: "ECLIPSE // Open Air Techno",
          slug: "eclipse-techno-setor-de-clubes",
          description:
            "12 horas de techno melódico e industrial às margens do Lago Paranoá com sistema Funktion-One.",
          category: "Eletrônica",
          venueName: "Orla Club — Setor de Clubes Sul",
          neighborhood: "Setor de Clubes Sul",
          startAt: new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl:
            "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=75&auto=format",
          coverVideoUrl: null,
          minPriceCents: 10000,
          batchBadge: "Últimos 55 do 1º Lote",
          cashbackPercent: 5,
          goingAvatars: [
            { name: "Ana Clara", initials: getInitials("Ana Clara") },
            { name: "Bruno Costa", initials: getInitials("Bruno Costa") },
            { name: "Diego Nunes", initials: getInitials("Diego Nunes") },
          ],
        },
        {
          id: "seed-ev-2",
          title: "Sunset do Lago — Pagode & Sertanejo",
          slug: "sunset-pagode-sertanejo-pontao",
          description:
            "O pôr do sol mais famoso de Brasília com roda de pagode 360º e modão sertanejo.",
          category: "Sertanejo",
          venueName: "Pontão do Lago Sul",
          neighborhood: "Lago Sul",
          startAt: new Date(now + 3 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl:
            "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=75&auto=format",
          coverVideoUrl: null,
          minPriceCents: 12000,
          batchBadge: "Frente Palco — 2º Lote",
          cashbackPercent: 3,
          goingAvatars: [
            { name: "Bruno Costa", initials: "BC" },
            { name: "Carla Ribeiro", initials: "CR" },
          ],
        },
        {
          id: "seed-ev-3",
          title: "O Auto da Compadecida — Temporada CCBB",
          slug: "o-auto-da-compadecida-ccbb-bsb",
          description:
            "Montagem premiada com trilha ao vivo no teatro do Centro Cultural Banco do Brasil.",
          category: "Teatro",
          venueName: "CCBB Brasília — Teatro I",
          neighborhood: "Setor de Clubes Sul",
          startAt: new Date(now + 4 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl:
            "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&q=75&auto=format",
          coverVideoUrl: null,
          minPriceCents: 4500,
          batchBadge: "Plateia — Meia-Entrada",
          cashbackPercent: 3,
          goingAvatars: [{ name: "Carla Ribeiro", initials: "CR" }],
        },
        {
          id: "seed-ev-4",
          title: "Noite de Stand-up — Clube da 405 Sul",
          slug: "comedia-na-405-sul-standup",
          description:
            "Elenco rotativo com os maiores nomes do stand-up nacional e carta de drinks autorais.",
          category: "Stand-up",
          venueName: "Beco Comedy Club",
          neighborhood: "Asa Sul",
          startAt: new Date(now + 1 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl:
            "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800&q=75&auto=format",
          coverVideoUrl: null,
          minPriceCents: 7500,
          batchBadge: "Lote Promocional",
          cashbackPercent: 3,
          goingAvatars: [
            { name: "Diego Nunes", initials: "DN" },
            { name: "Ana Clara", initials: "AC" },
          ],
        },
        {
          id: "seed-ev-afonso",
          title: "Afonso Padilha — Como Nossos Pais",
          slug: "afonso-padilha-como-nossos-pais",
          description:
            "Novo solo de stand-up comedy de Afonso Padilha em Brasília com histórias hilárias sobre família e gerações.",
          category: "Stand-up",
          venueName: "Teatro Royal Tulip Brasília Alvorada",
          neighborhood: "Setor de Hotéis e Turismo Norte",
          startAt: new Date(now + 5 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl: "/events/afonso-padilha-como-nossos-pais.jpg",
          coverVideoUrl: null,
          minPriceCents: 6000,
          batchBadge: "Últimos do 1º Lote",
          cashbackPercent: 5,
          goingAvatars: [
            { name: "Ana Clara", initials: "AC" },
            { name: "Lucas Mendes", initials: "LM" },
            { name: "Carla Ribeiro", initials: "CR" },
          ],
        },
        {
          id: "seed-ev-albani",
          title: "Renato Albani — Salve-se Quem Puder",
          slug: "renato-albani-salve-se-quem-puder",
          description:
            "Renato Albani traz seu espetáculo inédito com humor afiado sobre o cotidiano, viagens e absurdos modernos.",
          category: "Stand-up",
          venueName: "Centro de Convenções Ulysses Guimarães",
          neighborhood: "Asa Sul",
          startAt: new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl: "/events/renato-albani-salve-se-quem-puder.jpg",
          coverVideoUrl: null,
          minPriceCents: 7000,
          batchBadge: "Plateia A — 2º Lote",
          cashbackPercent: 5,
          goingAvatars: [
            { name: "Bruno Costa", initials: "BC" },
            { name: "Diego Nunes", initials: "DN" },
          ],
        },
        {
          id: "seed-ev-starlight",
          title: "Starlight Concert — Clássicos à Luz de Velas",
          slug: "starlight-concert-brasilia",
          description:
            "Uma experiência sensorial única com quarteto de cordas cercado por centenas de velas em Brasília.",
          category: "Teatro",
          venueName: "Teatro Brasília Shopping",
          neighborhood: "Asa Norte",
          startAt: new Date(now + 6 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl: "/events/starlight-concert.jpg",
          coverVideoUrl: null,
          minPriceCents: 4900,
          batchBadge: "Exclusivo MOOVA",
          cashbackPercent: 4,
          goingAvatars: [
            { name: "Carla Ribeiro", initials: "CR" },
            { name: "Ana Clara", initials: "AC" },
          ],
        },
        {
          id: "seed-ev-whindersson",
          title: "Whindersson Nunes — Isso Definitivamente Não É Um Culto",
          slug: "whindersson-nunes-nao-e-um-culto",
          description:
            "A nova turnê nacional de Whindersson Nunes em apresentação única na capital federal. Classificação 16 anos.",
          category: "Stand-up",
          venueName: "Arena BRB Nilson Nelson",
          neighborhood: "Eixo Monumental",
          startAt: new Date(now + 9 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl: "/events/whindersson-nunes-nao-e-um-culto.jpg",
          coverVideoUrl: null,
          minPriceCents: 8000,
          batchBadge: "Alta Procura",
          cashbackPercent: 5,
          goingAvatars: [
            { name: "Diego Nunes", initials: "DN" },
            { name: "Bruno Costa", initials: "BC" },
            { name: "Ana Clara", initials: "AC" },
          ],
        },
        {
          id: "seed-ev-rodrigo",
          title: "Rodrigo Marques — Novo Show de Stand-up Comedy",
          slug: "rodrigo-marques-standup-brasilia",
          description:
            "Rodrigo Marques estreia seu novo show solo repleto de observações ácidas e muito improviso com a plateia.",
          category: "Stand-up",
          venueName: "Teatro dos Bancários",
          neighborhood: "Asa Sul",
          startAt: new Date(now + 8 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl: "/events/rodrigo-marques-standup.jpg",
          coverVideoUrl: null,
          minPriceCents: 5500,
          batchBadge: "Lote Promocional",
          cashbackPercent: 3,
          goingAvatars: [
            { name: "Lucas Mendes", initials: "LM" },
            { name: "Carla Ribeiro", initials: "CR" },
          ],
        },
        {
          id: "seed-ev-ivangelica",
          title: "Stand-up Comedy com Ivangélica",
          slug: "ivangelica-standup-brasilia",
          description:
            "Noite de muitas risadas com o humor autêntico e irreverente de Ivangélica em única sessão em Brasília.",
          category: "Stand-up",
          venueName: "Beco Comedy Club",
          neighborhood: "Asa Sul",
          startAt: new Date(now + 4 * 24 * 60 * 60 * 1000).toISOString(),
          coverImageUrl: "/events/ivangelica-standup.jpg",
          coverVideoUrl: null,
          minPriceCents: 4500,
          batchBadge: "1º Lote Disponível",
          cashbackPercent: 3,
          goingAvatars: [{ name: "Ana Clara", initials: "AC" }],
        },
      ],
      venues: [
        {
          id: "seed-v-1",
          name: "Casa Cerrado Cozinha Contemporânea",
          slug: "casa-cerrado-contemporaneo-asa-sul",
          cuisineType: "Contemporânea",
          priceRange: 4,
          neighborhood: "Asa Sul",
          coverImageUrl:
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=75&auto=format",
          tags: ["Jantar Romântico", "Carta de Vinhos", "Moova Pass"],
          avgRating: 4.9,
          verifiedReviewsCount: 142,
          acceptsMoovsDiscount: true,
          maxMoovsDiscountCents: 2000,
          benefitTitle: "Até R$ 20 off com Moovs",
        },
        {
          id: "seed-v-2",
          name: "Skyline Rooftop & Cocktails",
          slug: "skyline-rooftop-shn",
          cuisineType: "Bar & Coquetelaria",
          priceRange: 3,
          neighborhood: "Setor Hoteleiro Norte",
          coverImageUrl:
            "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=75&auto=format",
          tags: ["Rooftop", "DJ Sunset", "Drinks Autorais"],
          avgRating: 4.8,
          verifiedReviewsCount: 98,
          acceptsMoovsDiscount: true,
          maxMoovsDiscountCents: 1500,
          benefitTitle: "Welcome Drink Moova Pass",
        },
        {
          id: "seed-v-3",
          name: "Kuro Izakaya & Ramen",
          slug: "kuro-izakaya-asa-norte",
          cuisineType: "Japonesa",
          priceRange: 3,
          neighborhood: "Asa Norte",
          coverImageUrl:
            "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=75&auto=format",
          tags: ["Ramen Artesanal", "Omakase", "Saquês"],
          avgRating: 4.7,
          verifiedReviewsCount: 64,
          acceptsMoovsDiscount: true,
          maxMoovsDiscountCents: 1500,
          benefitTitle: "Até R$ 15 off com Moovs",
        },
        {
          id: "seed-v-4",
          name: "Sol & Grão Brunch House",
          slug: "sol-brunch-sudoeste",
          cuisineType: "Cafeteria & Brunch",
          priceRange: 2,
          neighborhood: "Sudoeste",
          coverImageUrl:
            "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=800&q=75&auto=format",
          tags: ["Brunch", "Pet Friendly", "Café Especial"],
          avgRating: 4.8,
          verifiedReviewsCount: 81,
          acceptsMoovsDiscount: false,
          maxMoovsDiscountCents: 0,
          benefitTitle: "Café filtrado cortesia",
        },
      ],
      squadPolls: [
        {
          id: "seed-poll-techno-001",
          squadId: "seed-sq-1",
          squadName: "Bonde do Techno BSB",
          inviteCode: "TECHNO-BSB-2026",
          memberCount: 3,
          question: "Bora rachar o Backstage VIP na ECLIPSE sexta?",
          targetTitle: "ECLIPSE // Open Air Techno",
          votes: [
            { choice: "SIM", count: 2 },
            { choice: "TALVEZ", count: 1 },
          ],
          userVote: null,
        },
        {
          id: "seed-poll-gastro-001",
          squadId: "seed-sq-2",
          squadName: "Roteiro Gastronômico Asa Sul",
          inviteCode: "GASTRO-ASASUL-2026",
          memberCount: 3,
          question: "Jantar de quinta no Kuro Izakaya ou Casa Cerrado?",
          targetTitle: "Kuro Izakaya & Ramen",
          votes: [
            { choice: "SIM", count: 2 },
            { choice: "TALVEZ", count: 0 },
          ],
          userVote: null,
        },
      ],
      guides: DEFAULT_GUIDES,
    };
  }
}
