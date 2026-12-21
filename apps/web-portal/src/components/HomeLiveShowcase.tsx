"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  Ticket,
} from "lucide-react";
import type { HomeEventDTO } from "@/lib/home-data";
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
  Tilt3DCard,
} from "@/components/MoovaMotionPrimitives";

const FALLBACK_LIVE_IMAGE =
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&auto=format&fit=crop&q=80";

interface BentoItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  dateLabel: string;
  timeLabel: string;
  venueLabel: string;
  cityLabel: string;
  image: string;
  priceLabel: string;
  badge: string;
}

interface PosterItem {
  id: string;
  slug: string;
  kicker: string;
  headline: string;
  subline: string;
  dateLabel: string;
  venueLabel: string;
  image: string;
  accentClass: string;
  tagColor: string;
}

function formatDatePtBR(isoDate: string): { date: string; time: string } {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return { date: "Sáb, 18 Mai", time: "21h00" };
  }

  const weekday = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    timeZone: "America/Sao_Paulo",
  })
    .format(parsed)
    .replace(".", "");

  const dayMonth = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: "America/Sao_Paulo",
  })
    .format(parsed)
    .replace(".", "");

  const time = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  })
    .format(parsed)
    .replace(":", "h");

  const capitalizedWeekday =
    weekday.charAt(0).toUpperCase() + weekday.slice(1);

  return {
    date: `${capitalizedWeekday}, ${dayMonth}`,
    time,
  };
}

function formatPriceBRL(cents: number): string {
  if (!cents || cents <= 0) return "Entrada Gratuita";
  return `A partir de ${(cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  })}`;
}

const COMPLEMENT_BENTO_CARDS = [
  {
    id: "complement-arena-live",
    title: "Festival Cerrado Sound — Edição Especial",
    category: "Festival",
    dateLabel: "Sáb, 24 Mai",
    timeLabel: "17h00",
    venueLabel: "Arena BRB Mané Garrincha",
    cityLabel: "Brasília, DF",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80",
    priceLabel: "A partir de R$ 110,00",
    badge: "2º Lote",
  },
  {
    id: "complement-rock-orla",
    title: "Noite Clássicos do Rock — Acústico no Lago",
    category: "Rock",
    dateLabel: "Sex, 30 Mai",
    timeLabel: "20h30",
    venueLabel: "Orla do Lago Paranoá",
    cityLabel: "Brasília, DF",
    image:
      "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=1200&auto=format&fit=crop&q=80",
    priceLabel: "A partir de R$ 85,00",
    badge: "Lote Aberto",
  },
  {
    id: "complement-pop-tour",
    title: "Turnê Luzes da Capital — Show Completo",
    category: "Pop",
    dateLabel: "Dom, 01 Jun",
    timeLabel: "19h00",
    venueLabel: "Centro de Convenções Ulysses",
    cityLabel: "Brasília, DF",
    image:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&auto=format&fit=crop&q=80",
    priceLabel: "A partir de R$ 95,00",
    badge: "Pré-venda",
  },
  {
    id: "complement-jazz-club",
    title: "Sessão Jazz & Vinil — Edição Rooftop",
    category: "MPB & Jazz",
    dateLabel: "Qui, 05 Jun",
    timeLabel: "20h00",
    venueLabel: "Infinu 506 Sul",
    cityLabel: "Asa Sul • Brasília",
    image:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1200&auto=format&fit=crop&q=80",
    priceLabel: "A partir de R$ 60,00",
    badge: "Últimos ingressos",
  },
  {
    id: "complement-electronic-sunset",
    title: "Lago Beats — Sunset Eletrônico 360º",
    category: "Eletrônica",
    dateLabel: "Sáb, 07 Jun",
    timeLabel: "16h00",
    venueLabel: "Setor de Clubes Sul",
    cityLabel: "Brasília, DF",
    image:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80",
    priceLabel: "A partir de R$ 90,00",
    badge: "1º Lote",
  },
];

