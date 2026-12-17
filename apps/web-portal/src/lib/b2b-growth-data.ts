export interface WhiteLabelEvent {
  id: string;
  slug: string;
  title: string;
  category: string;
  day: string;
  month: string;
  weekdayTime: string;
  venue: string;
  city: string;
  priceCents: number;
  batchLabel: string;
  imageUrl: string;
  featured?: boolean;
}

export interface WhiteLabelProducer {
  slug: string;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  instagram: string;
  instagramUrl: string;
  city: string;
  followersCount: string;
  bannerUrl: string;
  logoText: string;
  metaPixelId: string;
  googleAnalyticsId: string;
  tiktokPixelId: string;
  events: WhiteLabelEvent[];
}

export interface PromoterLinkItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  url: string;
  clicks: number;
  conversions: number;
}

export type GuestListType = "Lista Amiga" | "Lista VIP" | "Lista Pública";
export type GuestListStatus = "Confirmado" | "Pendente";

export interface GuestListEntry {
  id: string;
  name: string;
  whatsapp: string;
  listType: GuestListType;
  eventTitle: string;
  status: GuestListStatus;
  addedAt: string;
}

export interface PromoterRankEntry {
  rank: number;
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  ticketsSold: number;
  checkIns: number;
  conversionRate: number;
  commissionCents: number;
  isCurrentUser?: boolean;
}

export interface PromoterCoupon {
  code: string;
  discountLabel: string;
  eventScope: string;
  used: number;
  limit: number;
  expiresAt: string;
  active: boolean;
}

