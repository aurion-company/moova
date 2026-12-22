export type CityGuidePillar =
  | "CULTURA"
  | "GASTRONOMIA"
  | "HOSPEDAGEM"
  | "TURISMO";

export type AgentItemStatus =
  | "PENDING"
  | "APPROVED"
  | "HIDDEN"
  | "BLOCKED"
  | "REJECTED";

export interface PlaceReview {
  id: string;
  userName: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export interface DiscoveredCityPlace {
  id: string;
  slug: string;
  citySlug: string;
  citySeoSlug: string; // ex: "brasilia-df"
  cityName: string;
  pillar: CityGuidePillar;
  name: string;
  subtitle: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  website: string;
  hours: string;
  address: string;
  cep: string;
  lat: number;
  lng: number;
  description: string;
  coverImageUrl: string;
  logoUrl: string;
  gallery: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  ratingAvg: number;
  ratingCount: number;
  reviews: PlaceReview[];
  source: string;
  discoveredAt: string;
  status: AgentItemStatus;
}

export interface DiscoveredBlogDraft {
  id: string;
  slug: string;
  title: string;
  categoryTag: string;
  readTime: string;
  summary: string;
  coverImageUrl: string;
  keywords: string[];
  sections: { heading: string; body: string }[];
  source: string;
  discoveredAt: string;
  status: AgentItemStatus;
}

export interface ContentAgentState {
  autoDailyEnabled: boolean;
  dailyHour: string;
  targetCitySlug: string;
  lastRunAt: string | null;
  places: DiscoveredCityPlace[];
  blogDrafts: DiscoveredBlogDraft[];
}

export const CONTENT_AGENT_STORAGE_KEY = "moova_content_agent_state_v2";
const CONTENT_AGENT_CHANNEL = "moova-content-agent-v2";

export const PILLAR_META: Record<
  CityGuidePillar,
  {
    label: string;
    shortSlug: "clb" | "gastro" | "hosp" | "tur";
    colorHex: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  CULTURA: {
    label: "Cultura, Lazer e Bem-estar",
    shortSlug: "clb",
    colorHex: "#7C3AED",
    badgeBg: "bg-pink-500/20 border-pink-500/35",
    badgeText: "text-pink-300",
  },
  GASTRONOMIA: {
    label: "Gastronomia",
    shortSlug: "gastro",
    colorHex: "#C026D3",
    badgeBg: "bg-lime-500/20 border-lime-500/35",
    badgeText: "text-lime-300",
  },
  HOSPEDAGEM: {
    label: "Hospedagem",
    shortSlug: "hosp",
    colorHex: "#EC4899",
    badgeBg: "bg-sky-500/20 border-sky-500/35",
    badgeText: "text-sky-300",
  },
  TURISMO: {
    label: "Turismo",
    shortSlug: "tur",
    colorHex: "#F59E0B",
    badgeBg: "bg-amber-500/20 border-amber-500/35",
    badgeText: "text-amber-300",
  },
};

export function toCitySeoSlug(citySlug: string): string {
  const map: Record<string, string> = {
    brasilia: "brasilia-df",
    "sao-paulo": "sao-paulo-sp",
    "rio-de-janeiro": "rio-de-janeiro-rj",
    "belo-horizonte": "belo-horizonte-mg",
    goiania: "goiania-go",
    curitiba: "curitiba-pr",
    salvador: "salvador-ba",
  };
  return map[citySlug] ?? citySlug;
}

export function getPlaceSeoPath(place: Pick<DiscoveredCityPlace, "citySeoSlug" | "citySlug" | "pillar" | "slug">): string {
  const cityPart = place.citySeoSlug || toCitySeoSlug(place.citySlug);
  const catPart = PILLAR_META[place.pillar].shortSlug;
  return `/${cityPart}/${catPart}/${place.slug}`;
}

export const SEED_CITY_PLACES: DiscoveredCityPlace[] = [
  {
    id: "place-brasilia-palace",
    slug: "brasilia-palace-hotel",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "HOSPEDAGEM",
    name: "Brasília Palace Hotel",
    subtitle: "Arquitetura modernista de Oscar Niemeyer às margens do Lago Paranoá",
    phone: "(61) 3319-3543",
    whatsapp: "61 3319-3030",
    instagram: "@brasiliapalace",
    website: "www.plazabrasilia.com.br",
    hours: "24 horas",
    address: "SHTN Trecho 1, Conjunto 1 — Asa Norte, Brasília – DF",
    cep: "70800-200",
    lat: -15.7916,
    lng: -47.8267,
    description:
      "Símbolo da arquitetura modernista de Brasília, projetado por Oscar Niemeyer, o hotel une história, sofisticação e uma vista privilegiada para o Lago Paranoá.\n\nCom suítes amplas, piscina oval icônica e painel original de Athos Bulcão, é referência para quem visita a capital a lazer ou para grandes festivais.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "https://www.google.com/s2/favicons?domain=plazabrasilia.com.br&sz=128",
    gallery: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "Brasília Palace Hotel — Hospedagem em Brasília DF | Guia MOOVA",
    seoDescription: "Veja endereço, telefone, WhatsApp, fotos, mapa e avaliações do Brasília Palace Hotel às margens do Lago Paranoá.",
    seoKeywords: ["Brasília Palace Hotel", "hotel Brasília DF", "hospedagem Asa Norte", "Lago Paranoá"],
    ratingAvg: 4.9,
    ratingCount: 38,
    reviews: [
      {
        id: "rev-bp-1",
        userName: "Ana Clara Silva",
        rating: 5,
        comment: "Vista absurda para o Lago Paranoá e arquitetura impecável do Niemeyer!",
        createdAt: "2026-12-18T14:00:00.000Z",
      },
      {
        id: "rev-bp-2",
        userName: "Bruno Costa",
        rating: 5,
        comment: "Melhor base para ficar perto do Setor de Clubes nos finais de semana de festival.",
        createdAt: "2026-12-15T19:30:00.000Z",
      },
    ],
    source: "Extração Web + OpenStreetMap",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-acougue-do-berg",
    slug: "acougue-do-berg",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "GASTRONOMIA",
    name: "Açougue do Berg",
    subtitle: "Cortes especiais, parrilla e drinks autorais no Setor de Clubes Sul",
    phone: "(61) 2099-2989",
    whatsapp: "61991756835",
    instagram: "@acouguedoberg",
    website: "acouguedoberg.com.br",
    hours: "Ter a Dom • 12h às 23h30",
    address: "Setor de Clubes Sul, Trecho 2, ao lado da ASBAC — Brasília, DF",
    cep: "70200-002",
    lat: -15.8214,
    lng: -47.8781,
    description:
      "Para todos nós, do Açougue do Berg, ser mais que um excelente restaurante sempre foi o nosso principal objetivo: transformar clientes em amigos e fazer de cada encontro um sinônimo de bons momentos.\n\nCortes selecionados na parrilla, carta de vinhos e drinks autorais em ambiente arborizado e descontraído no Setor de Clubes Sul.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "https://www.google.com/s2/favicons?domain=acouguedoberg.com.br&sz=128",
    gallery: [
      "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "Açougue do Berg — Gastronomia em Brasília DF | Guia MOOVA",
    seoDescription: "Cortes especiais na parrilla no Setor de Clubes Sul. Confira WhatsApp, horários, localização e avaliações.",
    seoKeywords: ["Açougue do Berg", "restaurante Brasília DF", "carnes Setor de Clubes Sul"],
    ratingAvg: 4.8,
    ratingCount: 64,
    reviews: [
      {
        id: "rev-ab-1",
        userName: "Carla Ribeiro",
        rating: 5,
        comment: "Tomahawk perfeito e ambiente super agradável para ir com a galera.",
        createdAt: "2026-12-19T21:10:00.000Z",
      },
    ],
    source: "Extração Web + OpenStreetMap",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-ccbb-brasilia",
    slug: "ccbb-brasilia-cultura",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "CULTURA",
    name: "CCBB Brasília — Teatro & Exposições",
    subtitle: "Exposições imersivas, teatro, cinema ao ar livre e jardins",
    phone: "(61) 3108-7600",
    whatsapp: "61 3108-7600",
    instagram: "@ccbbbrasilia",
    website: "ccbb.com.br",
    hours: "Ter a Dom • 09h às 21h",
    address: "SCES Trecho 02, Lote 22 — Setor de Clubes Sul, Brasília – DF",
    cep: "70200-002",
    lat: -15.8169,
    lng: -47.8559,
    description:
      "O Centro Cultural Banco do Brasil em Brasília reúne galerias de arte contemporânea, teatro, programação infantil, cinema e amplos gramados para piqueniques e eventos ao pôr do sol.\n\nEntrada gratuita na maioria das exposições e bilheteria integrada para espetáculos.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "https://www.google.com/s2/favicons?domain=bb.com.br&sz=128",
    gallery: [
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "CCBB Brasília — Cultura, Lazer e Bem-estar em Brasília DF",
    seoDescription: "Programação de teatro, exposições e cinema no CCBB Brasília. Veja horários, endereço e avaliações.",
    seoKeywords: ["CCBB Brasília", "teatro Brasília", "exposições DF", "cultura Brasília"],
    ratingAvg: 4.9,
    ratingCount: 112,
    reviews: [
      {
        id: "rev-ccbb-1",
        userName: "Diego Nunes",
        rating: 5,
        comment: "Exposições sempre incríveis e gramado ótimo para curtir o fim de tarde.",
        createdAt: "2026-12-17T17:00:00.000Z",
      },
    ],
    source: "Extração Web + OpenStreetMap",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-casa-cerrado",
    slug: "casa-cerrado-contemporaneo-asa-sul",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "GASTRONOMIA",
    name: "Casa Cerrado — Cozinha Contemporânea",
    subtitle: "Ingredientes do bioma Cerrado, carta de drinks e Moova Pass",
    phone: "(61) 3244-8810",
    whatsapp: "61 99812-4410",
    instagram: "@casacerradobsb",
    website: "casacerradobsb.com.br",
    hours: "Ter a Sáb • 12h às 23h • Dom 12h às 17h",
    address: "CLS 405, Bloco B, Loja 18 — Asa Sul, Brasília – DF",
    cep: "70239-520",
    lat: -15.8126,
    lng: -47.8962,
    description:
      "Cozinha autoral brasiliense que valoriza baru, pequi, baunilha do cerrado e cortes maturados com atendimento acolhedor na 405 Sul.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "Casa Cerrado — Gastronomia na Asa Sul, Brasília DF",
    seoDescription: "Cozinha contemporânea na 405 Sul com avaliações verificadas e benefícios Moova Pass.",
    seoKeywords: ["Casa Cerrado", "405 Sul restaurante", "gastronomia Brasília"],
    ratingAvg: 4.9,
    ratingCount: 89,
    reviews: [],
    source: "Curadoria MOOVA BSB",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-b-hotel-bsb",
    slug: "b-hotel-rooftop-brasilia",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "HOSPEDAGEM",
    name: "B Hotel & Rooftop Brasília",
    subtitle: "Design premiado, piscina no rooftop e vista para o Eixo Monumental",
    phone: "(61) 3962-2600",
    whatsapp: "61 3962-2600",
    instagram: "@bhotelbrasilia",
    website: "bhotelbrasilia.com.br",
    hours: "24 horas",
    address: "SHN Quadra 5, Bloco J — Asa Norte, Brasília – DF",
    cep: "70705-100",
    lat: -15.7885,
    lng: -47.8878,
    description:
      "Assinado por Isay Weinfeld, o B Hotel combina design minimalista, gastronomia de alto nível no Bar 16 e piscina panorâmica no topo.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "https://www.google.com/s2/favicons?domain=bhotelbrasilia.com.br&sz=128",
    gallery: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "B Hotel & Rooftop Brasília — Hospedagem em Brasília DF",
    seoDescription: "Hotel design no Setor Hoteleiro Norte com rooftop panorâmico no coração de Brasília.",
    seoKeywords: ["B Hotel Brasília", "hotel Asa Norte", "rooftop Brasília"],
    ratingAvg: 4.8,
    ratingCount: 51,
    reviews: [],
    source: "Curadoria MOOVA BSB",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-pontao-turismo",
    slug: "tour-arquitetonico-por-do-sol-lago",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "TURISMO",
    name: "Pontão & Tour Pôr do Sol no Lago Paranoá",
    subtitle: "Passeio de lancha, orla gastronômica e vista da Ponte JK",
    phone: "(61) 3364-0580",
    whatsapp: "61 99100-0580",
    instagram: "@pontaodolagosul",
    website: "pontaodolagosul.com.br",
    hours: "Seg a Dom • 07h às 00h",
    address: "SHIS QL 10, Lote 1/30 — Lago Sul, Brasília – DF",
    cep: "71630-100",
    lat: -15.8266,
    lng: -47.8712,
    description:
      "Principal cartão-postal de lazer à beira do Lago Paranoá, com restaurantes, aluguel de caiaque/stand-up paddle e passeios náuticos ao entardecer.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "https://www.google.com/s2/favicons?domain=pontaodolagosul.com.br&sz=128",
    gallery: [
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "Pontão do Lago Sul — Turismo em Brasília DF | Guia MOOVA",
    seoDescription: "Horários, restaurantes, passeios de barco e localização do Pontão do Lago Sul em Brasília.",
    seoKeywords: ["Pontão do Lago Sul", "turismo Brasília", "Ponte JK pôr do sol"],
    ratingAvg: 4.9,
    ratingCount: 145,
    reviews: [],
    source: "Curadoria MOOVA BSB",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-kuro-izakaya",
    slug: "kuro-izakaya-asa-norte",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "GASTRONOMIA",
    name: "Kuro Izakaya & Ramen",
    subtitle: "Boteco japonês autêntico, sakes e ramen artesanal na Asa Norte",
    phone: "(61) 3349-1122",
    whatsapp: "61 99211-3349",
    instagram: "@kuroizakayabsb",
    website: "kuroizakaya.com.br",
    hours: "Ter a Dom • 18h às 23h30",
    address: "CLN 206, Bloco A, Loja 12 — Asa Norte, Brasília – DF",
    cep: "70844-510",
    lat: -15.7641,
    lng: -47.8819,
    description:
      "Ambiente intimista com balcão aberto, espetos na robata, ramen de caldo lento e coquetelaria oriental premiada.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "",
    gallery: [
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "Kuro Izakaya & Ramen — Gastronomia na Asa Norte, Brasília DF",
    seoDescription: "Ramen artesanal e robata japonesa na Asa Norte. Veja cardápio, endereço e avaliações.",
    seoKeywords: ["Kuro Izakaya", "ramen Brasília", "japonês Asa Norte"],
    ratingAvg: 4.8,
    ratingCount: 47,
    reviews: [],
    source: "Curadoria MOOVA BSB",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "APPROVED",
  },
  {
    id: "place-arena-mane-garrincha",
    slug: "arena-mane-garrincha",
    citySlug: "brasilia",
    citySeoSlug: "brasilia-df",
    cityName: "Brasília",
    pillar: "TURISMO",
    name: "Arena BRB Mané Garrincha",
    subtitle: "Palco de grandes shows, turnês internacionais e turismo esportivo",
    phone: "(61) 3328-6000",
    whatsapp: "61 99999-2026",
    instagram: "@arenabrb",
    website: "arenabrb.com.br",
    hours: "Seg a Dom • 09h às 18h (visitação) / Eventos até 02h",
    address: "SRPN — Eixo Monumental, Asa Norte, Brasília – DF",
    cep: "70070-701",
    lat: -15.7835,
    lng: -47.8992,
    description:
      "Um dos estádios mais icônicos da América Latina, a Arena BRB Mané Garrincha recebe os principais festivais, turnês internacionais e partidas do calendário esportivo.\n\nConta com tours guiados pela arquitetura monumental, camarotes panorâmicos e boulevard gastronômico integrado.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1000&auto=format&fit=crop&q=80",
    logoUrl: "https://www.google.com/s2/favicons?domain=arenabrb.com.br&sz=128",
    gallery: [
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&auto=format&fit=crop&q=75",
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&auto=format&fit=crop&q=75",
    ],
    seoTitle: "Arena BRB Mané Garrincha — Turismo & Shows em Brasília DF",
    seoDescription: "Tour guiado, agenda de shows e localização da Arena BRB Mané Garrincha em Brasília.",
    seoKeywords: ["Arena Mané Garrincha", "shows Brasília", "tour estádio Brasília"],
    ratingAvg: 4.7,
    ratingCount: 93,
    reviews: [],
    source: "Extração Web + OpenStreetMap",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "PENDING",
  },
];

export const SEED_BLOG_DRAFTS: DiscoveredBlogDraft[] = [
  {
    id: "blog-draft-pontao-2026",
    slug: "roteiro-lago-paranoa-brasilia-2026",
    title: "Roteiro Completo pelo Lago Paranoá: onde comer, se hospedar e curtir o pôr do sol",
    categoryTag: "Guia Automático • Turismo & Gastro",
    readTime: "5 min de leitura",
    summary:
      "Curadoria automática com os principais pontos do Setor de Clubes e Asa Norte: do Brasília Palace ao pôr do sol no Pontão.",
    coverImageUrl:
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1000&auto=format&fit=crop&q=80",
    keywords: ["Lago Paranoá", "Brasília Palace", "Pontão do Lago Sul", "o que fazer em Brasília"],
    sections: [
      {
        heading: "1. Arquitetura e hospedagem às margens do lago",
        body: "Comece o roteiro pela orla norte no Brasília Palace Hotel, ícone modernista com vista aberta para o Lago Paranoá e acesso rápido aos principais clubes.",
      },
      {
        heading: "2. Almoço ou jantar no Setor de Clubes Sul",
        body: "Para cortes na parrilla e drinks autorais, o Açougue do Berg e o CCBB Brasília oferecem programação diurna e noturna com fácil estacionamento.",
      },
    ],
    source: "Agente Editorial MOOVA (Web + Mapas)",
    discoveredAt: "2026-12-22T06:00:00.000Z",
    status: "PENDING",
  },
];

export function getDefaultContentAgentState(): ContentAgentState {
  return {
    autoDailyEnabled: true,
    dailyHour: "06:00",
    targetCitySlug: "brasilia",
    lastRunAt: "2026-12-22T06:00:00.000Z",
    places: SEED_CITY_PLACES,
    blogDrafts: SEED_BLOG_DRAFTS,
  };
}

export function loadContentAgentState(): ContentAgentState {
  if (typeof window === "undefined") {
    return getDefaultContentAgentState();
  }
  try {
    const raw = window.localStorage.getItem(CONTENT_AGENT_STORAGE_KEY);
    if (!raw) return getDefaultContentAgentState();
    const parsed = JSON.parse(raw) as ContentAgentState;
    if (!parsed || !Array.isArray(parsed.places)) {
      return getDefaultContentAgentState();
    }
    return parsed;
  } catch {
    return getDefaultContentAgentState();
  }
}

export function saveContentAgentState(state: ContentAgentState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONTENT_AGENT_STORAGE_KEY, JSON.stringify(state));
    if (typeof BroadcastChannel !== "undefined") {
      const ch = new BroadcastChannel(CONTENT_AGENT_CHANNEL);
      ch.postMessage({ type: "SYNC", updatedAt: Date.now() });
      ch.close();
    }
    window.dispatchEvent(new CustomEvent("moova-content-agent-change"));
  } catch {
    // WebView restrito
  }
}

export function addPlaceReview(
  slug: string,
  review: Omit<PlaceReview, "id" | "createdAt">
): DiscoveredCityPlace | null {
  const state = loadContentAgentState();
  let updatedPlace: DiscoveredCityPlace | null = null;

  const nextPlaces = state.places.map((p) => {
    if (p.slug !== slug) return p;
    const newRev: PlaceReview = {
      id: `rev-${Date.now()}`,
      userName: review.userName,
      rating: Math.min(5, Math.max(1, review.rating)),
      comment: review.comment,
      createdAt: new Date().toISOString(),
    };
    const nextReviews = [newRev, ...(p.reviews ?? [])];
    const totalCount = p.ratingCount + 1;
    const nextAvg =
      Math.round(
        (((p.ratingAvg * p.ratingCount) + newRev.rating) / totalCount) * 10
      ) / 10;

    updatedPlace = {
      ...p,
      reviews: nextReviews,
      ratingCount: totalCount,
      ratingAvg: nextAvg,
    };
    return updatedPlace;
  });

  if (updatedPlace) {
    saveContentAgentState({ ...state, places: nextPlaces });
  }
  return updatedPlace;
}

export function getApprovedPlacesForCity(citySlug: string): DiscoveredCityPlace[] {
  const state = loadContentAgentState();
  return state.places.filter(
    (p) => p.status === "APPROVED" && p.citySlug === citySlug
  );
}

export function findPlaceBySlug(slug: string): DiscoveredCityPlace | null {
  const state = loadContentAgentState();
  return state.places.find((p) => p.slug === slug) ?? null;
}

export function getApprovedBlogDrafts(): DiscoveredBlogDraft[] {
  const state = loadContentAgentState();
  return state.blogDrafts.filter((b) => b.status === "APPROVED");
}
