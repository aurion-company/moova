import { prisma } from "@moova/database";
import type { StoredTranslationsMap } from "@moova/i18n";
import { canQueryDb, withDbTimeout } from "./db-guard";
import { getHomeData, type ActiveUserDTO } from "./home-data";

export interface EventTierDTO {
  id: string;
  name: string;
  priceCents: number;
  quantityTotal: number;
  quantitySold: number;
  remaining: number;
  isVip: boolean;
  isHalfPrice: boolean;
  batchTurnRule: string;
  validUntil: string | null;
}

export interface EventDetailDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  venueName: string;
  neighborhood: string | null;
  address: string;
  startAt: string;
  endAt: string;
  coverImageUrl: string;
  cashbackPercent: number;
  hasSeatedMap: boolean;
  orgFeePercent: number;
  orgGatewayRecipientId: string;
  lineup: { artist: string; stage: string; time: string }[];
  goingFriends: { name: string; initials: string; cpf: string }[];
  tiers: EventTierDTO[];
  activeUser: ActiveUserDTO;
  translationsJson?: StoredTranslationsMap | null;
}

export interface VenueReviewDTO {
  id: string;
  userName: string;
  ratingFood: number;
  ratingService: number;
  ratingVibe: number;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

export interface VenueDetailDTO {
  id: string;
  name: string;
  slug: string;
  cuisineType: string;
  priceRange: number;
  neighborhood: string | null;
  address: string;
  tags: string[];
  gallery: string[];
  avgRating: number;
  verifiedReviewsCount: number;
  acceptsMoovsDiscount: boolean;
  maxMoovsDiscountCents: number;
  benefitTitle: string | null;
  reviews: VenueReviewDTO[];
  activeUser: ActiveUserDTO;
}

export async function getEventDetailBySlug(
  slug: string
): Promise<EventDetailDTO | null> {
  const home = await getHomeData();

  try {
    if (!home.dbConnected || !canQueryDb()) {
      throw new Error("DB_OFFLINE");
    }

    const ev = await withDbTimeout(
      prisma.event.findUnique({
        where: { slug },
        include: {
          organization: true,
          ticketTiers: {
            where: { isActive: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      })
    );

    if (ev) {
      const lineup = Array.isArray(ev.lineupJson)
        ? (ev.lineupJson as { artist: string; stage: string; time: string }[])
        : [];
      return {
        id: ev.id,
        title: ev.title,
        slug: ev.slug,
        description: ev.description ?? "",
        category: ev.category,
        venueName: ev.venueName,
        neighborhood: ev.neighborhood,
        address: ev.address,
        startAt: ev.startAt.toISOString(),
        endAt: ev.endAt.toISOString(),
        coverImageUrl:
          ev.coverImageUrl ??
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200",
        cashbackPercent: ev.category === "Eletrônica" ? 5 : 3,
        hasSeatedMap:
          ev.category.toUpperCase() === "TEATRO" ||
          ev.category.toUpperCase() === "THEATER",
        orgFeePercent: Number(ev.organization.customFeePercent),
        orgGatewayRecipientId:
          ev.organization.gatewayRecipientId ?? "re_prod_default",
        lineup,
        goingFriends: [
          { name: "Ana Clara Silva", initials: "AC", cpf: "111.222.333-01" },
          { name: "Bruno Costa", initials: "BC", cpf: "111.222.333-02" },
          { name: "Diego Nunes", initials: "DN", cpf: "111.222.333-04" },
          { name: "Carla Ribeiro", initials: "CR", cpf: "111.222.333-03" },
        ],
        tiers: ev.ticketTiers.map((t) => ({
          id: t.id,
          name: t.name,
          priceCents: t.priceCents,
          quantityTotal: t.quantityTotal,
          quantitySold: t.quantitySold,
          remaining: Math.max(0, t.quantityTotal - t.quantitySold),
          isVip: t.isVip,
          isHalfPrice: t.isHalfPrice,
          batchTurnRule: t.batchTurnRule,
          validUntil: t.validUntil ? t.validUntil.toISOString() : null,
        })),
        activeUser: home.activeUser,
        translationsJson:
          (ev.translationsJson as StoredTranslationsMap | null) ?? null,
      };
    }
  } catch {
    // Fallback abaixo quando PostgreSQL está offline
  }

  const fallbackEv = home.events.find((e) => e.slug === slug);
  if (!fallbackEv) return null;

  return {
    id: fallbackEv.id,
    title: fallbackEv.title,
    slug: fallbackEv.slug,
    description: fallbackEv.description ?? "",
    category: fallbackEv.category,
    venueName: fallbackEv.venueName,
    neighborhood: fallbackEv.neighborhood,
    address: `${fallbackEv.venueName}, ${fallbackEv.neighborhood ?? "Plano Piloto"} — Brasília, DF`,
    startAt: fallbackEv.startAt,
    endAt: new Date(
      new Date(fallbackEv.startAt).getTime() + 6 * 60 * 60 * 1000
    ).toISOString(),
    coverImageUrl:
      fallbackEv.coverImageUrl ??
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200",
    cashbackPercent: fallbackEv.cashbackPercent,
    hasSeatedMap:
      fallbackEv.category === "Teatro" || fallbackEv.category === "Stand-up",
    orgFeePercent: 10,
    orgGatewayRecipientId: "re_prod_bsbpulse_001",
    lineup: [
      { artist: "Atração Principal (Headliner)", stage: "Palco Principal", time: "22:00" },
      { artist: "Warm-up Especial BSB", stage: "Palco Principal", time: "20:00" },
      { artist: "After Showcase", stage: "Lake Stage", time: "01:30" },
    ],
    goingFriends: [
      { name: "Ana Clara Silva", initials: "AC", cpf: "111.222.333-01" },
      { name: "Bruno Costa", initials: "BC", cpf: "111.222.333-02" },
      { name: "Diego Nunes", initials: "DN", cpf: "111.222.333-04" },
      { name: "Carla Ribeiro", initials: "CR", cpf: "111.222.333-03" },
    ],
    tiers: [
      {
        id: `${fallbackEv.id}-tier-1`,
        name: "Pista / Plateia — 1º Lote",
        priceCents: fallbackEv.minPriceCents,
        quantityTotal: 300,
        quantitySold: 258,
        remaining: 42,
        isVip: false,
        isHalfPrice: false,
        batchTurnRule: "STOCK",
        validUntil: null,
      },
      {
        id: `${fallbackEv.id}-tier-2`,
        name: "Backstage VIP — Open Bar",
        priceCents: fallbackEv.minPriceCents * 2 + 4000,
        quantityTotal: 80,
        quantitySold: 72,
        remaining: 8,
        isVip: true,
        isHalfPrice: false,
        batchTurnRule: "DATE",
        validUntil: fallbackEv.startAt,
      },
      {
        id: `${fallbackEv.id}-tier-3`,
        name: "Meia-Entrada Social (1kg alimento)",
        priceCents: Math.round(fallbackEv.minPriceCents * 0.6),
        quantityTotal: 100,
        quantitySold: 100,
        remaining: 0,
        isVip: false,
        isHalfPrice: true,
        batchTurnRule: "STOCK",
        validUntil: null,
      },
    ],
    activeUser: home.activeUser,
  };
}

export async function getVenueDetailBySlug(
  slug: string
): Promise<VenueDetailDTO | null> {
  const home = await getHomeData();

  try {
    if (!home.dbConnected || !canQueryDb()) {
      throw new Error("DB_OFFLINE");
    }

    const v = await withDbTimeout(
      prisma.venue.findUnique({
        where: { slug },
        include: {
          benefits: { where: { isActive: true }, take: 1 },
          reviews: {
            include: { user: true },
            orderBy: { createdAt: "desc" },
            take: 10,
          },
        },
      })
    );

    if (v) {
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
        address: v.address,
        tags,
        gallery:
          gallery.length > 0
            ? gallery
            : ["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200"],
        avgRating: Number(v.avgRating),
        verifiedReviewsCount: v.verifiedReviewsCount,
        acceptsMoovsDiscount: v.acceptsMoovsDiscount,
        maxMoovsDiscountCents: v.maxMoovsDiscountCents,
        benefitTitle: v.benefits[0]?.title ?? null,
        reviews: v.reviews.map((r) => ({
          id: r.id,
          userName: r.user.name,
          ratingFood: r.ratingFood,
          ratingService: r.ratingService,
          ratingVibe: r.ratingVibe,
          comment: r.comment ?? "",
          isVerified: r.isVerified,
          createdAt: r.createdAt.toISOString(),
        })),
        activeUser: home.activeUser,
      };
    }
  } catch {
    // Fallback abaixo quando PostgreSQL está offline
  }

  const fallbackVenue = home.venues.find((v) => v.slug === slug);
  if (!fallbackVenue) return null;

  return {
    id: fallbackVenue.id,
    name: fallbackVenue.name,
    slug: fallbackVenue.slug,
    cuisineType: fallbackVenue.cuisineType,
    priceRange: fallbackVenue.priceRange,
    neighborhood: fallbackVenue.neighborhood,
    address: `${fallbackVenue.neighborhood ?? "Asa Sul"} — Brasília, DF`,
    tags: fallbackVenue.tags,
    gallery: [
      fallbackVenue.coverImageUrl,
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900",
    ],
    avgRating: fallbackVenue.avgRating,
    verifiedReviewsCount: fallbackVenue.verifiedReviewsCount,
    acceptsMoovsDiscount: fallbackVenue.acceptsMoovsDiscount,
    maxMoovsDiscountCents: fallbackVenue.maxMoovsDiscountCents,
    benefitTitle: fallbackVenue.benefitTitle,
    reviews: [
      {
        id: "rev-1",
        userName: "Ana Clara Silva",
        ratingFood: 5,
        ratingService: 5,
        ratingVibe: 5,
        comment:
          "Experiência impecável! Fiz a reserva pelo Moova e ainda abati R$ 20,00 com meus Moovs no fechamento da conta.",
        isVerified: true,
        createdAt: new Date(Date.parse("2026-12-22T22:00:00-03:00") - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "rev-2",
        userName: "Bruno Costa",
        ratingFood: 5,
        ratingService: 4,
        ratingVibe: 5,
        comment:
          "Ambiente incrível para esquenta antes dos eventos do fim de semana. Atendimento muito ágil.",
        isVerified: true,
        createdAt: new Date(Date.parse("2026-12-22T22:00:00-03:00") - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    activeUser: home.activeUser,
  };
}
