export type VenueCommercialMode = "TICKETS" | "PROMO_ONLY" | "HYBRID";

export interface PlacePartyItem {
  id: string;
  title: string;
  dayLabel: string;
  timeLabel: string;
  genre: string;
  mode: "TICKETS" | "PROMO_ONLY";
  priceLabel?: string;
  eventHref?: string;
  guestListNote?: string;
}

export interface PlaceSocials {
  instagram?: string;
  tiktok?: string;
  spotify?: string;
  youtube?: string;
  website?: string;
}

export interface PlaceHouseDTO {
  slug: string;
  name: string;
  city: string;
  neighborhood: string;
  category: string;
  capacity: string;
  mode: VenueCommercialMode;
  modeBadge: string;
  coverImageUrl: string;
  gallery: string[];
  description: string;
  address: string;
  cep: string;
  lat: number;
  lng: number;
  hours: string;
  phone: string;
  instagram: string;
  whatsapp: string;
  socials: PlaceSocials;
  amenities: string[];
  ratingAvg: number;
  ratingCount: number;
  partiesPerWeekLabel: string;
  parties: PlacePartyItem[];
}

export const PLACE_HOUSES: PlaceHouseDTO[] = [
  {
    slug: "orla-club",
    name: "ORLA CLUB",
    city: "BRASÍLIA",
    neighborhood: "Setor de Clubes Sul",
    category: "Boate & Club Open Air",
    capacity: "1.800 pessoas",
    mode: "HYBRID",
    modeBadge: "Ingressos + Agenda da Casa",
    coverImageUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1400&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&auto=format&fit=crop&q=80",
    ],
    description:
      "Principal club à beira do Lago Paranoá com pista principal coberta, deck sunset e sistema de som Funktion-One. Recebe grandes festivais com bilheteria MOOVA e noites semanais com lista amiga.",
    address: "SCES Trecho 2, Lote 14 — Setor de Clubes Sul, Brasília – DF",
    cep: "70200-002",
    lat: -15.8214,
    lng: -47.8492,
    hours: "Qui a Dom • 18h às 05h",
    phone: "(61) 3224-9001",
    instagram: "@orlaclub.bsb",
    whatsapp: "5561999990001",
    socials: {
      instagram: "https://instagram.com/orlaclub.bsb",
      tiktok: "https://tiktok.com/@orlaclub.bsb",
      spotify: "https://open.spotify.com",
      website: "https://orlaclub.com.br",
    },
    amenities: [
      "Som Funktion-One",
      "Deck Lago Paranoá",
      "Camarotes VIP",
      "Bar Digital Cashless",
      "Valet & Estacionamento",
      "Acessibilidade",
    ],
    ratingAvg: 4.9,
    ratingCount: 312,
    partiesPerWeekLabel: "3 festas esta semana",
    parties: [
      {
        id: "orla-1",
        title: "ECLIPSE // Open Air Techno",
        dayLabel: "Sáb, 26 Dez",
        timeLabel: "22h00",
        genre: "Eletrônica",
        mode: "TICKETS",
        priceLabel: "A partir de R$ 100,00",
        eventHref: "/eventos/eclipse-techno-setor-de-clubes",
      },
      {
        id: "orla-2",
        title: "Quinta Sunset — Deep & Afro House",
        dayLabel: "Toda Quinta",
        timeLabel: "18h00",
        genre: "House / Sunset",
        mode: "PROMO_ONLY",
        guestListNote: "Entrada Free na Lista Amiga até 21h (Apenas divulgação)",
      },
      {
        id: "orla-3",
        title: "Sexta Bass — Baile & Funk Chic",
        dayLabel: "Toda Sexta",
        timeLabel: "23h00",
        genre: "Funk / Urban",
        mode: "PROMO_ONLY",
        guestListNote: "Nome na lista pelo Instagram @orlaclub.bsb",
      },
    ],
  },
  {
    slug: "ccbb-teatro-i",
    name: "CCBB TEATRO I",
    city: "BRASÍLIA",
    neighborhood: "Setor de Clubes Sul",
    category: "Teatro & Centro Cultural",
    capacity: "330 lugares numerados",
    mode: "TICKETS",
    modeBadge: "Bilheteria Oficial",
    coverImageUrl:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1400&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1503095396549-807759245b35?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=1000&auto=format&fit=crop&q=80",
    ],
    description:
      "Palco tradicional de Brasília para grandes montagens teatrais, concertos sinfônicos e temporadas premiadas com mapa de assentos marcados, acústica de referência e jardins abertos ao público.",
    address: "SCES Trecho 02, Lote 22 — Setor de Clubes Sul, Brasília – DF",
    cep: "70200-002",
    lat: -15.8168,
    lng: -47.8384,
    hours: "Ter a Dom • 09h às 21h",
    phone: "(61) 3108-7600",
    instagram: "@ccbbbrasilia",
    whatsapp: "556131087600",
    socials: {
      instagram: "https://instagram.com/ccbbbrasilia",
      youtube: "https://youtube.com/@ccbb",
      website: "https://ccbb.com.br/brasilia",
    },
    amenities: [
      "Assentos Numerados",
      "Acessibilidade Total",
      "Estacionamento Gratuito",
      "Café & Bistrô",
      "Galerias de Arte",
      "Climatizado",
    ],
    ratingAvg: 4.9,
    ratingCount: 548,
    partiesPerWeekLabel: "Temporada em cartaz",
    parties: [
      {
        id: "ccbb-1",
        title: "O Auto da Compadecida — Temporada CCBB",
        dayLabel: "Qui a Dom",
        timeLabel: "20h00",
        genre: "Teatro",
        mode: "TICKETS",
        priceLabel: "A partir de R$ 45,00",
        eventHref: "/eventos/o-auto-da-compadecida-ccbb-bsb",
      },
    ],
  },
  {
    slug: "pontao-do-lago-sul",
    name: "PONTÃO DO LAGO SUL",
    city: "BRASÍLIA",
    neighborhood: "Lago Sul",
    category: "Complexo Gastronômico & Shows",
    capacity: "4.500 pessoas",
    mode: "HYBRID",
    modeBadge: "Shows + Programação Free",
    coverImageUrl:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1400&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1000&auto=format&fit=crop&q=80",
    ],
    description:
      "Orla mais charmosa da capital com restaurantes renomados, bares sunset e arena de shows ao ar livre com vista panorâmica para a Ponte JK e o pôr do sol do Lago Paranoá.",
    address: "SHIS QL 10, Lote 1/30 — Lago Sul, Brasília – DF",
    cep: "71630-100",
    lat: -15.8266,
    lng: -47.8712,
    hours: "Todos os dias • 07h às 01h",
    phone: "(61) 3364-0580",
    instagram: "@pontaodolagosul",
    whatsapp: "556133640580",
    socials: {
      instagram: "https://instagram.com/pontaodolagosul",
      tiktok: "https://tiktok.com/@pontaodolagosul",
      youtube: "https://youtube.com",
      website: "https://pontao.com.br",
    },
    amenities: [
      "Vista Ponte JK",
      "Polo Gastronômico",
      "Arena Open Air",
      "Pet Friendly",
      "Estacionamento Amplo",
      "Pier Náutico",
    ],
    ratingAvg: 4.8,
    ratingCount: 890,
    partiesPerWeekLabel: "Agenda diária + Sunset",
    parties: [
      {
        id: "pontao-1",
        title: "Sunset do Lago — Pagode & Sertanejo",
        dayLabel: "Dom, 27 Dez",
        timeLabel: "16h00",
        genre: "Sertanejo / Pagode",
        mode: "TICKETS",
        priceLabel: "A partir de R$ 120,00",
        eventHref: "/eventos/sunset-pagode-sertanejo-pontao",
      },
      {
        id: "pontao-2",
        title: "Happy Hour na Orla — Música ao Vivo",
        dayLabel: "Sex e Sáb",
        timeLabel: "17h30",
        genre: "MPB / Acoustic",
        mode: "PROMO_ONLY",
        guestListNote: "Acesso livre no complexo • Reservas nos restaurantes",
      },
    ],
  },
  {
    slug: "beco-comedy-club",
    name: "BECO COMEDY CLUB",
    city: "ASA SUL • BSB",
    neighborhood: "405 Sul",
    category: "Comedy Club & Bar",
    capacity: "220 lugares",
    mode: "TICKETS",
    modeBadge: "Noites de Stand-up",
    coverImageUrl:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=1400&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1527224538127-2104bb71c51b?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1000&auto=format&fit=crop&q=80",
    ],
    description:
      "A casa oficial da comédia stand-up em Brasília com shows de quarta a domingo, serviço de bar e petiscos direto na mesa, drinks autorais e noites de open mic com grandes nomes nacionais.",
    address: "CLS 405, Bloco C — Asa Sul, Brasília – DF",
    cep: "70239-530",
    lat: -15.8147,
    lng: -47.8936,
    hours: "Qua a Dom • 19h às 01h",
    phone: "(61) 99888-4050",
    instagram: "@becocomedy",
    whatsapp: "5561998884050",
    socials: {
      instagram: "https://instagram.com/becocomedy",
      tiktok: "https://tiktok.com/@becocomedy",
      youtube: "https://youtube.com",
      website: "https://becocomedy.com.br",
    },
    amenities: [
      "Serviço na Mesa",
      "Drinks Autorais",
      "Climatizado",
      "Mesas Compartilhadas",
      "Acessibilidade",
    ],
    ratingAvg: 4.9,
    ratingCount: 418,
    partiesPerWeekLabel: "5 sessões semanais",
    parties: [
      {
        id: "beco-1",
        title: "Noite de Stand-up — Clube da 405 Sul",
        dayLabel: "Sexta e Sábado",
        timeLabel: "21h00",
        genre: "Stand-up",
        mode: "TICKETS",
        priceLabel: "A partir de R$ 75,00",
        eventHref: "/eventos/comedia-na-405-sul-standup",
      },
      {
        id: "beco-2",
        title: "Quarta Open Mic — Novos Talentos",
        dayLabel: "Toda Quarta",
        timeLabel: "20h00",
        genre: "Comédia",
        mode: "PROMO_ONLY",
        guestListNote: "Couvert simbólico na porta • Divulgação oficial",
      },
    ],
  },
];

export function findPlaceHouseBySlug(slug: string): PlaceHouseDTO | null {
  return PLACE_HOUSES.find((h) => h.slug === slug) ?? null;
}
