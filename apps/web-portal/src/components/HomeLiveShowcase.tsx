"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  MapPin,
  Sparkles,
  Ticket,
} from "lucide-react";
import type { HomeEventDTO } from "@/lib/home-data";
import { useMoovaLang, type LangCode } from "@/lib/i18n";
import {
  CURATED_NATIONAL_TOURS,
  type NationalTourPoster,
  type TourTicketSource,
} from "@/lib/national-tours-data";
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
  href: string;
  isExternal?: boolean;
  sourcePlatform: TourTicketSource;
  kicker: string;
  headline: string;
  subline: string;
  dateLabel: string;
  venueLabel: string;
  image: string;
  accentClass: string;
  tagColor: string;
}

function formatDateLocalized(
  isoDate: string,
  lang: LangCode = "pt-BR"
): { date: string; time: string } {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return lang === "en"
      ? { date: "Sat, May 18", time: "9:00 PM" }
      : lang === "es"
        ? { date: "Sáb, 18 may", time: "21:00" }
        : { date: "Sáb, 18 Mai", time: "21h00" };
  }

  const locale = lang === "en" ? "en-US" : lang === "es" ? "es-ES" : "pt-BR";

  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "America/Sao_Paulo",
  })
    .format(parsed)
    .replace(".", "");

  const dayMonth = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    timeZone: "America/Sao_Paulo",
  })
    .format(parsed)
    .replace(".", "");

  const rawTime = new Intl.DateTimeFormat(locale, {
    hour: lang === "en" ? "numeric" : "2-digit",
    minute: "2-digit",
    hour12: lang === "en",
    timeZone: "America/Sao_Paulo",
  }).format(parsed);

  const time = lang === "pt-BR" ? rawTime.replace(":", "h") : rawTime;

  const capitalizedWeekday =
    weekday.charAt(0).toUpperCase() + weekday.slice(1);

  return {
    date: `${capitalizedWeekday}, ${dayMonth}`,
    time,
  };
}