function buildBentoItems(events: HomeEventDTO[]): BentoItem[] {
  const realSlugs =
    events.length > 0
      ? events.map((e) => e.slug)
      : ["eclipse-techno-setor-de-clubes"];

  const mapped: BentoItem[] = events.slice(0, 5).map((ev) => {
    const { date, time } = formatDatePtBR(ev.startAt);
    return {
      id: ev.id,
      title: ev.title,
      slug: ev.slug,
      category: ev.category,
      dateLabel: date,
      timeLabel: time,
      venueLabel: ev.venueName,
      cityLabel: ev.neighborhood ? `${ev.neighborhood}, BSB` : "Brasília, DF",
      image: ev.coverImageUrl ?? FALLBACK_LIVE_IMAGE,
      priceLabel: formatPriceBRL(ev.minPriceCents),
      badge: ev.batchBadge || "Lote Aberto",
    };
  });

  let compIdx = 0;
  while (mapped.length < 5 && compIdx < COMPLEMENT_BENTO_CARDS.length) {
    const comp = COMPLEMENT_BENTO_CARDS[compIdx];
    const targetSlug = realSlugs[compIdx % realSlugs.length];
    mapped.push({
      ...comp,
      slug: targetSlug,
    });
    compIdx += 1;
  }

  return mapped;
}

