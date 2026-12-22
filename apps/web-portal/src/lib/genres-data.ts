import type { HomeEventDTO } from "@/lib/home-data";

export interface GenreCategoryItem {
  id: string;
  slug: string;
  label: string;
  subtitle: string;
  image: string;
  keywords: string[];
  emptyHeadline: string;
  emptySubtitle: string;
}

export const GENRE_CATEGORIES: GenreCategoryItem[] = [
  {
    id: "Rock",
    slug: "rock",
    label: "Rock",
    subtitle: "Shows, festivais e bandas ao vivo",
    image:
      "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=1200&auto=format&fit=crop&q=80",
    keywords: ["rock", "banda", "metal", "indie", "punk", "guitarra"],
    emptyHeadline: "Ainda não há shows de Rock publicados por aqui",
    emptySubtitle:
      "Os amplificadores estão esquentando! Ative o alerta abaixo para receber em primeira mão assim que uma turnê ou festival de Rock abrir lotes.",
  },
  {
    id: "Pop",
    slug: "pop",
    label: "Pop",
    subtitle: "Turnês nacionais e internacionais",
    image:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&auto=format&fit=crop&q=80",
    keywords: ["pop", "turnê", "diva", "hits"],
    emptyHeadline: "Ainda não há shows Pop em cartaz nesta região",
    emptySubtitle:
      "Em breve novas turnês nacionais e internacionais chegam por aqui com pré-venda exclusiva no Moova Pass.",
  },
  {
    id: "Sertanejo",
    slug: "sertanejo",
    label: "Sertanejo",
    subtitle: "Sunset, arenas e modão",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80",
    keywords: ["sertanejo", "modão", "arrocha", "rodeio"],
    emptyHeadline: "Ainda não há shows de Sertanejo publicados",
    emptySubtitle:
      "Fique ligado! Assim que o próximo sunset ou festival sertanejo liberar o 1º lote, você será avisado.",
  },
  {
    id: "Funk",
    slug: "funk",
    label: "Funk",
    subtitle: "Bailes, MCs e pista cheia",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    keywords: ["funk", "baile", "mc", "megafunk", "brega"],
    emptyHeadline: "Ainda não há bailes ou shows de Funk por aqui",
    emptySubtitle:
      "A pista já está sendo preparada. Deixe seu e-mail para receber o aviso de pré-venda e lista amiga dos próximos bailes.",
  },
  {
    id: "MPB",
    slug: "mpb",
    label: "MPB",
    subtitle: "Acústicos, teatros e clássicos",
    image:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1200&auto=format&fit=crop&q=80",
    keywords: ["mpb", "acústico", "bossa", "voz e violão"],
    emptyHeadline: "Ainda não há apresentações de MPB abertas",
    emptySubtitle:
      "Novos shows acústicos, temporadas em teatro e tributos chegam em breve à programação da MOOVA.",
  },
  {
    id: "Eletrônica",
    slug: "eletronica",
    label: "Eletrônica",
    subtitle: "Open air, clubs e melodic techno",
    image:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80",
    keywords: ["eletrônica", "eletronica", "techno", "house", "open air", "dj", "rave"],
    emptyHeadline: "Ainda não há festas de Música Eletrônica disponíveis",
    emptySubtitle:
      "Os próximos clubs e festivais open air estão entrando na agenda. Cadastre-se para garantir o lote promocional.",
  },
  {
    id: "Clássica",
    slug: "classica",
    label: "Clássica",
    subtitle: "Orquestras, concertos e ópera",
    image:
      "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=80",
    keywords: ["clássica", "classica", "orquestra", "sinfônica", "sinfonica", "ópera", "concerto"],
    emptyHeadline: "Ainda não há concertos de Música Clássica em cartaz",
    emptySubtitle:
      "Em breve novas temporadas de orquestras, concertos à luz de velas e óperas com mapa de assentos marcados.",
  },
  {
    id: "Carnaval",
    slug: "carnaval",
    label: "Carnaval",
    subtitle: "Blocos, camarotes e ensaios",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200&auto=format&fit=crop&q=80",
    keywords: ["carnaval", "bloco", "camarote", "axé", "folia", "ensaio"],
    emptyHeadline: "Ainda não há blocos ou camarotes de Carnaval abertos",
    emptySubtitle:
      "Os ensaios de pré-carnaval e camarotes oficiais serão liberados em breve com cashback Moovs.",
  },
  {
    id: "Futebol",
    slug: "futebol",
    label: "Futebol",
    subtitle: "Grandes jogos e arenas lotadas",
    image:
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200&auto=format&fit=crop&q=80",
    keywords: ["futebol", "estádio", "estadio", "arena", "campeonato", "clássico", "jogo"],
    emptyHeadline: "Ainda não há partidas de Futebol com ingressos abertos",
    emptySubtitle:
      "Assim que a próxima rodada ou amistoso oficial liberar ingressos e camarotes, você recebe o alerta por aqui.",
  },
  {
    id: "Pagode",
    slug: "pagode",
    label: "Pagode & Samba",
    subtitle: "Rodas ao vivo e sunset no lago",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    keywords: ["pagode", "samba", "roda de samba", "feijoada"],
    emptyHeadline: "Ainda não há eventos de Pagode & Samba abertos",
    emptySubtitle:
      "Novas rodas de samba, feijoadas e sunsets à beira do lago estão chegando na programação.",
  },
];

export function findGenreBySlug(slug: string): GenreCategoryItem | null {
  const normalized = slug.toLowerCase().trim();
  return GENRE_CATEGORIES.find((g) => g.slug === normalized) ?? null;
}

export function filterEventsByGenre(
  events: HomeEventDTO[],
  genre: GenreCategoryItem
): HomeEventDTO[] {
  return events.filter((ev) => {
    const haystack = `${ev.category} ${ev.title} ${ev.venueName}`.toLowerCase();
    return genre.keywords.some((kw) => haystack.includes(kw));
  });
}
