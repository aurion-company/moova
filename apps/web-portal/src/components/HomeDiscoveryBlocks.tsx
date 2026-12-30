"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowUpRight, Sparkles } from "lucide-react";
import {
  NumberTicker,
  RevealSection,
  StaggerContainer,
  StaggerItem,
  Tilt3DCard,
} from "@/components/MoovaMotionPrimitives";

import { GENRE_CATEGORIES } from "@/lib/genres-data";
import {
  GENRE_COPY_I18N,
  THEME_LABELS_I18N,
  useMoovaLang,
  type LangCode,
} from "@/lib/i18n";

export function GenreCategoriesGrid({
  isEditorial,
  activeGenre,
  onSelectCategory,
}: {
  isEditorial: boolean;
  activeGenre?: string | null;
  onSelectCategory: (genre: string) => void;
}) {
  const lang = useMoovaLang();
  return (
    <section className="space-y-5">
      <RevealSection className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            {lang === "en"
              ? "Categories"
              : lang === "es"
                ? "Categorías"
                : "Categorias"}
          </h2>
          <p
            className={`text-sm mt-1 ${
              isEditorial ? "text-zinc-500" : "text-zinc-400"
            }`}
          >
            {lang === "en"
              ? "Explore popular categories"
              : lang === "es"
                ? "Explora categorías populares"
                : "Explore categorias populares"}
          </p>
        </div>
        {activeGenre && (
          <button
            type="button"
            onClick={() => onSelectCategory("")}
            className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
              isEditorial
                ? "bg-white border-zinc-200 text-zinc-700 hover:border-violet-500 hover:text-violet-600"
                : "bg-white/5 border-white/15 text-zinc-200 hover:border-violet-400"
            }`}
          >
            {lang === "en"
              ? `Clear filter: ${activeGenre} ×`
              : lang === "es"
                ? `Limpiar filtro: ${activeGenre} ×`
                : `Limpar filtro: ${activeGenre} ×`}
          </button>
        )}
      </RevealSection>

      <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {GENRE_CATEGORIES.map((genre) => {
          const isSelected = activeGenre === genre.id;
          const localizedLabel =
            THEME_LABELS_I18N[lang]?.[genre.slug] ?? genre.label;
          const localizedSubtitle =
            lang === "pt-BR"
              ? genre.subtitle
              : GENRE_COPY_I18N[lang]?.[genre.slug]?.subtitle ?? genre.subtitle;
          return (
            <StaggerItem key={genre.id}>
              <Tilt3DCard
                maxTilt={4}
                className="rounded-2xl"
              >
                <Link
                  href={`/temas/${genre.slug}`}
                  className={`group relative block w-full overflow-hidden rounded-2xl h-24 sm:h-28 text-left cursor-pointer border transition-all duration-300 ${
                    isSelected
                      ? "ring-2 ring-violet-500 border-violet-500 shadow-lg shadow-violet-600/20"
                      : isEditorial
                        ? "border-[#E7E5E0] shadow-sm hover:shadow-xl"
                        : "border-white/10 hover:border-white/25 shadow-lg"
                  }`}
                >
                  <img
                    src={genre.image}
                    alt={localizedLabel}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 group-hover:from-black/80 transition-colors" />

                  {isSelected && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-violet-600 text-white shadow-md">
                      <Sparkles className="w-3 h-3" />{" "}
                      {lang === "en" ? "Active" : lang === "es" ? "Activo" : "Ativo"}
                    </span>
                  )}

                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5 flex flex-col justify-end">
                    <span className="text-white font-black text-base sm:text-lg tracking-tight leading-none drop-shadow-sm">
                      {localizedLabel}
                    </span>
                    <span className="text-[10.5px] text-white/75 font-medium mt-1 line-clamp-1">
                      {localizedSubtitle}
                    </span>
                  </div>
                </Link>
              </Tilt3DCard>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </section>
  );
}

interface SportHighlightItem {
  id: string;
  title: string;
  emblemTop: string;
  emblemMain: string;
  venue: string;
  href: string;
  image: string;
  accent: string;
}

const UPCOMING_SPORTS: SportHighlightItem[] = [
  {
    id: "tenis-beach",
    title: "Tênis & Beach Tennis (ATP/WTA)",
    emblemTop: "OPEN BSB",
    emblemMain: "ATP • WTA",
    venue: "Pontão & Clubes do Lago",
    href: "/eventos/eclipse-open-air-bsb",
    image:
      "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=900&auto=format&fit=crop&q=80",
    accent: "from-amber-500/35 via-black/45 to-black/85",
  },
  {
    id: "stock-car-motogp",
    title: "Stock Car & MotoGP",
    emblemTop: "VELOCIDADE",
    emblemMain: "GP BRASIL",
    venue: "Autódromo Internacional BSB",
    href: "/eventos/eclipse-open-air-bsb",
    image:
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=900&auto=format&fit=crop&q=80",
    accent: "from-rose-600/35 via-black/45 to-black/85",
  },
  {
    id: "corridas-rua-bsb",
    title: "Corridas de Rua BSB",
    emblemTop: "21K • 10K • 5K",
    emblemMain: "RUN BSB",
    venue: "Eixo Monumental & Orla",
    href: "/eventos/eclipse-open-air-bsb",
    image:
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=900&auto=format&fit=crop&q=80",
    accent: "from-sky-500/35 via-black/45 to-black/85",
  },
  {
    id: "ufc-lutas",
    title: "UFC & Lutas",
    emblemTop: "FIGHT NIGHT",
    emblemMain: "OCTAGON",
    venue: "Ginásio Nilson Nelson • BSB",
    href: "/eventos/eclipse-open-air-bsb",
    image:
      "https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=900&auto=format&fit=crop&q=80",
    accent: "from-violet-600/35 via-black/45 to-black/85",
  },
];

const SPORTS_I18N: Record<
  LangCode,
  {
    eyebrow: string;
    heading: string;
    badge: string;
    prevAria: string;
    nextAria: string;
    items: Record<
      string,
      { title: string; emblemTop: string; emblemMain: string; venue: string }
    >;
  }
> = {
  "pt-BR": {
    eyebrow: "Arenas, Estádios & Torneios",
    heading: "Esportes que vêm aí",
    badge: "Eventos",
    prevAria: "Esportes anteriores",
    nextAria: "Próximos esportes",
    items: {
      "tenis-beach": {
        title: "Tênis & Beach Tennis (ATP/WTA)",
        emblemTop: "OPEN BSB",
        emblemMain: "ATP • WTA",
        venue: "Pontão & Clubes do Lago",
      },
      "stock-car-motogp": {
        title: "Stock Car & MotoGP",
        emblemTop: "VELOCIDADE",
        emblemMain: "GP BRASIL",
        venue: "Autódromo Internacional BSB",
      },
      "corridas-rua-bsb": {
        title: "Corridas de Rua BSB",
        emblemTop: "21K • 10K • 5K",
        emblemMain: "RUN BSB",
        venue: "Eixo Monumental & Orla",
      },
      "ufc-lutas": {
        title: "UFC & Lutas",
        emblemTop: "FIGHT NIGHT",
        emblemMain: "OCTAGON",
        venue: "Ginásio Nilson Nelson • BSB",
      },
    },
  },
  en: {
    eyebrow: "Arenas, Stadiums & Tournaments",
    heading: "Upcoming Sports",
    badge: "Events",
    prevAria: "Previous sports",
    nextAria: "Next sports",
    items: {
      "tenis-beach": {
        title: "Tennis & Beach Tennis (ATP/WTA)",
        emblemTop: "OPEN BSB",
        emblemMain: "ATP • WTA",
        venue: "Pontão & Lakeside Clubs",
      },
      "stock-car-motogp": {
        title: "Stock Car & MotoGP",
        emblemTop: "MOTORSPORT",
        emblemMain: "BRAZIL GP",
        venue: "Brasília International Circuit",
      },
      "corridas-rua-bsb": {
        title: "BSB Street Marathons",
        emblemTop: "21K • 10K • 5K",
        emblemMain: "RUN BSB",
        venue: "Monumental Axis & Waterfront",
      },
      "ufc-lutas": {
        title: "UFC & Combat Sports",
        emblemTop: "FIGHT NIGHT",
        emblemMain: "OCTAGON",
        venue: "Nilson Nelson Arena • BSB",
      },
    },
  },
  es: {
    eyebrow: "Arenas, Estadios y Torneos",
    heading: "Deportes que se vienen",
    badge: "Eventos",
    prevAria: "Deportes anteriores",
    nextAria: "Próximos deportes",
    items: {
      "tenis-beach": {
        title: "Tenis y Beach Tennis (ATP/WTA)",
        emblemTop: "OPEN BSB",
        emblemMain: "ATP • WTA",
        venue: "Pontão y Clubes del Lago",
      },
      "stock-car-motogp": {
        title: "Stock Car y MotoGP",
        emblemTop: "VELOCIDAD",
        emblemMain: "GP BRASIL",
        venue: "Autódromo Internacional BSB",
      },
      "corridas-rua-bsb": {
        title: "Carreras de Calle BSB",
        emblemTop: "21K • 10K • 5K",
        emblemMain: "RUN BSB",
        venue: "Eje Monumental y Orla",
      },
      "ufc-lutas": {
        title: "UFC y Deportes de Combate",
        emblemTop: "FIGHT NIGHT",
        emblemMain: "OCTAGON",
        venue: "Gimnasio Nilson Nelson • BSB",
      },
    },
  },
};

export function UpcomingSportsCarousel({
  isEditorial,
  onSelectSport,
}: {
  isEditorial: boolean;
  onSelectSport?: (sportTitle: string) => void;
}) {
  const lang = useMoovaLang();
  const st = SPORTS_I18N[lang];
  const scrollRef = useRef<HTMLDivElement | null>(null);

  function handleScroll(dir: -1 | 1) {
    scrollRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  }

  return (
    <RevealSection>
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-500">
              {st.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
              {st.heading}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleScroll(-1)}
              aria-label={st.prevAria}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isEditorial
                  ? "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 shadow-xs"
                  : "bg-[#141418] border-white/15 text-zinc-200 hover:border-white/35"
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll(1)}
              aria-label={st.nextAria}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isEditorial
                  ? "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400 shadow-xs"
                  : "bg-[#141418] border-white/15 text-zinc-200 hover:border-white/35"
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto scroll-smooth pb-2 pt-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {UPCOMING_SPORTS.map((sport) => {
            const copy = st.items[sport.id] ?? sport;
            return (
              <Link
                key={sport.id}
                href={sport.href}
                onClick={() => onSelectSport?.(copy.title)}
                className={`group relative shrink-0 w-[285px] sm:w-[335px] lg:w-[360px] h-[230px] sm:h-[250px] rounded-3xl overflow-hidden border hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between p-5 ${
                  isEditorial
                    ? "border-[#E7E5E0] shadow-md hover:shadow-2xl"
                    : "border-white/10 hover:border-white/30 shadow-xl"
                }`}
              >
                <img
                  src={sport.image}
                  alt={copy.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-b ${sport.accent}`}
                />

                {/* Topo: Badge Eventos */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold bg-black/55 backdrop-blur-md text-white border border-white/20">
                    {st.badge}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md text-white flex items-center justify-center opacity-80 group-hover:opacity-100 group-hover:bg-white group-hover:text-[#0A0A0C] transition-all">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                {/* Emblema Central Forte */}
                <div className="relative z-10 text-center select-none my-auto transition-transform duration-500 ease-out group-hover:scale-110">
                  <p className="text-[10px] font-black uppercase tracking-[0.28em] text-white/80">
                    {copy.emblemTop}
                  </p>
                  <p className="text-3xl sm:text-4xl font-black italic tracking-tighter text-white drop-shadow-md leading-none mt-1">
                    {copy.emblemMain}
                  </p>
                </div>

                {/* Rodapé do Card */}
                <div className="relative z-10 space-y-0.5">
                  <h3 className="text-white font-black text-base sm:text-lg leading-tight truncate">
                    {copy.title}
                  </h3>
                  <p className="text-[11px] text-white/75 font-medium truncate">
                    {copy.venue}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </RevealSection>
  );
}

interface PartnerItem {
  name: string;
  city: string;
  href: string;
  avatar: string;
  monogram: string;
}

const AUTHORITY_BADGES = [
  "ARENA BRB",
  "ORLA CLUB",
  "PONTÃO BSB",
  "CCBB TEATRO",
  "ECLIPSE",
  "BECO COMEDY",
  "NA PRAIA",
  "INFINU",
];

const PARTNERS_ROW_1: PartnerItem[] = [
  {
    name: "Eclipse Produções",
    city: "Brasília",
    href: "/p/eclipse-producoes",
    avatar:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=240&auto=format&fit=crop&q=80",
    monogram: "EC",
  },
  {
    name: "Pontão Eventos",
    city: "Lago Sul",
    href: "/p/pontao-eventos",
    avatar:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=240&auto=format&fit=crop&q=80",
    monogram: "PE",
  },
  {
    name: "Club BSB",
    city: "Setor de Clubes",
    href: "/p/club-bsb",
    avatar:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=240&auto=format&fit=crop&q=80",
    monogram: "CB",
  },
  {
    name: "Orla Club",
    city: "Brasília",
    href: "/p/orla-club",
    avatar:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=240&auto=format&fit=crop&q=80",
    monogram: "OC",
  },
  {
    name: "Beco Comedy",
    city: "Asa Sul",
    href: "/p/beco-comedy",
    avatar:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=240&auto=format&fit=crop&q=80",
    monogram: "BC",
  },
  {
    name: "Arena BRB Live",
    city: "Eixo Monumental",
    href: "/p/arena-brb",
    avatar:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=240&auto=format&fit=crop&q=80",
    monogram: "AB",
  },
  {
    name: "CCBB Cultura",
    city: "Brasília",
    href: "/p/ccbb-cultura",
    avatar:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=240&auto=format&fit=crop&q=80",
    monogram: "CC",
  },
];

const PARTNERS_ROW_2: PartnerItem[] = [
  {
    name: "Sunset Lago",
    city: "Lago Paranoá",
    href: "/p/sunset-lago",
    avatar:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=240&auto=format&fit=crop&q=80",
    monogram: "SL",
  },
  {
    name: "Infinu Comunidade",
    city: "506 Sul",
    href: "/p/infinu-comunidade",
    avatar:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=240&auto=format&fit=crop&q=80",
    monogram: "IN",
  },
  {
    name: "Fora do Eixo",
    city: "SAAN • BSB",
    href: "/p/fora-do-eixo",
    avatar:
      "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=240&auto=format&fit=crop&q=80",
    monogram: "FE",
  },
  {
    name: "Na Praia Festival",
    city: "Setor de Clubes",
    href: "/p/na-praia",
    avatar:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=240&auto=format&fit=crop&q=80",
    monogram: "NP",
  },
  {
    name: "Sinfônica BSB",
    city: "Teatro Nacional",
    href: "/p/sinfonica-bsb",
    avatar:
      "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=240&auto=format&fit=crop&q=80",
    monogram: "SB",
  },
  {
    name: "Mambo Rooftop",
    city: "Asa Norte",
    href: "/p/mambo-rooftop",
    avatar:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=240&auto=format&fit=crop&q=80",
    monogram: "MR",
  },
  {
    name: "Parque Live",
    city: "Parque da Cidade",
    href: "/p/parque-live",
    avatar:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=240&auto=format&fit=crop&q=80",
    monogram: "PL",
  },
];

export function PartnersMarqueeBand({
  isEditorial,
  totalProducers = 127,
}: {
  isEditorial: boolean;
  totalProducers?: number;
}) {
  const lang = useMoovaLang();
  const showExactCount = totalProducers > 127;
  const tickerPrefix =
    lang === "en" ? "Over " : lang === "es" ? "Más de " : "Mais de ";
  const tickerSuffix =
    lang === "en" ? " partners" : lang === "es" ? " socios" : " parceiros";
  const partnerSub =
    lang === "en"
      ? "Producers, venues, and festivals that trust MOOVA"
      : lang === "es"
        ? "Productores, salas de conciertos y festivales que confían en MOOVA"
        : "Produtores, casas de shows e festivais que confiam na MOOVA";
  const becomePartnerLabel =
    lang === "en"
      ? "Become a partner"
      : lang === "es"
        ? "Sé un socio"
        : "Seja um parceiro";
  return (
    <section
      className={`rounded-[2rem] border overflow-hidden py-8 sm:py-10 space-y-7 transition-colors ${
        isEditorial
          ? "bg-white border-[#E7E5E0] shadow-sm"
          : "bg-[#121216] border-white/10"
      }`}
    >
      <style>{`
        @keyframes moova-marquee-left {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes moova-marquee-right {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        .moova-marquee-track-left {
          animation: moova-marquee-left 36s linear infinite;
        }
        .moova-marquee-track-right {
          animation: moova-marquee-right 40s linear infinite;
        }
        .moova-marquee-row:hover .moova-marquee-track-left,
        .moova-marquee-row:hover .moova-marquee-track-right {
          animation-play-state: paused;
        }
      `}</style>

      {/* Faixa de autoridade compacta */}
      <div className="px-6 sm:px-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight tabular-nums">
              {showExactCount ? (
                <NumberTicker value={totalProducers} suffix={tickerSuffix} />
              ) : (
                <NumberTicker value={127} prefix={tickerPrefix} suffix={tickerSuffix} />
              )}
            </h2>
            <p
              className={`text-xs sm:text-sm mt-0.5 ${
                isEditorial ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              {partnerSub}
            </p>
          </div>
          <Link
            href="/para-produtores"
            className={`inline-flex items-center gap-1 text-xs sm:text-sm font-black transition-colors ${
              isEditorial
                ? "text-violet-600 hover:text-violet-800"
                : "text-lime-300 hover:text-lime-200"
            }`}
          >
            <span>{becomePartnerLabel}</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Badges minimalistas monocromáticos */}
        <div className="flex flex-wrap items-center gap-2">
          {AUTHORITY_BADGES.map((badge) => (
            <span
              key={badge}
              className={`px-3 py-1 rounded-full text-[10px] font-black tracking-[0.16em] uppercase border ${
                isEditorial
                  ? "bg-[#FAF9F6] border-zinc-200 text-zinc-500"
                  : "bg-white/[0.03] border-white/10 text-zinc-400"
              }`}
            >
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* Carrossel Duplo Infinito */}
      <div className="relative space-y-3.5">
        {/* Fade lateral esquerdo e direito */}
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 z-10 bg-gradient-to-r ${
            isEditorial
              ? "from-white to-transparent"
              : "from-[#121216] to-transparent"
          }`}
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 z-10 bg-gradient-to-l ${
            isEditorial
              ? "from-white to-transparent"
              : "from-[#121216] to-transparent"
          }`}
        />

        {/* Fileira 1 */}
        <div className="moova-marquee-row overflow-hidden py-1">
          <div className="moova-marquee-track-left flex w-max gap-3.5 sm:gap-4 px-2">
            {[...PARTNERS_ROW_1, ...PARTNERS_ROW_1].map((partner, idx) => (
              <div
                key={`r1-${partner.name}-${idx}`}
                className={`group flex items-center gap-3 pr-4 pl-2 py-2 rounded-full border transition-all duration-300 hover:scale-[1.03] shrink-0 ${
                  isEditorial
                    ? "bg-[#FAF9F6] border-[#E7E5E0] hover:border-violet-500 hover:bg-white shadow-xs"
                    : "bg-[#18181E] border-white/10 hover:border-violet-400/60 hover:bg-[#1E1E26]"
                }`}
              >
                <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 ring-2 ring-violet-500/35 group-hover:ring-violet-400 group-hover:scale-110 transition-all duration-300">
                  <img
                    src={partner.avatar}
                    alt={partner.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-xs sm:text-sm font-bold whitespace-nowrap group-hover:text-violet-500 transition-colors">
                    {partner.name}
                  </p>
                  <p
                    className={`text-[10px] whitespace-nowrap ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {partner.city}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fileira 2 */}
        <div className="moova-marquee-row overflow-hidden py-1">
          <div className="moova-marquee-track-right flex w-max gap-3.5 sm:gap-4 px-2">
            {[...PARTNERS_ROW_2, ...PARTNERS_ROW_2].map((partner, idx) => (
              <div
                key={`r2-${partner.name}-${idx}`}
                className={`group flex items-center gap-3 pr-4 pl-2 py-2 rounded-full border transition-all duration-300 hover:scale-[1.03] shrink-0 ${
                  isEditorial
                    ? "bg-[#FAF9F6] border-[#E7E5E0] hover:border-amber-500 hover:bg-white shadow-xs"
                    : "bg-[#18181E] border-white/10 hover:border-amber-400/60 hover:bg-[#1E1E26]"
                }`}
              >
                <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 ring-2 ring-amber-500/35 group-hover:ring-amber-400 group-hover:scale-110 transition-all duration-300">
                  <img
                    src={partner.avatar}
                    alt={partner.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="leading-tight">
                  <p className="text-xs sm:text-sm font-bold whitespace-nowrap group-hover:text-amber-500 transition-colors">
                    {partner.name}
                  </p>
                  <p
                    className={`text-[10px] whitespace-nowrap ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {partner.city}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
