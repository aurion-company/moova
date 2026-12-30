"use client";

import { useState, useTransition, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Calendar,
  MapPin,
  ArrowLeft,
  ArrowRight,
  Users,
  CheckCircle2,
  BookOpen,
  Flame,
  Utensils,
  Theater,
  Compass,
  Landmark,
  Drama,
  Music,
  Ticket,
  TrendingUp,
  Clock,
  Mic,
  Trophy,
  Smile,
  Bed,
  ChevronLeft,
  ChevronRight,
  Star,
  Gift,
  GraduationCap,
  Presentation,
  Heart,
  Gamepad2,
  Palette,
  Shirt,
} from "lucide-react";
import { moovaTheme } from "@moova/ui";
import type { HomeDataPayload, HomeSquadPollDTO } from "@/lib/home-data";
import {
  HOME_I18N,
  translateDynamicText,
  useMoovaLang,
  type LangCode,
} from "@/lib/i18n";
import { localizeHomeGuideCard } from "@/lib/editorial-blog-data";
import { getCombinedVenueRating } from "@/lib/venue-ratings";
import { voteOnSquadPoll } from "@/app/actions/squad-vote";
import { Navbar } from "./Navbar";
import { EventCard } from "./EventCard";
import { VenueCard } from "./VenueCard";
import {
  GenreCategoriesGrid,
  UpcomingSportsCarousel,
  PartnersMarqueeBand,
} from "./HomeDiscoveryBlocks";
import {
  LiveBentoShowcase,
  FeaturedPostersCarousel,
} from "./HomeLiveShowcase";
import { AppShowcaseBanner } from "./AppShowcaseBanner";
import { MinhaGaleraShowcase } from "./MinhaGaleraShowcase";
import { HomeDiscoverResellShowcase } from "./HomeDiscoverResellShowcase";
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
  SplitRevealText,
  MagneticWrap,
} from "@/components/MoovaMotionPrimitives";

const FILTER_TABS = [
  { id: "Explorar Tudo", slug: "", href: "/", label: "Em alta", icon: TrendingUp },
  { id: "Festas & Eletrônica", slug: "festas-e-shows", href: "/temas/festas-e-shows", label: "Festas e Shows", icon: Music },
  { id: "Onde Comer", slug: "gastronomia", href: "/temas/gastronomia", label: "Gastronomia", icon: Utensils },
  { id: "Teatro & Cultura", slug: "teatro-e-espetaculos", href: "/temas/teatro-e-espetaculos", label: "Teatro e Espetáculos", icon: Drama },
  { id: "Stand-up", slug: "stand-up-comedy", href: "/temas/stand-up-comedy", label: "Stand-up Comedy", icon: Mic },
  { id: "Eventos gratuitos", slug: "eventos-gratuitos", href: "/temas/eventos-gratuitos", label: "Gratuitos", icon: Ticket },
  { id: "Passeios e Tours", slug: "passeios-e-tours", href: "/temas/passeios-e-tours", label: "Passeios e Guias", icon: Compass },
  { id: "Cursos e Workshops", slug: "cursos-e-workshops", href: "/temas/cursos-e-workshops", label: "Cursos e Workshops", icon: GraduationCap },
  { id: "Congressos e Palestras", slug: "congressos-e-palestras", href: "/temas/congressos-e-palestras", label: "Congressos e Palestras", icon: Presentation },
  { id: "Esportes", slug: "esportes", href: "/temas/esportes", label: "Esportes", icon: Trophy },
  { id: "Saúde e Bem-estar", slug: "saude-e-bem-estar", href: "/temas/saude-e-bem-estar", label: "Saúde e Bem-estar", icon: Heart },
  { id: "Infantil", slug: "infantil", href: "/temas/infantil", label: "Infantil", icon: Smile },
  { id: "Religião", slug: "religiao-e-espiritualidade", href: "/temas/religiao-e-espiritualidade", label: "Religião e Espiritualidade", icon: Landmark },
  { id: "Arte e Cultura", slug: "arte-cultura-e-lazer", href: "/temas/arte-cultura-e-lazer", label: "Arte, Cultura e Lazer", icon: Palette },
  { id: "Games e Geek", slug: "games-e-geek", href: "/temas/games-e-geek", label: "Games e Geek", icon: Gamepad2 },
  { id: "Moda e Beleza", slug: "moda-e-beleza", href: "/temas/moda-e-beleza", label: "Moda e Beleza", icon: Shirt },
] as const;

const FILTER_TAB_LABELS: Record<LangCode, Record<string, string>> = {
  "pt-BR": {
    "Explorar Tudo": "Em alta",
    "Festas & Eletrônica": "Shows",
    "Onde Comer": "Gastronomia",
    "Teatro & Cultura": "Teatro",
    "Stand-up": "Stand-up",
    "Eventos gratuitos": "Gratuitos",
    "Passeios e Tours": "Passeios",
    "Cursos e Workshops": "Cursos",
    "Congressos e Palestras": "Congressos",
    Esportes: "Esportes",
    "Saúde e Bem-estar": "Bem-estar",
    Infantil: "Infantil",
    Religião: "Religião",
    "Arte e Cultura": "Arte",
    "Games e Geek": "Games",
    "Moda e Beleza": "Moda",
  },
  en: {
    "Explorar Tudo": "Trending",
    "Festas & Eletrônica": "Shows",
    "Onde Comer": "Dining",
    "Teatro & Cultura": "Theater",
    "Stand-up": "Stand-up",
    "Eventos gratuitos": "Free",
    "Passeios e Tours": "Tours",
    "Cursos e Workshops": "Courses",
    "Congressos e Palestras": "Talks",
    Esportes: "Sports",
    "Saúde e Bem-estar": "Wellness",
    Infantil: "Kids",
    Religião: "Faith",
    "Arte e Cultura": "Art",
    "Games e Geek": "Gaming",
    "Moda e Beleza": "Fashion",
  },
  es: {
    "Explorar Tudo": "Tendencia",
    "Festas & Eletrônica": "Shows",
    "Onde Comer": "Gastronomía",
    "Teatro & Cultura": "Teatro",
    "Stand-up": "Stand-up",
    "Eventos gratuitos": "Gratis",
    "Passeios e Tours": "Paseos",
    "Cursos e Workshops": "Cursos",
    "Congressos e Palestras": "Congresos",
    Esportes: "Deportes",
    "Saúde e Bem-estar": "Bienestar",
    Infantil: "Infantil",
    Religião: "Religión",
    "Arte e Cultura": "Arte",
    "Games e Geek": "Games",
    "Moda e Beleza": "Moda",
  },
};