export const WHITE_LABEL_PRODUCERS: WhiteLabelProducer[] = [
  {
    slug: "eclipse-producoes",
    name: "ECLIPSE Produções",
    shortLabel: "ECLIPSE",
    tagline: "Música eletrônica, open air e experiências imersivas em Brasília",
    description:
      "Curadoria de techno melódico, house e palcos audiovisuais às margens do Lago Paranoá com som Funktion-One e bar cashless.",
    primaryColor: "#7C3AED",
    accentColor: "#C4B5FD",
    instagram: "@eclipseproducoesbsb",
    instagramUrl: "https://instagram.com/eclipseproducoesbsb",
    city: "Brasília, DF",
    followersCount: "48,2 mil",
    bannerUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1400",
    logoText: "ECLIPSE",
    metaPixelId: "109845621098765",
    googleAnalyticsId: "G-MOOVA9ECLIPSE",
    tiktokPixelId: "TT-ECLIPSE-2026",
    events: [
      {
        id: "ev-eclipse-1",
        slug: "eclipse-open-air-bsb",
        title: "ECLIPSE // Open Air Techno — Edição Solstício",
        category: "Eletrônica",
        day: "24",
        month: "MAI",
        weekdayTime: "Sáb · 22h",
        venue: "Orla Club — Setor de Clubes Sul",
        city: "Brasília, DF",
        priceCents: 11000,
        batchLabel: "2º Lote · Últimas unidades",
        imageUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
        featured: true,
      },
      {
        id: "ev-eclipse-2",
        slug: "eclipse-techno-setor-de-clubes",
        title: "ECLIPSE Warehouse — Boiler Stage 360º",
        category: "Eletrônica",
        day: "07",
        month: "JUN",
        weekdayTime: "Sáb · 23h",
        venue: "Galpão Industrial — SOF Sul",
        city: "Brasília, DF",
        priceCents: 9500,
        batchLabel: "1º Lote · Pré-venda",
        imageUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900",
      },
      {
        id: "ev-eclipse-3",
        slug: "sunset-pagode-pontao",
        title: "ECLIPSE Sunset Lounge — Deep & Organic House",
        category: "Sunset",
        day: "15",
        month: "JUN",
        weekdayTime: "Dom · 16h",
        venue: "Deck Lago Sul",
        city: "Brasília, DF",
        priceCents: 8000,
        batchLabel: "Lote Promocional",
        imageUrl:
          "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
      },
    ],
  },
  {
    slug: "pontao-eventos",
    name: "Pontão Eventos",
    shortLabel: "PONTÃO",
    tagline: "Os maiores sunsets, pagodes 360º e festivais à beira do Lago",
    description:
      "Experiência completa de pôr do sol em Brasília com gastronomia assinada, camarotes exclusivos e bar digital sem filas.",
    primaryColor: "#D97706",
    accentColor: "#FDE68A",
    instagram: "@pontaoeventos.df",
    instagramUrl: "https://instagram.com/pontaoeventos.df",
    city: "Lago Sul · Brasília, DF",
    followersCount: "71,5 mil",
    bannerUrl:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1400",
    logoText: "PONTÃO",
    metaPixelId: "204567891234567",
    googleAnalyticsId: "G-MOOVA9PONTAO",
    tiktokPixelId: "TT-PONTAO-2026",
    events: [
      {
        id: "ev-pontao-1",
        slug: "sunset-pagode-pontao",
        title: "Sunset do Lago — Pagode 360º & Modão",
        category: "Pagode & Samba",
        day: "25",
        month: "MAI",
        weekdayTime: "Dom · 16h",
        venue: "Pontão do Lago Sul",
        city: "Brasília, DF",
        priceCents: 12000,
        batchLabel: "2º Lote · Frente Palco",
        imageUrl:
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900",
        featured: true,
      },
      {
        id: "ev-pontao-2",
        slug: "eclipse-open-air-bsb",
        title: "Festival Orla Gastrô & Música ao Vivo",
        category: "Festival",
        day: "08",
        month: "JUN",
        weekdayTime: "Dom · 14h",
        venue: "Pier Sul — Lago Paranoá",
        city: "Brasília, DF",
        priceCents: 7500,
        batchLabel: "1º Lote",
        imageUrl:
          "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900",
      },
      {
        id: "ev-pontao-3",
        slug: "standup-clube-asa-sul",
        title: "Noite do Samba & Vinil no Deck",
        category: "Pagode & Samba",
        day: "21",
        month: "JUN",
        weekdayTime: "Sáb · 19h",
        venue: "Pontão do Lago Sul",
        city: "Brasília, DF",
        priceCents: 6500,
        batchLabel: "Lote Amigo",
        imageUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=900",
      },
    ],
  },
  {
    slug: "club-bsb",
    name: "CLUB BSB",
    shortLabel: "CLUB BSB",
    tagline: "A casa oficial da vida noturna, pop, funk e stand-up no Plano Piloto",
    description:
      "Programação semanal de quinta a domingo com listas VIP, camarotes corporativos e entrada expressa por QR dinâmico.",
    primaryColor: "#059669",
    accentColor: "#6EE7B7",
    instagram: "@clubbsb.oficial",
    instagramUrl: "https://instagram.com/clubbsb.oficial",
    city: "Asa Sul · Brasília, DF",
    followersCount: "39,8 mil",
    bannerUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1400",
    logoText: "CLUB BSB",
    metaPixelId: "309876543210987",
    googleAnalyticsId: "G-MOOVA9CLUBBSB",
    tiktokPixelId: "TT-CLUBBSB-2026",
    events: [
      {
        id: "ev-club-1",
        slug: "standup-clube-asa-sul",
        title: "Stand-Up Clube Asa Sul — Especial Comédia ao Vivo",
        category: "Stand-Up",
        day: "29",
        month: "MAI",
        weekdayTime: "Qui · 20h30",
        venue: "Club BSB — 405 Sul",
        city: "Brasília, DF",
        priceCents: 6000,
        batchLabel: "Mesas VIP Disponíveis",
        imageUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=900",
        featured: true,
      },
      {
        id: "ev-club-2",
        slug: "eclipse-open-air-bsb",
        title: "Baile da Capital — Funk & Hip-Hop Edition",
        category: "Balada",
        day: "30",
        month: "MAI",
        weekdayTime: "Sex · 23h",
        venue: "Club BSB — Setor de Clubes",
        city: "Brasília, DF",
        priceCents: 7000,
        batchLabel: "1º Lote · Lista Amiga",
        imageUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900",
      },
      {
        id: "ev-club-3",
        slug: "noite-de-gala-teatro-nacional",
        title: "After Oficial Club BSB — Secret Lineup",
        category: "Balada",
        day: "06",
        month: "JUN",
        weekdayTime: "Sáb · 01h",
        venue: "Club BSB — Asa Sul",
        city: "Brasília, DF",
        priceCents: 5500,
        batchLabel: "Pré-venda Exclusiva",
        imageUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
      },
    ],
  },
  {
    slug: "teatro-nacional-bsb",
    name: "Teatro Nacional BSB",
    shortLabel: "TEATRO BSB",
    tagline: "Espetáculos sinfônicos, grandes musicais e temporadas culturais",
    description:
      "Bilheteria oficial com mapa de assentos numerados em SVG, meia-entrada verificada e acesso facilitado sem filas.",
    primaryColor: "#BE123C",
    accentColor: "#FDA4AF",
    instagram: "@teatronacionalbsb",
    instagramUrl: "https://instagram.com/teatronacionalbsb",
    city: "Eixo Monumental · Brasília, DF",
    followersCount: "64,1 mil",
    bannerUrl:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1400",
    logoText: "TEATRO BSB",
    metaPixelId: "409876543219876",
    googleAnalyticsId: "G-MOOVA9TEATRO",
    tiktokPixelId: "TT-TEATRO-2026",
    events: [
      {
        id: "ev-teatro-1",
        slug: "noite-de-gala-teatro-nacional",
        title: "Noite de Gala — Orquestra Sinfônica & Cinema",
        category: "Teatro & Cultura",
        day: "31",
        month: "MAI",
        weekdayTime: "Sáb · 20h",
        venue: "Sala Villa-Lobos — Eixo Monumental",
        city: "Brasília, DF",
        priceCents: 14000,
        batchLabel: "Plateia A · Assento Numerado",
        imageUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=900",
        featured: true,
      },
      {
        id: "ev-teatro-2",
        slug: "standup-clube-asa-sul",
        title: "Festival de Comédia do Planalto — Sessão Extra",
        category: "Stand-Up",
        day: "12",
        month: "JUN",
        weekdayTime: "Qui · 21h",
        venue: "Sala Martins Pena",
        city: "Brasília, DF",
        priceCents: 9000,
        batchLabel: "Últimos assentos",
        imageUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=900",
      },
    ],
  },
];

