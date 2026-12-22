export type TourTicketSource =
  | "MOOVA Oficial"
  | "Ticketmaster"
  | "Eventim"
  | "Sympla"
  | "BaladAPP"
  | "Ingresse";

export interface NationalTourPoster {
  id: string;
  kicker: string;
  headline: string;
  subline: string;
  dateLabel: string;
  venueLabel: string;
  cityState: string;
  image: string;
  accentClass: string;
  tagColor: string;
  sourcePlatform: TourTicketSource;
  href: string;
  isExternal: boolean;
}

export const CURATED_NATIONAL_TOURS: NationalTourPoster[] = [
  {
    id: "tour-br-lollapalooza",
    kicker: "FESTIVAL • SÃO PAULO",
    headline: "LOLLAPALOOZA BRASIL",
    subline: "Sabrina Carpenter, Lorde, Tyler The Creator & mais",
    dateLabel: "MARÇO • 3 DIAS",
    venueLabel: "Autódromo de Interlagos • SP",
    cityState: "São Paulo, SP",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-rose-700/45 via-black/35 to-[#09090D]",
    tagColor: "text-rose-300",
    sourcePlatform: "Ticketmaster",
    href: "https://www.ticketmaster.com.br/event/lollapalooza",
    isExternal: true,
  },
  {
    id: "tour-br-iron-maiden",
    kicker: "ROCK • WORLD TOUR",
    headline: "IRON MAIDEN — RUN FOR YOUR LIVES",
    subline: "Turnê Mundial em Estádios no Brasil",
    dateLabel: "TURNÊ BRASIL • SP / RJ",
    venueLabel: "Allianz Parque & Estádios",
    cityState: "São Paulo & Rio",
    image:
      "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-amber-700/45 via-black/35 to-[#09090D]",
    tagColor: "text-amber-300",
    sourcePlatform: "Eventim",
    href: "https://www.eventim.com.br/search/?searchterm=Iron+Maiden",
    isExternal: true,
  },
  {
    id: "tour-br-zeca-alcione-jorge",
    kicker: "SAMBA • ENCONTRO HISTÓRICO",
    headline: "ZECA, ALCIONE & JORGE ARAGÃO",
    subline: "O Maior Encontro do Samba em Arenas",
    dateLabel: "TURNÊ NACIONAL • BR",
    venueLabel: "RJ • SP • BSB • BH • SSA",
    cityState: "Brasil",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-emerald-700/45 via-black/35 to-[#09090D]",
    tagColor: "text-emerald-300",
    sourcePlatform: "Eventim",
    href: "https://www.eventim.com.br/search/?searchterm=Zeca+Pagodinho",
    isExternal: true,
  },
  {
    id: "tour-br-the-weeknd",
    kicker: "POP & R&B • ESTÁDIOS",
    headline: "THE WEEKND — BRASIL TOUR",
    subline: "Mega Produção em Estádios Lotados",
    dateLabel: "DATAS OFICIAIS • BR",
    venueLabel: "MorumBIS & Nilton Santos",
    cityState: "SP & RJ",
    image:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-violet-700/45 via-black/35 to-[#09090D]",
    tagColor: "text-violet-300",
    sourcePlatform: "Ticketmaster",
    href: "https://www.ticketmaster.com.br/",
    isExternal: true,
  },
  {
    id: "tour-br-liniker",
    kicker: "MPB & SOUL • TURNÊ",
    headline: "LINIKER — CAJU TOUR",
    subline: "Turnê Nacional em Teatros & Arenas",
    dateLabel: "VÁRIAS CIDADES • BR",
    venueLabel: "SP • RJ • BSB • REC • POA",
    cityState: "Brasil",
    image:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-fuchsia-700/45 via-black/35 to-[#09090D]",
    tagColor: "text-fuchsia-300",
    sourcePlatform: "Sympla",
    href: "https://www.sympla.com.br/eventos?s=Liniker",
    isExternal: true,
  },
  {
    id: "tour-br-afropunk",
    kicker: "CULTURA & MÚSICA • SALVADOR",
    headline: "AFROPUNK BRASIL",
    subline: "Gilberto Gil, Emicida & Line-up Internacional",
    dateLabel: "SALVADOR • BA",
    venueLabel: "Parque de Exposições • Salvador",
    cityState: "Salvador, BA",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-amber-600/45 via-black/35 to-[#09090D]",
    tagColor: "text-amber-300",
    sourcePlatform: "Sympla",
    href: "https://www.sympla.com.br/eventos?s=Afropunk",
    isExternal: true,
  },
  {
    id: "tour-br-sertanejo-arena",
    kicker: "SERTANEJO • TURNÊ NACIONAL",
    headline: "EMBAIXADOR & AMIGOS IN CONCERT",
    subline: "Circuito Nacional de Arenas & Rodeios",
    dateLabel: "GO • DF • MG • SP • PR",
    venueLabel: "Arenas & Parques de Exposição",
    cityState: "Brasil",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-sky-700/45 via-black/35 to-[#09090D]",
    tagColor: "text-sky-300",
    sourcePlatform: "BaladAPP",
    href: "https://baladapp.com.br/",
    isExternal: true,
  },
  {
    id: "tour-br-rock-the-mountain",
    kicker: "FESTIVAL • SERRA FLUMINENSE",
    headline: "ROCK THE MOUNTAIN",
    subline: "Jorge Ben Jor, Ivete Sangalo & +100 atrações",
    dateLabel: "2 FINAIS DE SEMANA • RJ",
    venueLabel: "Parque Municipal • Petrópolis, RJ",
    cityState: "Petrópolis, RJ",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&auto=format&fit=crop&q=80",
    accentClass: "from-lime-700/40 via-black/35 to-[#09090D]",
    tagColor: "text-lime-300",
    sourcePlatform: "Sympla",
    href: "https://www.sympla.com.br/eventos?s=Rock+the+Mountain",
    isExternal: true,
  },
];