export function HomeClient({
  data,
  initialThemeSlug,
  initialLang,
}: {
  data: HomeDataPayload;
  initialThemeSlug?: string;
  initialLang?: LangCode;
}) {
  const activeLang = useMoovaLang(initialLang);
  const ht = HOME_I18N[activeLang];
  const matchedThemeTab = initialThemeSlug
    ? FILTER_TABS.find((t) => t.slug === initialThemeSlug)
    : undefined;
  const isThemePage = Boolean(initialThemeSlug && matchedThemeTab);

  const [activeTab, setActiveTab] = useState<string>(
    matchedThemeTab?.id ?? "Explorar Tudo"
  );
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [venueRegion, setVenueRegion] = useState("Todas");
  const [venueType, setVenueType] = useState("Todos");
  const [venueDate, setVenueDate] = useState("Qualquer data");
  const [venuePrice, setVenuePrice] = useState("Todos");
  const [venueMinRating, setVenueMinRating] = useState("0");
  const [venueOnlyMoovs, setVenueOnlyMoovs] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroDirection, setHeroDirection] = useState<1 | -1>(1);
  const catScrollRef = useRef<HTMLDivElement | null>(null);
  const eventsSectionRef = useRef<HTMLElement | null>(null);
  const [catScrollState, setCatScrollState] = useState({
    left: false,
    right: true,
  });

  useEffect(() => {
    const el = catScrollRef.current;
    if (!el) return;
    const update = () => {
      setCatScrollState({
        left: el.scrollLeft > 4,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  function scrollCategories(dir: -1 | 1) {
    catScrollRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  }


  function handleSelectGenre(genre: string) {
    if (!genre) {
      setSelectedGenre(null);
      return;
    }
    setActiveTab("Explorar Tudo");
    setSelectedGenre((prev) => (prev === genre ? null : genre));
    eventsSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
  const [polls, setPolls] = useState<HomeSquadPollDTO[]>(data.squadPolls);
  const [isPending, startTransition] = useTransition();
  const [globalTheme, setGlobalTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "dark" || saved === "light") {
        setGlobalTheme(saved);
      }
    } catch {
      // WebView restrito (iOS/Instagram)
    }
    function onThemeChange(e: Event) {
      const next = (e as CustomEvent<"light" | "dark">).detail;
      if (next === "light" || next === "dark") {
        setGlobalTheme(next);
      }
    }
    window.addEventListener("moova-theme-change", onThemeChange);
    return () => window.removeEventListener("moova-theme-change", onThemeChange);
  }, []);

  // Light Mode é o tema principal; o botão no dock alterna entre Light e Dark
  const venueRegions = useMemo(() => {
    const set = new Set<string>();
    for (const v of data.venues) {
      if (v.neighborhood) set.add(v.neighborhood);
    }
    return ["Todas", ...Array.from(set)];
  }, [data.venues]);

  const venueTypes = useMemo(() => {
    const set = new Set<string>();
    for (const v of data.venues) {
      if (v.cuisineType) set.add(v.cuisineType);
    }
    return ["Todos", ...Array.from(set)];
  }, [data.venues]);

  const filteredVenues = useMemo(() => {
    return data.venues.filter((v) => {
      if (venueRegion !== "Todas" && v.neighborhood !== venueRegion) {
        return false;
      }
      if (venueType !== "Todos" && v.cuisineType !== venueType) {
        return false;
      }
      if (venuePrice === "Até $$" && v.priceRange > 2) return false;
      if (venuePrice === "$$$" && v.priceRange !== 3) return false;
      if (venuePrice === "$$$$" && v.priceRange < 4) return false;
      if (venueOnlyMoovs && !v.acceptsMoovsDiscount) return false;
      const minRatingNum = Number(venueMinRating);
      if (minRatingNum > 0) {
        const { combinedRating } = getCombinedVenueRating(v);
        if (combinedRating < minRatingNum) return false;
      }
      if (venueDate !== "Qualquer data") {
        const lower = `${v.cuisineType} ${v.tags.join(" ")}`.toLowerCase();
        if (
          venueDate === "Fim de semana" &&
          !lower.includes("brunch") &&
          !lower.includes("rooftop") &&
          !lower.includes("romântico") &&
          !lower.includes("ramen")
        ) {
          return true;
        }
      }
      return true;
    });
  }, [
    data.venues,
    venueRegion,
    venueType,
    venuePrice,
    venueMinRating,
    venueOnlyMoovs,
    venueDate,
  ]);

  const hasActiveVenueFilters =
    venueRegion !== "Todas" ||
    venueType !== "Todos" ||
    venueDate !== "Qualquer data" ||
    venuePrice !== "Todos" ||
    venueMinRating !== "0" ||
    venueOnlyMoovs;

  function resetVenueFilters() {
    setVenueRegion("Todas");
    setVenueType("Todos");
    setVenueDate("Qualquer data");
    setVenuePrice("Todos");
    setVenueMinRating("0");
    setVenueOnlyMoovs(false);
  }

  const isEditorial = globalTheme === "light";

  const theme = isEditorial ? moovaTheme.editorial : moovaTheme.nightlife;

  const filteredEvents = useMemo(() => {
    if (selectedGenre) {
      const normalized = selectedGenre.toLowerCase();
      const hits = data.events.filter(
        (e) =>
          e.category.toLowerCase().includes(normalized) ||
          e.title.toLowerCase().includes(normalized)
      );
      return hits.length > 0 ? hits : data.events;
    }
    if (activeTab === "Stand-up") {
      return data.events.filter(
        (e) =>
          e.category.toLowerCase().includes("stand") ||
          e.title.toLowerCase().includes("stand")
      );
    }
    if (activeTab === "Festas & Eletrônica") {
      return data.events.filter(
        (e) =>
          e.category === "Eletrônica" ||
          e.category === "Sertanejo" ||
          e.category.toLowerCase().includes("festa") ||
          e.category.toLowerCase().includes("show")
      );
    }
    if (activeTab === "Teatro & Cultura" || activeTab === "Arte e Cultura") {
      return data.events.filter(
        (e) =>
          e.category === "Teatro" ||
          e.title.toLowerCase().includes("concert") ||
          e.title.toLowerCase().includes("teatro")
      );
    }
    if (activeTab === "Eventos gratuitos") {
      return data.events.filter((e) => e.minPriceCents === 0);
    }
    if (activeTab === "Hoje em BSB") {
      return data.events.slice(0, 2);
    }
    if (activeTab === "Explorar Tudo") {
      return data.events;
    }
    const key = activeTab.toLowerCase().split(" ")[0];
    return data.events.filter(
      (e) =>
        e.category.toLowerCase().includes(key) ||
        e.title.toLowerCase().includes(key)
    );
  }, [activeTab, selectedGenre, data.events]);

  const heroItems = useMemo(() => {
    const withRealBanners = data.events.filter((ev) =>
      ev.coverImageUrl?.startsWith("/events/")
    );
    const pool = withRealBanners.length > 0 ? withRealBanners : data.events.slice(0, 4);
    const featuredEvents = pool.map((ev) => ({
      id: ev.id,
      type: "EVENT" as const,
      eyebrow: `${ev.category} • Destaque em Brasília`,
      title: ev.title,
      subtitle: `${ev.venueName} • ${ev.neighborhood ?? "Brasília"}`,
      price: `A partir de ${(ev.minPriceCents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      })}`,
      cta: "Garantir Ingresso",
      href: `/eventos/${ev.slug}`,
      image:
        ev.coverImageUrl ??
        "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200",
    }));
    const featuredVenue = data.venues[0]
      ? [
          {
            id: data.venues[0].id,
            type: "VENUE" as const,
            eyebrow: `Gastronomia Verificada • ${data.venues[0].neighborhood ?? "Asa Sul"}`,
            title: data.venues[0].name,
            subtitle: `${data.venues[0].cuisineType} • Nota ${data.venues[0].avgRating.toFixed(1)} ★`,
            price: data.venues[0].benefitTitle ?? "Benefício Moova Pass",
            cta: "Reservar Mesa",
            href: `/lugares/${data.venues[0].slug}`,
            image: data.venues[0].coverImageUrl,
          },
        ]
      : [];
    return [...featuredEvents, ...featuredVenue];
  }, [data.events, data.venues]);

  const totalHero = Math.max(1, heroItems.length);
  const currentIdx = ((heroIndex % totalHero) + totalHero) % totalHero;
  const prevIdx = (currentIdx - 1 + totalHero) % totalHero;
  const nextIdx = (currentIdx + 1) % totalHero;
  const prev2Idx = (currentIdx - 2 + totalHero) % totalHero;
  const next2Idx = (currentIdx + 2) % totalHero;
  const currentHero = heroItems[currentIdx];
  const prevHero = heroItems[prevIdx];
  const nextHero = heroItems[nextIdx];
  const prev2Hero = heroItems[prev2Idx];
  const next2Hero = heroItems[next2Idx];

  // Auto-play a cada 5.5s (pausa no hover)
  useEffect(() => {
    if (heroPaused || totalHero <= 1) return;
    const timer = setInterval(() => {
      setHeroDirection(1);
      setHeroIndex((i) => (i + 1) % totalHero);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroPaused, totalHero]);

  function handleVote(pollId: string, choice: "SIM" | "TALVEZ") {
    // Atualização otimista imediata
    setPolls((prev) =>
      prev.map((poll) => {
        if (poll.id !== pollId) return poll;
        const previousChoice = poll.userVote;
        const updatedVotes = poll.votes.map((v) => {
          let count = v.count;
          if (v.choice === previousChoice) count = Math.max(0, count - 1);
          if (v.choice === choice) count += 1;
          return { ...v, count };
        });
        return { ...poll, votes: updatedVotes, userVote: choice };
      })
    );

    startTransition(async () => {
      await voteOnSquadPoll(pollId, data.activeUser.id, choice);
    });
  }

  return (
    <div
      style={{
        backgroundColor: isEditorial ? theme.background : "transparent",
        color: theme.textPrimary,
      }}
      className="min-h-screen transition-colors duration-500"
    >
      <Navbar
        isEditorial={isEditorial}
        activeUser={data.activeUser}
        events={data.events}
        venues={data.venues}
        guides={data.guides}
        onSelectCategory={setActiveTab}
      />

      <main className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 lg:px-6 py-4 sm:py-6 space-y-9">
        {/* 1. HERO BANNER CARROSSEL 3D COVERFLOW REAL (OS BANNERS INTEIROS DESLIZAM EM PROFUNDIDADE) */}
        {currentHero && (
          <section
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            className="relative py-1 overflow-visible"
          >
            {/* Palco 3D com todos os banners persistentes (cada card inteiro salta fisicamente de posição) */}
            <div className="relative h-[310px] sm:h-[360px] w-full flex items-center justify-center">
              {heroItems.map((item, idx) => {
                // Calcula o deslocamento circular (-2, -1, 0, +1, +2)
                let diff = idx - currentIdx;
                if (diff > totalHero / 2) diff -= totalHero;
                if (diff < -totalHero / 2) diff += totalHero;

                const isCenter = diff === 0;
                const isSide1 = Math.abs(diff) === 1;
                const isSide2 = Math.abs(diff) === 2;
                const isVisible = isCenter || isSide1 || isSide2;

                const targetX =
                  diff === 0
                    ? "0%"
                    : diff === -1
                      ? "-20%"
                      : diff === 1
                        ? "20%"
                        : diff === -2
                          ? "-38%"
                          : diff === 2
                            ? "38%"
                            : diff < 0
                              ? "-46%"
                              : "46%";

                const targetScale = isCenter ? 1 : isSide1 ? 0.84 : isSide2 ? 0.7 : 0.58;
                const targetOpacity = isCenter ? 1 : isSide1 ? 0.92 : isSide2 ? 0.55 : 0;
                const targetZ = isCenter ? 30 : isSide1 ? 20 : isSide2 ? 10 : 0;
                const targetBlur = isSide2 ? "blur(3.5px)" : "blur(0px)";

                return (
                  <motion.div
                    key={item.id}
                    initial={false}
                    animate={{
                      x: targetX,
                      scale: targetScale,
                      opacity: targetOpacity,
                      filter: targetBlur,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 190,
                      damping: 26,
                      mass: 0.9,
                    }}
                    onClick={() => {
                      if (!isCenter && isVisible) {
                        setHeroDirection(diff > 0 ? 1 : -1);
                        setHeroIndex(idx);
                      }
                    }}
                    style={{ zIndex: targetZ }}
                    className={`absolute inset-y-0 w-full md:w-[80%] rounded-[2rem] overflow-hidden border shadow-2xl bg-[#0A0A0C] flex items-end ${
                      isCenter
                        ? "border-white/15 cursor-default"
                        : isVisible
                          ? "border-white/10 cursor-pointer hover:opacity-100"
                          : "pointer-events-none"
                    }`}
                  >
                    {/* Imagem de Capa Full-Bleed */}
                    <img
                      src={item.image}
                      alt={item.title}
                      fetchPriority={isCenter ? "high" : "auto"}
                      loading={isCenter ? "eager" : "lazy"}
                      decoding={isCenter ? "sync" : "async"}
                      className="absolute inset-0 w-full h-full object-cover"
                    />

                    {/* Gradiente leve e suave atrás do texto para facilitar leitura */}
                    <div
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        isCenter
                          ? "bg-gradient-to-t from-black/95 via-black/55 to-black/15"
                          : "bg-black/25"
                      }`}
                    />

                    {/* Conteúdo visível apenas no Banner da Frente — Editorial limpo sem pílula decorativa ou título cortado */}
                    {isCenter && (
                      <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
                        <div className="flex-1 min-w-0 space-y-2">
                          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-[1.08] drop-shadow-md">
                            {item.title}
                          </h1>
                          <div className="flex flex-wrap items-center gap-3.5 text-xs sm:text-sm text-zinc-200">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-violet-400" />
                              {item.subtitle}
                            </span>
                            <span className="inline-flex items-center gap-1.5 font-semibold text-lime-300">
                              {item.price}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                          <MagneticWrap strength={5} className="w-full sm:w-auto">
                            <a
                              href={item.href}
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-white hover:bg-zinc-200 text-[#0A0A0C] transition-colors cursor-pointer shadow-lg"
                            >
                              <span>{item.cta}</span>
                              <ArrowRight className="w-4 h-4" />
                            </a>
                          </MagneticWrap>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Seta Esquerda */}
              {totalHero > 1 && (
                <motion.button
                  type="button"
                  onClick={() => {
                    setHeroDirection(-1);
                    setHeroIndex(prevIdx);
                  }}
                  aria-label="Banner anterior"
                  whileHover={{ x: -3 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="group/arrow absolute left-2 md:left-[6.5%] top-1/2 -translate-y-1/2 z-40 h-16 px-2.5 rounded-xl bg-black/55 hover:bg-black/85 text-white border border-white/15 hover:border-violet-400/70 backdrop-blur-md flex items-center justify-center shadow-2xl transition-colors duration-200 cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-5 h-5 stroke-current transition-transform duration-200 group-hover/arrow:-translate-x-0.5"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5" />
                    <path d="M11 6l-6 6 6 6" />
                  </svg>
                </motion.button>
              )}

              {/* Seta Direita */}
              {totalHero > 1 && (
                <motion.button
                  type="button"
                  onClick={() => {
                    setHeroDirection(1);
                    setHeroIndex(nextIdx);
                  }}
                  aria-label="Próximo banner"
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="group/arrow absolute right-2 md:right-[6.5%] top-1/2 -translate-y-1/2 z-40 h-16 px-2.5 rounded-xl bg-black/55 hover:bg-black/85 text-white border border-white/15 hover:border-violet-400/70 backdrop-blur-md flex items-center justify-center shadow-2xl transition-colors duration-200 cursor-pointer"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="w-5 h-5 stroke-current transition-transform duration-200 group-hover/arrow:translate-x-0.5"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M13 6l6 6-6 6" />
                  </svg>
                </motion.button>
              )}
            </div>

            {/* Indicadores do Carrossel centralizados logo abaixo */}
            <div className="mt-4 flex items-center justify-center gap-1.5">
              {heroItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setHeroDirection(idx >= currentIdx ? 1 : -1);
                    setHeroIndex(idx);
                  }}
                  aria-label={`Ver destaque ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                    idx === currentIdx
                      ? isEditorial
                        ? "w-7 bg-[#141416]"
                        : "w-7 bg-white"
                      : isEditorial
                        ? "w-1.5 bg-zinc-300 hover:bg-zinc-500"
                        : "w-1.5 bg-white/30 hover:bg-white/65"
                  }`}
                />
              ))}
            </div>
          </section>
        )}

        {/* 2. BARRA DE TEMAS — Rail editorial minimalista (ícone + rótulo + indicador deslizante) */}
        <nav
          aria-label={
            activeLang === "en"
              ? "Categories"
              : activeLang === "es"
                ? "Categorías"
                : "Categorias"
          }
          className={`relative border-b transition-colors ${
            isEditorial ? "border-zinc-200/80" : "border-white/10"
          }`}
        >
          {/* Seta esquerda: só aparece após rolar para a direita */}
          {catScrollState.left && (
            <button
              type="button"
              onClick={() => scrollCategories(-1)}
              aria-label={
                activeLang === "en"
                  ? "Previous categories"
                  : activeLang === "es"
                    ? "Categorías anteriores"
                    : "Categorias anteriores"
              }
              className={`hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full items-center justify-center border shadow-sm cursor-pointer transition-colors ${
                isEditorial
                  ? "bg-white/95 backdrop-blur-md border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                  : "bg-[#141418]/90 backdrop-blur-md border-white/15 text-zinc-200 hover:border-white/35 hover:text-white"
              }`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          )}

          <div
            ref={catScrollRef}
            style={{
              maskImage:
                catScrollState.left && catScrollState.right
                  ? "linear-gradient(to right, transparent, #000 36px, #000 calc(100% - 36px), transparent)"
                  : catScrollState.left
                    ? "linear-gradient(to right, transparent, #000 36px)"
                    : catScrollState.right
                      ? "linear-gradient(to right, #000 calc(100% - 36px), transparent)"
                      : "none",
              WebkitMaskImage:
                catScrollState.left && catScrollState.right
                  ? "linear-gradient(to right, transparent, #000 36px, #000 calc(100% - 36px), transparent)"
                  : catScrollState.left
                    ? "linear-gradient(to right, transparent, #000 36px)"
                    : catScrollState.right
                      ? "linear-gradient(to right, #000 calc(100% - 36px), transparent)"
                      : "none",
            }}
            className="flex items-stretch gap-1 sm:gap-2 overflow-x-auto snap-x snap-proximity [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const shortLabel =
                FILTER_TAB_LABELS[activeLang]?.[tab.id] ?? tab.label;

              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  title={tab.label}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedGenre(null);
                  }}
                  className={`group relative snap-start shrink-0 min-w-[68px] sm:min-w-[76px] min-h-[60px] flex flex-col items-center justify-center gap-1.5 px-2.5 sm:px-3 pt-2 pb-3 text-[11.5px] tracking-tight whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-violet-500 rounded-t-xl ${
                    isActive
                      ? isEditorial
                        ? "text-[#141416] font-bold"
                        : "text-white font-bold"
                      : isEditorial
                        ? "text-zinc-500 font-medium hover:text-[#141416]"
                        : "text-zinc-400 font-medium hover:text-white"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 ${
                      isActive
                        ? isEditorial
                          ? "text-violet-600"
                          : "text-[#ebcb7f]"
                        : isEditorial
                          ? "text-zinc-500 group-hover:text-zinc-800"
                          : "text-zinc-400 group-hover:text-zinc-100"
                    }`}
                    strokeWidth={isActive ? 2.1 : 1.65}
                    aria-hidden="true"
                  />
                  <span className="leading-none">{shortLabel}</span>

                  {isActive && (
                    <motion.span
                      layoutId="moova-category-rail-indicator"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className={`absolute bottom-0 inset-x-2 h-[2px] rounded-full ${
                        isEditorial ? "bg-violet-600" : "bg-[#ebcb7f]"
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Seta direita: só aparece enquanto houver mais itens à direita */}
          {catScrollState.right && (
            <button
              type="button"
              onClick={() => scrollCategories(1)}
              aria-label={
                activeLang === "en"
                  ? "Next categories"
                  : activeLang === "es"
                    ? "Siguientes categorías"
                    : "Próximas categorias"
              }
              className={`hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-8 rounded-full items-center justify-center border shadow-sm cursor-pointer transition-colors ${
                isEditorial
                  ? "bg-white/95 backdrop-blur-md border-zinc-200 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                  : "bg-[#141418]/90 backdrop-blur-md border-white/15 text-zinc-200 hover:border-white/35 hover:text-white"
              }`}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </nav>

        {/* 2.5 EM DESTAQUE — A VIDA É MELHOR AO VIVO (APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && activeTab !== "Onde Comer" && activeTab !== "Guias Moova" && (
          <LiveBentoShowcase
            events={data.events}
            isEditorial={isEditorial}
            onViewAll={() => {
              setActiveTab("Explorar Tudo");
              setSelectedGenre(null);
              eventsSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          />
        )}

        {/* 3. DESTAQUES DA SEMANA OU EVENTOS DO TEMA SELECIONADO */}
        {activeTab !== "Onde Comer" &&
          activeTab !== "Guias Moova" &&
          !(isThemePage && activeTab === "Esportes") && (
          <section ref={eventsSectionRef} className="space-y-5 scroll-mt-24">
            <RevealSection>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-violet-500">
                    {isThemePage
                      ? `Tema Selecionado • ${matchedThemeTab?.label}`
                      : ht.weeklyEyebrow}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                      {isThemePage
                        ? matchedThemeTab?.label
                        : ht.weeklyTitle}
                    </h2>
                    {selectedGenre && (
                      <button
                        type="button"
                        onClick={() => setSelectedGenre(null)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white hover:bg-violet-500 transition-colors cursor-pointer"
                      >
                        {selectedGenre} ×
                      </button>
                    )}
                  </div>
                </div>
                {isThemePage ? (
                  <Link
                    href="/"
                    className="text-xs font-bold text-violet-500 hover:underline"
                  >
                    ← Voltar para Em destaque
                  </Link>
                ) : (
                  <span className="text-xs opacity-60 hidden sm:inline">
                    {filteredEvents.length} {ht.experiencesAvail}
                  </span>
                )}
              </div>
            </RevealSection>

            {filteredEvents.length > 0 ? (
              <StaggerContainer
                key={`${activeTab}-${selectedGenre ?? "all"}`}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
              >
                {filteredEvents.map((event) => (
                  <StaggerItem key={event.id} className="h-full">
                    <EventCard event={event} isEditorial={isEditorial} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <div
                className={`rounded-3xl border p-10 text-center space-y-3 ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0]"
                    : "bg-[#141418] border-white/10"
                }`}
              >
                <p className="text-lg font-black">
                  Novos eventos de {matchedThemeTab?.label} chegando em breve!
                </p>
                <p className="text-xs opacity-70 max-w-md mx-auto">
                  Ainda não há ingressos publicados nesta categoria para esta semana. Você pode
                  explorar os destaques ou cadastrar seu evento como produtor.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Link
                    href="/"
                    className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold"
                  >
                    Ver todos em destaque
                  </Link>
                  <Link
                    href="/para-produtores"
                    className="px-5 py-2.5 rounded-xl border border-zinc-300 dark:border-white/15 text-xs font-bold hover:border-violet-500"
                  >
                    Publicar evento neste tema
                  </Link>
                </div>
              </div>
            )}
          </section>
        )}

        {/* 3.5 CATEGORIAS POPULARES (GRID 3x3 — APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && (
          <GenreCategoriesGrid
            isEditorial={isEditorial}
            activeGenre={selectedGenre}
            onSelectCategory={handleSelectGenre}
          />
        )}

        {/* 3.7 EM DESTAQUE — CARTAZES DE TURNÊS & SHOWS (APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && activeTab !== "Onde Comer" && activeTab !== "Guias Moova" && (
          <FeaturedPostersCarousel
            events={data.events}
            isEditorial={isEditorial}
          />
        )}

        {/* 4. ROTEIRO GASTRONÔMICO & ESQUENTA OFICIAL (HOME OU TEMA GASTRONOMIA) */}
        {(!isThemePage || activeTab === "Onde Comer") &&
          activeTab !== "Festas & Eletrônica" &&
          activeTab !== "Teatro & Cultura" &&
          activeTab !== "Guias Moova" && (
            <section
              className={`rounded-[2.25rem] border p-5 sm:p-8 space-y-6 transition-colors ${
                isEditorial
                  ? "bg-gradient-to-br from-[#FFFFFF] via-[#FBF9F4] to-[#F4EFE6] border-[#E6DFD3] shadow-[0_18px_50px_rgba(20,20,22,0.06)]"
                  : "bg-gradient-to-br from-[#16161E] via-[#111116] to-[#1A1324] border-white/10 shadow-2xl"
              }`}
            >
              <RevealSection>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-dashed border-current/15">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase tracking-[0.14em]">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                        {activeLang === "en"
                          ? "Real-time search"
                          : activeLang === "es"
                            ? "Buscador en tiempo real"
                            : "Buscador em tempo real"}
                      </span>
                      <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        {activeLang === "en"
                          ? "Hybrid Rating: MOOVA Verified + Web"
                          : activeLang === "es"
                            ? "Promedio Híbrido: MOOVA Verificada + Web"
                            : "Média Híbrida: MOOVA Verificada + Internet"}
                      </span>
                    </div>
                    <h2
                      className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.06]"
                      style={{ fontFamily: "var(--font-outfit), system-ui, sans-serif" }}
                    >
                      {activeLang === "en"
                        ? "Where to Eat "
                        : activeLang === "es"
                          ? "Dónde Comer "
                          : "Onde Comer "}
                      <span className="font-serif italic font-normal text-violet-600 dark:text-violet-400">
                        {activeLang === "en"
                          ? "& Explore Flavors"
                          : activeLang === "es"
                            ? "& Explorar Sabores"
                            : "& Explorar Sabores"}
                      </span>
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        isEditorial
                          ? "bg-white border-zinc-200 text-zinc-700"
                          : "bg-white/5 border-white/10 text-zinc-300"
                      }`}
                    >
                      {filteredVenues.length}{" "}
                      {activeLang === "en"
                        ? filteredVenues.length === 1
                          ? "venue"
                          : "venues"
                        : activeLang === "es"
                          ? filteredVenues.length === 1
                            ? "local"
                            : "locales"
                          : filteredVenues.length === 1
                            ? "local"
                            : "locais"}
                    </span>
                    <Link
                      href="/gastronomia"
                      className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                    >
                      {activeLang === "en"
                        ? "View editorial mode →"
                        : activeLang === "es"
                          ? "Ver modo editorial →"
                          : "Ver modo editorial →"}
                    </Link>
                  </div>
                </div>
              </RevealSection>

              {/* Card Interno de Busca: Região, Tipo, Data, Preço, Avaliação & Moovs */}
              <div
                className={`rounded-2xl border p-3.5 sm:p-4 flex flex-wrap items-center gap-2.5 text-xs ${
                  isEditorial
                    ? "bg-white/95 border-[#E7E2D8] shadow-sm"
                    : "bg-[#0A0A0C]/80 border-white/10"
                }`}
              >
                <div className="flex flex-col gap-1 min-w-[130px] flex-1">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {activeLang === "en"
                      ? "District"
                      : activeLang === "es"
                        ? "Región"
                        : "Região"}
                  </span>
                  <select
                    value={venueRegion}
                    onChange={(e) => setVenueRegion(e.target.value)}
                    aria-label="Filter venues by region"
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                      isEditorial
                        ? "bg-[#FAF9F6] border-zinc-200 text-zinc-900 focus:border-violet-500"
                        : "bg-[#141418] border-white/10 text-white focus:border-violet-500"
                    }`}
                  >
                    {venueRegions.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg === "Todas"
                          ? activeLang === "en"
                            ? "All districts"
                            : activeLang === "es"
                              ? "Todas"
                              : "Todas"
                          : reg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1 min-w-[145px] flex-1">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {activeLang === "en"
                      ? "Type / Cuisine"
                      : activeLang === "es"
                        ? "Tipo / Cocina"
                        : "Tipo / Cozinha"}
                  </span>
                  <select
                    value={venueType}
                    onChange={(e) => setVenueType(e.target.value)}
                    aria-label="Filter venues by cuisine"
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                      isEditorial
                        ? "bg-[#FAF9F6] border-zinc-200 text-zinc-900 focus:border-violet-500"
                        : "bg-[#141418] border-white/10 text-white focus:border-violet-500"
                    }`}
                  >
                    {venueTypes.map((t) => (
                      <option key={t} value={t}>
                        {t === "Todos"
                          ? activeLang === "en"
                            ? "All cuisines"
                            : activeLang === "es"
                              ? "Todos"
                              : "Todos"
                          : translateDynamicText(t, activeLang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1 min-w-[125px] flex-1">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {activeLang === "en" ? "Date" : activeLang === "es" ? "Fecha" : "Data"}
                  </span>
                  <select
                    value={venueDate}
                    onChange={(e) => setVenueDate(e.target.value)}
                    aria-label="Filter by reservation date"
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                      isEditorial
                        ? "bg-[#FAF9F6] border-zinc-200 text-zinc-900 focus:border-violet-500"
                        : "bg-[#141418] border-white/10 text-white focus:border-violet-500"
                    }`}
                  >
                    <option value="Qualquer data">
                      {activeLang === "en"
                        ? "Any date"
                        : activeLang === "es"
                          ? "Cualquier fecha"
                          : "Qualquer data"}
                    </option>
                    <option value="Hoje">
                      {activeLang === "en" ? "Today" : activeLang === "es" ? "Hoy" : "Hoje"}
                    </option>
                    <option value="Amanhã">
                      {activeLang === "en" ? "Tomorrow" : activeLang === "es" ? "Mañana" : "Amanhã"}
                    </option>
                    <option value="Fim de semana">
                      {activeLang === "en"
                        ? "This weekend"
                        : activeLang === "es"
                          ? "Fin de semana"
                          : "Fim de semana"}
                    </option>
                  </select>
                </div>

                <div className="flex flex-col gap-1 min-w-[115px] flex-1">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {activeLang === "en" ? "Price" : activeLang === "es" ? "Precio" : "Preço"}
                  </span>
                  <select
                    value={venuePrice}
                    onChange={(e) => setVenuePrice(e.target.value)}
                    aria-label="Filter by price range"
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                      isEditorial
                        ? "bg-[#FAF9F6] border-zinc-200 text-zinc-900 focus:border-violet-500"
                        : "bg-[#141418] border-white/10 text-white focus:border-violet-500"
                    }`}
                  >
                    <option value="Todos">
                      {activeLang === "en" ? "Any" : activeLang === "es" ? "Cualquiera" : "Qualquer"}
                    </option>
                    <option value="Até $$">
                      {activeLang === "en" ? "Up to $$" : activeLang === "es" ? "Hasta $$" : "Até $$"}
                    </option>
                    <option value="$$$">$$$</option>
                    <option value="$$$$">$$$$</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1 min-w-[130px] flex-1">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isEditorial ? "text-zinc-500" : "text-zinc-400"
                    }`}
                  >
                    {activeLang === "en"
                      ? "Rating (Avg)"
                      : activeLang === "es"
                        ? "Calificación (Prom.)"
                        : "Avaliação (Média)"}
                  </span>
                  <select
                    value={venueMinRating}
                    onChange={(e) => setVenueMinRating(e.target.value)}
                    aria-label="Filter by minimum rating"
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-violet-500 cursor-pointer ${
                      isEditorial
                        ? "bg-[#FAF9F6] border-zinc-200 text-zinc-900 focus:border-violet-500"
                        : "bg-[#141418] border-white/10 text-white focus:border-violet-500"
                    }`}
                  >
                    <option value="0">
                      {activeLang === "en"
                        ? "All ratings"
                        : activeLang === "es"
                          ? "Todas las notas"
                          : "Todas as notas"}
                    </option>
                    <option value="4.5">4.5+ ★</option>
                    <option value="4.7">4.7+ ★</option>
                    <option value="4.8">4.8+ ★</option>
                  </select>
                </div>

                <div className="flex items-end gap-2 self-end pt-1">
                  <button
                    type="button"
                    onClick={() => setVenueOnlyMoovs((v) => !v)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                      venueOnlyMoovs
                        ? "bg-violet-600 border-violet-600 text-white"
                        : isEditorial
                          ? "bg-[#FAF9F6] border-zinc-200 text-zinc-700 hover:border-violet-400"
                          : "bg-[#141418] border-white/10 text-zinc-300 hover:border-violet-400"
                    }`}
                  >
                    {activeLang === "en"
                      ? "Accepts Moovs"
                      : activeLang === "es"
                        ? "Acepta Moovs"
                        : "Aceita Moovs"}
                  </button>

                  {hasActiveVenueFilters && (
                    <button
                      type="button"
                      onClick={resetVenueFilters}
                      className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                        isEditorial
                          ? "text-zinc-500 hover:text-zinc-900"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {activeLang === "en" ? "Clear" : activeLang === "es" ? "Limpiar" : "Limpar"}
                    </button>
                  )}
                </div>
              </div>

              {filteredVenues.length === 0 ? (
                <div
                  className={`rounded-3xl border p-8 text-center space-y-3 ${
                    isEditorial
                      ? "bg-white border-zinc-200 text-zinc-600"
                      : "bg-[#141418] border-white/10 text-zinc-400"
                  }`}
                >
                  <p className="font-bold text-sm">
                    {activeLang === "en"
                      ? "No venues found matching this filter combination."
                      : activeLang === "es"
                        ? "Ningún local encontrado con esta combinación de filtros."
                        : "Nenhum local encontrado com essa combinação de filtros."}
                  </p>
                  <button
                    type="button"
                    onClick={resetVenueFilters}
                    className="px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {activeLang === "en"
                      ? "Reset filters"
                      : activeLang === "es"
                        ? "Limpiar filtros"
                        : "Limpar filtros"}
                  </button>
                </div>
              ) : (
                <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredVenues.map((venue) => (
                    <StaggerItem key={venue.id} className="h-full">
                      <VenueCard venue={venue} isEditorial={isEditorial} />
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              )}
            </section>
          )}

        {/* 5. MINHA GALERA & MATCH DE ROLÊ (EXPLICATIVO + VÍDEO DEMO JSON) */}
        {activeTab !== "Guias Moova" && (
          <MinhaGaleraShowcase isEditorial={isEditorial} />
        )}

        {/* 6. GUIAS EDITORIAIS MOOVA (ENTRE MINHA GALERA E DESCUBRA/REVENDA) */}
        {!isThemePage && (
        <section className="space-y-5 pb-4">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-500">
                  {ht.guidesEyebrow}
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  {ht.guidesTitle}
                </h2>
              </div>
              <Link
                href="/guias"
                className={`inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-4 py-2 rounded-full border transition-colors self-start sm:self-auto ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0] text-violet-700 hover:bg-violet-50 hover:border-violet-200"
                    : "bg-white/5 border-white/10 text-violet-300 hover:bg-white/10"
                }`}
              >
                {ht.seeAllGuides} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealSection>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.guides.map((rawGuide) => {
              const guide = localizeHomeGuideCard(rawGuide, activeLang);
              return (
                <StaggerItem key={guide.id} className="h-full">
                  <Link href={`/guias/${guide.slug}`} className="block h-full">
                    <motion.article
                      whileHover={{ y: -4 }}
                      className={`group h-full rounded-3xl overflow-hidden border flex flex-col cursor-pointer ${
                        isEditorial
                          ? "bg-white border-[#E7E5E0] shadow-sm hover:shadow-xl"
                          : "bg-[#141418] border-white/10 hover:border-emerald-500/40"
                      }`}
                    >
                      <div className="aspect-[16/9] overflow-hidden">
                        <img
                          src={guide.coverUrl}
                          alt={guide.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-5 flex flex-col gap-2 flex-1 justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-emerald-500 uppercase tracking-wider">
                              {guide.tag}
                            </span>
                            <span className="opacity-55">{guide.readTime}</span>
                          </div>
                          <h3 className="font-extrabold text-lg leading-snug group-hover:text-violet-500 transition-colors">
                            {guide.title}
                          </h3>
                          <p className="text-xs opacity-70 line-clamp-2">
                            {guide.summary}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-500 pt-2">
                          {ht.readFullGuide} <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </motion.article>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </section>
        )}

        {/* 7. BENTO SHOWCASE (DESCUBRA CARROSSEL 3 + REVENDA INGRESSO 3D) */}
        <HomeDiscoverResellShowcase
          discoverTitle1={ht.discoverTitle1}
          discoverTitle2={ht.discoverTitle2}
          resaleTitle1={ht.resaleTitle1}
          resaleTitle2={ht.resaleTitle2}
          resaleBoxTitle={ht.resaleBoxTitle}
          resaleBoxDesc={ht.resaleBoxDesc}
          resaleReceive={ht.resaleReceive}
          resaleSub={ht.resaleSub}
          resaleBtn={ht.resaleBtn}
        />

        {/* 7.5 ESPORTES QUE VÊM AÍ (HOME OU TEMA ESPORTES) */}
        {(!isThemePage || activeTab === "Esportes") && (
          <UpcomingSportsCarousel isEditorial={isEditorial} />
        )}

        {/* 8. ARTISTAS EM DESTAQUE (APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && (
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            {activeLang === "en"
              ? "Featured Artists & Lineup"
              : activeLang === "es"
                ? "Artistas & Atracciones Destacadas"
                : "Artistas & Atrações em Destaque"}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: "ANNA", role: "Techno • BSB", img: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400" },
              { name: "Thiago Ventura", role: "Stand-up", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400" },
              { name: "Menos é Mais", role: "Pagode • BSB", img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400" },
              { name: "Victor Ruiz", role: "Eletrônica", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400" },
              { name: "Bruna Louise", role: "Stand-up", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400" },
              { name: "Mila Journée", role: "Melodic Techno", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400" },
            ].map((artist) => (
              <div
                key={artist.name}
                className="rounded-2xl overflow-hidden border border-white/10 bg-[#141418] group cursor-pointer shadow-md"
              >
                <div className="aspect-square overflow-hidden bg-zinc-800">
                  <img
                    src={artist.img}
                    alt={artist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="bg-[#1C1C22] text-white px-3 py-2.5">
                  <p className="font-bold text-xs truncate">{artist.name}</p>
                  <p className="text-[10px] text-zinc-400 truncate">{artist.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        )}

        {/* 9. CASAS & PALCOS EM DESTAQUE -> /locais/[slug] */}
        {!isThemePage && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-violet-500">
                {activeLang === "en"
                  ? "Nightclubs, Venues, Theaters & Bars"
                  : activeLang === "es"
                    ? "Discotecas, Clubes, Teatros y Bares"
                    : "Boates, Clubes, Teatros & Bares"}
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-0.5">
                {activeLang === "en"
                  ? "Venues & Stages"
                  : activeLang === "es"
                    ? "Salas y Escenarios"
                    : "Casas & Palcos"}
              </h2>
            </div>
            <Link
              href="/locais"
              className={`inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider px-4 py-2 rounded-full border transition-colors ${
                isEditorial
                  ? "bg-white border-[#E7E5E0] text-violet-700 hover:bg-violet-50"
                  : "bg-white/5 border-white/10 text-violet-300 hover:bg-white/10"
              }`}
            >
              {activeLang === "en"
                ? "View all venues"
                : activeLang === "es"
                  ? "Ver todos los locales"
                  : "Ver todos os locais"}{" "}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                name: "ORLA CLUB",
                slug: "orla-club",
                city: "Setor de Clubes Sul • BSB",
                tag:
                  activeLang === "en"
                    ? "Tickets + Schedule"
                    : activeLang === "es"
                      ? "Entradas + Cartelera"
                      : "Ingressos + Agenda",
                parties:
                  activeLang === "en"
                    ? "3 parties this week"
                    : activeLang === "es"
                      ? "3 fiestas esta semana"
                      : "3 festas esta semana",
                img: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600",
              },
              {
                name: "CCBB TEATRO I",
                slug: "ccbb-teatro-i",
                city: "Setor de Clubes Sul • BSB",
                tag:
                  activeLang === "en"
                    ? "Official Box Office"
                    : activeLang === "es"
                      ? "Taquilla Oficial"
                      : "Bilheteria Oficial",
                parties:
                  activeLang === "en"
                    ? "Season now playing"
                    : activeLang === "es"
                      ? "Temporada en cartelera"
                      : "Temporada em cartaz",
                img: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600",
              },
              {
                name: "PONTÃO DO LAGO SUL",
                slug: "pontao-do-lago-sul",
                city: "Lago Sul • BSB",
                tag:
                  activeLang === "en"
                    ? "Concerts + Free Sunset"
                    : activeLang === "es"
                      ? "Shows + Sunset Gratis"
                      : "Shows + Sunset Free",
                parties:
                  activeLang === "en"
                    ? "Daily lineup + Sunset"
                    : activeLang === "es"
                      ? "Agenda diaria + Sunset"
                      : "Agenda diária + Sunset",
                img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600",
              },
              {
                name: "BECO COMEDY CLUB",
                slug: "beco-comedy-club",
                city: "405 Sul • Brasília",
                tag:
                  activeLang === "en"
                    ? "Stand-up Nights"
                    : activeLang === "es"
                      ? "Noches de Stand-up"
                      : "Noites de Stand-up",
                parties:
                  activeLang === "en"
                    ? "5 shows weekly"
                    : activeLang === "es"
                      ? "5 funciones semanales"
                      : "5 sessões semanais",
                img: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600",
              },
            ].map((house) => (
              <Link
                key={house.name}
                href={`/locais/${house.slug}`}
                className={`group rounded-[1.75rem] overflow-hidden border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0] shadow-sm hover:shadow-xl hover:border-violet-300"
                    : "bg-[#141418] border-white/10 hover:border-violet-500/50 shadow-lg shadow-black/40"
                }`}
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900">
                    <img
                      src={house.img}
                      alt={house.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white">
                      {house.tag}
                    </span>
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <p className="font-black text-base tracking-tight leading-tight">
                        {house.name}
                      </p>
                      <p className="text-[11px] text-zinc-300 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-fuchsia-400 shrink-0" />
                        {house.city}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold opacity-70 truncate">
                    {house.parties}
                  </span>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[11px] font-black transition-all ${
                      isEditorial
                        ? "bg-zinc-900 text-white group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600"
                        : "bg-white/10 text-white group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600"
                    }`}
                  >
                    {activeLang === "en"
                      ? "View lineup"
                      : activeLang === "es"
                        ? "Ver cartelera"
                        : "Ver agenda"}{" "}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        )}

        {/* 10. TODOS OS ESTADOS DO BRASIL (26 ESTADOS + DF) */}
        <section className="space-y-4 pb-8">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              {activeLang === "en"
                ? "All Brazilian States"
                : activeLang === "es"
                  ? "Todos los Estados de Brasil"
                  : "Todos os Estados do Brasil"}
            </h2>
            <span className="text-xs font-bold opacity-60">
              {activeLang === "en"
                ? "26 States + Federal District"
                : activeLang === "es"
                  ? "26 Estados + Distrito Federal"
                  : "26 Estados + Distrito Federal"}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { name: "Rio Branco (AC)", slug: "rio-branco" },
              { name: "Maceió (AL)", slug: "maceio" },
              { name: "Macapá (AP)", slug: "macapa" },
              { name: "Manaus (AM)", slug: "manaus" },
              { name: "Salvador (BA)", slug: "salvador" },
              { name: "Fortaleza (CE)", slug: "fortaleza" },
              { name: "Brasília (DF)", slug: "brasilia" },
              { name: "Vitória (ES)", slug: "vitoria" },
              { name: "Goiânia (GO)", slug: "goiania" },
              { name: "São Luís (MA)", slug: "sao-luis" },
              { name: "Cuiabá (MT)", slug: "cuiaba" },
              { name: "Campo Grande (MS)", slug: "campo-grande" },
              { name: "Belo Horizonte (MG)", slug: "belo-horizonte" },
              { name: "Belém (PA)", slug: "belem" },
              { name: "João Pessoa (PB)", slug: "joao-pessoa" },
              { name: "Curitiba (PR)", slug: "curitiba" },
              { name: "Recife (PE)", slug: "recife" },
              { name: "Teresina (PI)", slug: "teresina" },
              { name: "Rio de Janeiro (RJ)", slug: "rio-de-janeiro" },
              { name: "Natal (RN)", slug: "natal" },
              { name: "Porto Alegre (RS)", slug: "porto-alegre" },
              { name: "Porto Velho (RO)", slug: "porto-velho" },
              { name: "Boa Vista (RR)", slug: "boa-vista" },
              { name: "Florianópolis (SC)", slug: "florianopolis" },
              { name: "São Paulo (SP)", slug: "sao-paulo" },
              { name: "Aracaju (SE)", slug: "aracaju" },
              { name: "Palmas (TO)", slug: "palmas" },
            ].map((city) => (
              <a
                key={city.slug}
                href={`/cidades/${city.slug}`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0] text-[#141416] hover:border-violet-500 shadow-xs"
                    : "bg-white/5 border-white/10 text-zinc-200 hover:bg-white/10 hover:border-violet-500/50"
                }`}
              >
                <span>
                  {activeLang === "en"
                    ? `Things to do in ${city.name}`
                    : activeLang === "es"
                      ? `Qué hacer en ${city.name}`
                      : `Coisas para fazer em ${city.name}`}
                </span>
                <span className="opacity-60">↗</span>
              </a>
            ))}
          </div>
        </section>
        {/* 10.5 APP SHOWCASE — O ROLÊ INTEIRO NO SEU BOLSO */}
        <AppShowcaseBanner />

        {/* 11. PARCEIROS (MAIS DE 127 PARCEIROS -> CONTA 1 A 1 ACIMA DISSO) */}
        <PartnersMarqueeBand
          isEditorial={isEditorial}
          totalProducers={data.totalProducers}
        />
      </main>
    </div>
  );
}