export const FEATURED_SWITCHER_SLUGS = [
  "eclipse-producoes",
  "pontao-eventos",
  "club-bsb",
] as const;

export function getWhiteLabelProducerBySlug(
  slug: string
): WhiteLabelProducer | undefined {
  return WHITE_LABEL_PRODUCERS.find((p) => p.slug === slug);
}

export const CURRENT_PROMOTER = {
  id: "promo-ana-clara",
  name: "Ana Clara Mendes",
  handle: "@anaclara.promo",
  code: "PROMO2026",
  tier: "Embaixadora Ouro",
  team: "ECLIPSE Produções · Brasília",
  avatarUrl:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
  commissionPercent: 10,
  kpis: {
    ticketsSold: 142,
    confirmedCheckIns: 118,
    conversionRate: 18.4,
    commissionCents: 184600,
  },
};

export const PROMOTER_LINKS: PromoterLinkItem[] = [
  {
    id: "link-vendas",
    title: "Link de Vendas",
    subtitle: "Atribuição automática de comissão de 10% por 30 dias no navegador do comprador.",
    badge: "Comissão Automática",
    url: "https://moovatickets.com.br/eventos/eclipse-open-air-bsb?ref=PROMO2026",
    clicks: 772,
    conversions: 142,
  },
  {
    id: "link-listas",
    title: "Link das Listas (Lista Amiga / VIP)",
    subtitle: "Compartilhe para seus convidados se cadastrarem direto na sua Lista Amiga ou VIP.",
    badge: "Lista Amiga & VIP",
    url: "https://moovatickets.com.br/p/eclipse-producoes?lista=VIP-PROMO2026",
    clicks: 314,
    conversions: 89,
  },
  {
    id: "link-publica",
    title: "Lista Pública",
    subtitle: "Página aberta de divulgação da vitrine White Label vinculada ao seu código.",
    badge: "Divulgação Aberta",
    url: "https://moovatickets.com.br/p/eclipse-producoes?lista=PUBLICA-PROMO2026",
    clicks: 528,
    conversions: 64,
  },
];