function formatPriceLocalized(cents: number, lang: LangCode = "pt-BR"): string {
  if (!cents || cents <= 0) {
    return lang === "en"
      ? "Free Entry"
      : lang === "es"
        ? "Entrada Gratis"
        : "Entrada Gratuita";
  }
  const formatted = (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
  return lang === "en"
    ? `From ${formatted}`
    : lang === "es"
      ? `Desde ${formatted}`
      : `A partir de ${formatted}`;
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

function buildBentoItems(
  events: HomeEventDTO[],
  lang: LangCode = "pt-BR"
): BentoItem[] {
  const realSlugs =
    events.length > 0
      ? events.map((e) => e.slug)
      : ["eclipse-techno-setor-de-clubes"];

  const mapped: BentoItem[] = events.slice(0, 5).map((ev) => {
    const { date, time } = formatDateLocalized(ev.startAt, lang);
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
      priceLabel: formatPriceLocalized(ev.minPriceCents, lang),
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
  const lang = useMoovaLang();
  const items = buildBentoItems(events, lang);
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
            {lang === "en" ? "FEATURED" : lang === "es" ? "DESTACADO" : "EM DESTAQUE"}
          </p>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight mt-1 leading-tight">
            {lang === "en"
              ? "Life is better live"
              : lang === "es"
                ? "La vida es mejor en vivo"
                : "A vida é melhor ao vivo"}
          </h2>
        </div>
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
                    <span>{lang === "en" ? "Buy tickets" : "Comprar"}</span>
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

function buildPosters(
  events: HomeEventDTO[],
  nationalTours: NationalTourPoster[],
  lang: LangCode = "pt-BR"
): PosterItem[] {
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

  const fromEvents: PosterItem[] = events.slice(0, 4).map((ev, idx) => {
    const { date, time } = formatDateLocalized(ev.startAt, lang);
    const palette = accentPalette[idx % accentPalette.length];
    return {
      id: `poster-ev-${ev.id}`,
      href: `/eventos/${ev.slug}`,
      isExternal: false,
      sourcePlatform: "MOOVA Oficial",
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

  const externalPosters: PosterItem[] = nationalTours.map((t) => ({
    id: t.id,
    href: t.href,
    isExternal: t.isExternal,
    sourcePlatform: t.sourcePlatform,
    kicker: t.kicker,
    headline: t.headline,
    subline: t.subline,
    dateLabel: t.dateLabel,
    venueLabel: t.venueLabel,
    image: t.image,
    accentClass: t.accentClass,
    tagColor: t.tagColor,
  }));

  // Intercala eventos oficiais MOOVA com Turnês Nacionais descobertas no Brasil todo
  const mixed: PosterItem[] = [];
  const maxLen = Math.max(fromEvents.length, externalPosters.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (externalPosters[i]) mixed.push(externalPosters[i]);
    if (fromEvents[i]) mixed.push(fromEvents[i]);
  }
  return mixed;
}

export function FeaturedPostersCarousel({
  events,
  isEditorial,
}: {
  events: HomeEventDTO[];
  isEditorial: boolean;
}) {
  const lang = useMoovaLang();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [nationalTours, setNationalTours] = useState<NationalTourPoster[]>(
    CURATED_NATIONAL_TOURS
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/tours/discover")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!cancelled && payload?.ok && Array.isArray(payload.tours)) {
          setNationalTours(payload.tours);
        }
      })
      .catch(() => {
        // Mantém lista nacional curada em caso de offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const posters = buildPosters(events, nationalTours, lang);

  function scrollByCard(dir: -1 | 1) {
    scrollRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  }

  return (
    <RevealSection>
      <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[0.22em]">
            <span className="inline-block w-6 h-[3px] rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
            <span className={isEditorial ? "text-violet-700" : "text-violet-400"}>
              {lang === "en"
                ? "BRAZIL RADAR • FEATURED"
                : lang === "es"
                  ? "RADAR BRASIL • DESTACADO"
                  : "RADAR BRASIL • EM DESTAQUE"}
            </span>
          </p>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
            {lang === "en"
              ? "Tour & Concert Posters"
              : lang === "es"
                ? "Carteles de Giras & Shows"
                : "Cartazes de Turnês & Shows"}
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
            isEditorial
              ? "bg-white border-zinc-200 text-zinc-600"
              : "bg-white/5 border-white/10 text-zinc-300"
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-violet-500" />
          {lang === "en"
            ? "Official MOOVA tours & box offices across Brazil"
            : lang === "es"
              ? "Giras oficiales de MOOVA y boleterías de Brasil"
              : "Turnês oficiais da MOOVA & bilheterias do Brasil todo"}
        </span>
      </div>

      {/* Área do Carrossel com Setas Flutuantes Circulares nas Laterais */}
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
          {posters.map((poster) => {
            const cardInner = (
              <>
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
                  {/* Topo: Kicker de Turnê + Selo da Bilheteria */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-block text-[10px] font-black uppercase tracking-[0.18em] truncate ${poster.tagColor}`}
                      >
                        {poster.kicker}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-8 h-[2px] bg-white/40 rounded-full" />
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider backdrop-blur-md border ${
                          poster.isExternal
                            ? "bg-black/55 border-white/25 text-zinc-100"
                            : "bg-violet-600/85 border-violet-400/50 text-white"
                        }`}
                      >
                        {poster.isExternal
                          ? `Via ${poster.sourcePlatform}`
                          : "MOOVA Oficial"}
                      </span>
                    </div>
                  </div>

                  {/* Base: Tipografia Forte de Turnê + Data/Local + Botão */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-black uppercase tracking-tight leading-tight line-clamp-2 drop-shadow-md">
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
                        <span>
                          {poster.isExternal
                            ? lang === "en"
                              ? "VIEW AT BOX OFFICE"
                              : lang === "es"
                                ? "VER EN BOLETERÍA"
                                : "VER NA BILHETERIA"
                            : lang === "en"
                              ? "UPCOMING SHOWS"
                              : "PRÓXIMOS SHOWS"}
                        </span>
                        {poster.isExternal ? (
                          <ExternalLink className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            );

            const cardClass = `group relative block w-[240px] sm:w-[252px] aspect-[2/3] rounded-3xl overflow-hidden border transition-all duration-300 ${
              isEditorial
                ? "border-[#E7E5E0] shadow-md hover:shadow-2xl"
                : "border-white/10 hover:border-violet-400/50 shadow-2xl"
            }`;

            return (
              <motion.div
                key={poster.id}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25 }}
                className="shrink-0"
              >
                <Tilt3DCard maxTilt={6} className="rounded-3xl">
                  {poster.isExternal ? (
                    <a
                      href={poster.href}
                      target="_blank"
                      rel="noreferrer"
                      className={cardClass}
                    >
                      {cardInner}
                    </a>
                  ) : (
                    <Link href={poster.href} className={cardClass}>
                      {cardInner}
                    </Link>
                  )}
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
    </RevealSection>
  );
}