export function LiveBentoShowcase({
  events,
  isEditorial,
  onViewAll,
}: {
  events: HomeEventDTO[];
  isEditorial: boolean;
  onViewAll?: () => void;
}) {
  const items = buildBentoItems(events);
  const heroItem = items[0];
  const secondaryItems = items.slice(1, 5);

  if (!heroItem) return null;

  return (
    <section className="space-y-5">
      {/* Cabeçalho da Seção */}
      <RevealSection className="flex items-end justify-between gap-4">
        <div>
          <p
            className={`text-xs font-extrabold uppercase tracking-[0.2em] inline-flex items-center gap-1.5 ${
              isEditorial ? "text-amber-600" : "text-lime-400"
            }`}
          >
            EM DESTAQUE
          </p>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight mt-1 leading-tight">
            A vida é melhor ao vivo
          </h2>
        </div>

        {onViewAll ? (
          <button
            type="button"
            onClick={onViewAll}
            className={`group inline-flex items-center gap-1.5 text-xs sm:text-sm font-black transition-colors shrink-0 cursor-pointer ${
              isEditorial
                ? "text-violet-600 hover:text-violet-800"
                : "text-lime-300 hover:text-lime-200"
            }`}
          >
            <span>Ver todos</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        ) : (
          <Link
            href="/cidades/brasilia"
            className={`group inline-flex items-center gap-1.5 text-xs sm:text-sm font-black transition-colors shrink-0 ${
              isEditorial
                ? "text-violet-600 hover:text-violet-800"
                : "text-lime-300 hover:text-lime-200"
            }`}
          >
            <span>Ver todos</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </RevealSection>

      {/* Grid Assimétrico 12 Colunas (5 Esquerda + 7 Direita 2x2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Card Vertical Principal (100% altura) */}
        <RevealSection className="lg:col-span-5 flex" delay={0.05}>
          <Tilt3DCard maxTilt={4} className="w-full flex rounded-[2rem]">
            <Link
              href={`/eventos/${heroItem.slug}`}
              className={`group relative w-full h-full min-h-[420px] rounded-[2rem] overflow-hidden border flex flex-col justify-between p-6 sm:p-7 ${
                isEditorial
                  ? "border-[#E7E5E0] shadow-lg hover:shadow-2xl"
                  : "border-white/10 shadow-2xl hover:border-violet-400/40"
              } transition-all duration-300`}
            >
              {/* Imagem Full-Bleed */}
              <img
                src={heroItem.image}
                alt={heroItem.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />
              {/* Gradiente Escuro na Base */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/55 to-black/15" />

              {/* Badges no Topo */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-black/55 backdrop-blur-md text-white border border-white/20">
                  <Ticket className="w-3.5 h-3.5 text-lime-300" />
                  {heroItem.category}
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-violet-600/90 backdrop-blur-md text-white shadow-md">
                  {heroItem.badge}
                </span>
              </div>

              {/* Conteúdo Inferior */}
              <div className="relative z-10 space-y-4 mt-auto pt-24 text-white">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-amber-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {heroItem.dateLabel} • {heroItem.timeLabel}
                  </span>
                  <span className="text-white/40">•</span>
                  <span className="inline-flex items-center gap-1 text-zinc-200">
                    <MapPin className="w-3.5 h-3.5 text-violet-400" />
                    {heroItem.cityLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-[1.08] drop-shadow-sm">
                    {heroItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-300 font-medium line-clamp-1">
                    {heroItem.venueLabel}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-bold text-zinc-200">
                    {heroItem.priceLabel}
                  </span>
                  <span className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 text-white shadow-lg shadow-violet-600/30 group-hover:brightness-110 transition-all">
                    <span>Comprar</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          </Tilt3DCard>
        </RevealSection>

        {/* Grid 2x2 à Direita */}
        <StaggerContainer className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {secondaryItems.map((item) => (
            <StaggerItem key={item.id} className="flex">
              <Link
                href={`/eventos/${item.slug}`}
                className={`group w-full rounded-3xl overflow-hidden border flex flex-col hover:-translate-y-1 transition-all duration-300 ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0] shadow-sm hover:shadow-xl hover:border-violet-300"
                    : "bg-[#141418] border-white/10 hover:border-violet-500/40 shadow-lg"
                }`}
              >
                {/* Foto 16:9 Arredondada no Topo */}
                <div className="p-2.5 pb-0">
                  <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-zinc-900">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-black/60 backdrop-blur-md text-white border border-white/15">
                      {item.category}
                    </span>
                  </div>
                </div>

                {/* Corpo Limpo do Card */}
                <div className="p-4 pt-3.5 flex flex-col justify-between gap-2.5 flex-1">
                  <div className="space-y-1.5">
                    <p
                      className={`text-xs font-extrabold tracking-wide ${
                        isEditorial ? "text-amber-600" : "text-violet-400"
                      }`}
                    >
                      {item.dateLabel} • {item.timeLabel}
                    </p>
                    <h3
                      className={`font-black text-base leading-snug line-clamp-2 transition-colors ${
                        isEditorial
                          ? "text-[#141416] group-hover:text-violet-700"
                          : "text-white group-hover:text-lime-300"
                      }`}
                    >
                      {item.title}
                    </h3>
                  </div>

                  <div
                    className={`flex items-center justify-between gap-2 pt-2 border-t text-xs ${
                      isEditorial
                        ? "border-zinc-100 text-zinc-500"
                        : "border-white/5 text-zinc-400"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isEditorial ? "text-violet-500" : "text-amber-400"
                        }`}
                      />
                      <span className="truncate">
                        {item.venueLabel} • {item.cityLabel}
                      </span>
                    </span>
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

const POSTER_TEMPLATES: Omit<PosterItem, "slug">[] = [
  {
    id: "poster-eclipse",
    kicker: "OPEN AIR TOUR 2026",
    headline: "ECLIPSE",
    subline: "Melodic Techno • 12h Non-Stop",
    dateLabel: "SEX • 22H00",
    venueLabel: "Orla Club • Brasília",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&auto=format&fit=crop&q=80",
    accentClass: "from-violet-700/40 via-black/35 to-[#09090D]",
    tagColor: "text-lime-300",
  },
  {
    id: "poster-sunset-lago",
    kicker: "EDIÇÃO ESPECIAL 360º",
    headline: "SUNSET DO LAGO",
    subline: "Pagode & Sertanejo no Pôr do Sol",
    dateLabel: "SÁB • 16H00",
    venueLabel: "Pontão do Lago Sul",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&auto=format&fit=crop&q=80",
    accentClass: "from-amber-600/40 via-black/35 to-[#09090D]",
    tagColor: "text-amber-300",
  },
  {
    id: "poster-auto-compadecida",
    kicker: "TEMPORADA PREMIADA",
    headline: "O AUTO DA COMPADECIDA",
    subline: "Trilha Ao Vivo • Teatro I",
    dateLabel: "DOM • 19H00",
    venueLabel: "CCBB Brasília",
    image:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&auto=format&fit=crop&q=80",
    accentClass: "from-rose-700/40 via-black/35 to-[#09090D]",
    tagColor: "text-rose-300",
  },
  {
    id: "poster-standup-405",
    kicker: "NOITE DE COMÉDIA",
    headline: "CLUBE DA 405 SUL",
    subline: "Elenco Nacional • Drinks Autorais",
    dateLabel: "QUI • 20H30",
    venueLabel: "Beco Comedy Club",
    image:
      "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800&auto=format&fit=crop&q=80",
    accentClass: "from-fuchsia-700/40 via-black/35 to-[#09090D]",
    tagColor: "text-fuchsia-300",
  },
  {
    id: "poster-rock-capital",
    kicker: "CAPITAL ROCK FEST",
    headline: "SOM DA TORRE",
    subline: "Bandas Ao Vivo • Arena Aberta",
    dateLabel: "SÁB • 18H00",
    venueLabel: "Eixo Monumental • BSB",
    image:
      "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&auto=format&fit=crop&q=80",
    accentClass: "from-sky-700/40 via-black/35 to-[#09090D]",
    tagColor: "text-sky-300",
  },
  {
    id: "poster-noite-pop",
    kicker: "WORLD TOUR BRASÍLIA",
    headline: "NEON PULSE",
    subline: "Show Completo • Setor Premium",
    dateLabel: "SEX • 21H00",
    venueLabel: "Arena BRB • Brasília",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&auto=format&fit=crop&q=80",
    accentClass: "from-emerald-700/40 via-black/35 to-[#09090D]",
    tagColor: "text-emerald-300",
  },
];

function buildPosters(events: HomeEventDTO[]): PosterItem[] {
  const realSlugs =
    events.length > 0
      ? events.map((e) => e.slug)
      : ["eclipse-techno-setor-de-clubes"];

  const accentPalette = [
    {
      accentClass: "from-violet-700/40 via-black/35 to-[#09090D]",
      tagColor: "text-lime-300",
    },
    {
      accentClass: "from-amber-600/40 via-black/35 to-[#09090D]",
      tagColor: "text-amber-300",
    },
    {
      accentClass: "from-rose-700/40 via-black/35 to-[#09090D]",
      tagColor: "text-rose-300",
    },
    {
      accentClass: "from-fuchsia-700/40 via-black/35 to-[#09090D]",
      tagColor: "text-fuchsia-300",
    },
  ];

  const fromEvents: PosterItem[] = events.slice(0, 6).map((ev, idx) => {
    const { date, time } = formatDatePtBR(ev.startAt);
    const palette = accentPalette[idx % accentPalette.length];
    return {
      id: `poster-ev-${ev.id}`,
      slug: ev.slug,
      kicker: `${ev.category.toUpperCase()} • TURNÊ OFICIAL`,
      headline: ev.title,
      subline: ev.batchBadge || "Ingressos disponíveis",
      dateLabel: `${date.toUpperCase()} • ${time.toUpperCase()}`,
      venueLabel: ev.venueName,
      image: ev.coverImageUrl ?? FALLBACK_LIVE_IMAGE,
      accentClass: palette.accentClass,
      tagColor: palette.tagColor,
    };
  });

  if (fromEvents.length >= 6) return fromEvents;

  const extraPosters: PosterItem[] = POSTER_TEMPLATES.slice(
    fromEvents.length
  ).map((tpl, idx) => ({
    ...tpl,
    slug: realSlugs[(fromEvents.length + idx) % realSlugs.length],
  }));

  return [...fromEvents, ...extraPosters];
}

export function FeaturedPostersCarousel({
  events,
  isEditorial,
}: {
  events: HomeEventDTO[];
  isEditorial: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const posters = buildPosters(events);

  function scrollByCard(dir: -1 | 1) {
    scrollRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  }

  return (
    <RevealSection>
      <section className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[0.22em]">
            <span className="inline-block w-6 h-[3px] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
            <span className={isEditorial ? "text-violet-700" : "text-violet-400"}>
              EM DESTAQUE
            </span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
            Cartazes de Turnês &amp; Shows
          </h2>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Cartazes anteriores"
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
            onClick={() => scrollByCard(1)}
            aria-label="Próximos cartazes"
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

      {/* Área do Carrossel com Setas Flutuantes Circulares */}
      <div className="relative group/carousel">
        {/* Seta Flutuante Esquerda */}
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label="Rolar cartazes para esquerda"
          className={`hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full items-center justify-center border shadow-xl transition-all hover:scale-105 cursor-pointer ${
            isEditorial
              ? "bg-white/95 border-zinc-200 text-[#141416] hover:bg-white"
              : "bg-[#141418]/95 border-white/20 text-white hover:bg-black"
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Seta Flutuante Direita */}
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label="Rolar cartazes para direita"
          className={`hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full items-center justify-center border shadow-xl transition-all hover:scale-105 cursor-pointer ${
            isEditorial
              ? "bg-white/95 border-zinc-200 text-[#141416] hover:bg-white"
              : "bg-[#141418]/95 border-white/20 text-white hover:bg-black"
          }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Faixa Horizontal de Posters 2:3 */}
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto scroll-smooth pb-3 pt-1 px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {posters.map((poster) => (
            <motion.div
              key={poster.id}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.25 }}
              className="shrink-0"
            >
              <Tilt3DCard maxTilt={6} className="rounded-3xl">
                <Link
                  href={`/eventos/${poster.slug}`}
                  className={`group relative block w-[240px] sm:w-[252px] aspect-[2/3] rounded-3xl overflow-hidden border transition-all duration-300 ${
                    isEditorial
                      ? "border-[#E7E5E0] shadow-md hover:shadow-2xl"
                      : "border-white/10 hover:border-violet-400/50 shadow-2xl"
                  }`}
                >
                  {/* Arte Fotográfica do Cartaz */}
                  <img
                    src={poster.image}
                    alt={poster.headline}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Overlay Editorial de Cartaz */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-b ${poster.accentClass}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/25" />

                  {/* Estrutura Interna do Cartaz */}
                  <div className="relative z-10 h-full p-5 flex flex-col justify-between text-white">
                    {/* Topo: Kicker de Turnê */}
                    <div className="space-y-1">
                      <span
                        className={`inline-block text-[10px] font-black uppercase tracking-[0.22em] ${poster.tagColor}`}
                      >
                        {poster.kicker}
                      </span>
                      <div className="w-8 h-[2px] bg-white/40 rounded-full" />
                    </div>

                    {/* Base: Tipografia Forte de Turnê + Data/Local + Botão */}
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight leading-[1.02] line-clamp-3 drop-shadow-md">
                          {poster.headline}
                        </h3>
                        <p className="text-[11px] font-semibold text-white/75 line-clamp-1">
                          {poster.subline}
                        </p>
                      </div>

                      <div className="space-y-0.5 text-[11px] font-bold text-zinc-200 border-t border-white/15 pt-2.5">
                        <p className={`tracking-wider ${poster.tagColor}`}>
                          {poster.dateLabel}
                        </p>
                        <p className="truncate text-white/80 font-medium">
                          {poster.venueLabel}
                        </p>
                      </div>

                      <div className="pt-0.5">
                        <span className="inline-flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-[0.14em] bg-white/15 backdrop-blur-md border border-white/25 text-white group-hover:bg-white group-hover:text-[#0A0A0C] transition-all">
                          <span>PRÓXIMOS SHOWS</span>
                          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
    </RevealSection>
  );
}