export const INITIAL_GUEST_LIST: GuestListEntry[] = [
  {
    id: "g-1",
    name: "Mariana Vasconcelos",
    whatsapp: "(61) 99812-4410",
    listType: "Lista VIP",
    eventTitle: "ECLIPSE // Open Air Techno",
    status: "Confirmado",
    addedAt: "Hoje · 14:20",
  },
  {
    id: "g-2",
    name: "Rafael Mendonça",
    whatsapp: "(61) 99104-8821",
    listType: "Lista Amiga",
    eventTitle: "ECLIPSE // Open Air Techno",
    status: "Confirmado",
    addedAt: "Hoje · 13:05",
  },
  {
    id: "g-3",
    name: "Camila Farias",
    whatsapp: "(61) 98233-1904",
    listType: "Lista VIP",
    eventTitle: "Sunset do Lago — Pagode 360º",
    status: "Pendente",
    addedAt: "Hoje · 11:48",
  },
  {
    id: "g-4",
    name: "Thiago Albuquerque",
    whatsapp: "(61) 99655-0029",
    listType: "Lista Pública",
    eventTitle: "ECLIPSE // Open Air Techno",
    status: "Confirmado",
    addedAt: "Ontem · 22:15",
  },
  {
    id: "g-5",
    name: "Beatriz Nogueira",
    whatsapp: "(61) 98441-7730",
    listType: "Lista Amiga",
    eventTitle: "Stand-Up Clube Asa Sul",
    status: "Pendente",
    addedAt: "Ontem · 19:40",
  },
];

export const PROMOTER_RANKING: PromoterRankEntry[] = [
  {
    rank: 1,
    id: "promo-ana-clara",
    name: "Ana Clara Mendes",
    handle: "@anaclara.promo",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
    ticketsSold: 142,
    checkIns: 118,
    conversionRate: 18.4,
    commissionCents: 184600,
    isCurrentUser: true,
  },
  {
    rank: 2,
    id: "promo-gabriel",
    name: "Gabriel Oliveira",
    handle: "@gabriel.night",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
    ticketsSold: 126,
    checkIns: 109,
    conversionRate: 16.2,
    commissionCents: 161200,
  },
  {
    rank: 3,
    id: "promo-julia",
    name: "Julia Santos",
    handle: "@juliasantos.df",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    ticketsSold: 98,
    checkIns: 84,
    conversionRate: 14.9,
    commissionCents: 124900,
  },
  {
    rank: 4,
    id: "promo-lucas",
    name: "Lucas Silva",
    handle: "@lucassilva.bsb",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
    ticketsSold: 79,
    checkIns: 66,
    conversionRate: 12.1,
    commissionCents: 97800,
  },
  {
    rank: 5,
    id: "promo-marina",
    name: "Marina Costa",
    handle: "@marinacosta.vip",
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400",
    ticketsSold: 64,
    checkIns: 53,
    conversionRate: 11.4,
    commissionCents: 78500,
  },
];

export const PROMOTER_COUPONS: PromoterCoupon[] = [
  {
    code: "ECLIPSE20",
    discountLabel: "-20%",
    eventScope: "ECLIPSE // Open Air Techno",
    used: 38,
    limit: 50,
    expiresAt: "24/05 · 18h",
    active: true,
  },
  {
    code: "ANAVIP15",
    discountLabel: "-15%",
    eventScope: "Todos os eventos Pontão",
    used: 21,
    limit: 40,
    expiresAt: "30/05 · 23h59",
    active: true,
  },
  {
    code: "SQUAD10",
    discountLabel: "-10%",
    eventScope: "Ingressos em grupo (4+)",
    used: 12,
    limit: 30,
    expiresAt: "15/06 · 20h",
    active: true,
  },
];

export function formatBRLFromCents(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
