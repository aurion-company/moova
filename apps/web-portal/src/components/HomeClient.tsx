"use client";

import { useState, useTransition, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Calendar,
  MapPin,
  ArrowRight,
  Users,
  CheckCircle2,
  BookOpen,
  Flame,
  Utensils,
  Theater,
  Compass,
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
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
  SplitRevealText,
  MagneticWrap,
} from "@/components/MoovaMotionPrimitives";

const FILTER_TABS = [
  { id: "Explorar Tudo", slug: "", href: "/", label: "Em destaque", icon: Star },
  { id: "Eventos gratuitos", slug: "eventos-gratuitos", href: "/temas/eventos-gratuitos", label: "Eventos gratuitos", icon: Gift },
  { id: "Festas & Eletrônica", slug: "festas-e-shows", href: "/temas/festas-e-shows", label: "Festas e Shows", icon: Flame },
  { id: "Teatro & Cultura", slug: "teatro-e-espetaculos", href: "/temas/teatro-e-espetaculos", label: "Teatro e Espetáculos", icon: Theater },
  { id: "Stand-up", slug: "stand-up-comedy", href: "/temas/stand-up-comedy", label: "Stand-up Comedy", icon: Mic },
  { id: "Cursos e Workshops", slug: "cursos-e-workshops", href: "/temas/cursos-e-workshops", label: "Cursos e Workshops", icon: GraduationCap },
  { id: "Congressos e Palestras", slug: "congressos-e-palestras", href: "/temas/congressos-e-palestras", label: "Congressos e Palestras", icon: Presentation },
  { id: "Esportes", slug: "esportes", href: "/temas/esportes", label: "Esportes", icon: Trophy },
  { id: "Passeios e Tours", slug: "passeios-e-tours", href: "/temas/passeios-e-tours", label: "Passeios e Tours", icon: MapPin },
  { id: "Onde Comer", slug: "gastronomia", href: "/temas/gastronomia", label: "Gastronomia", icon: Utensils },
  { id: "Saúde e Bem-estar", slug: "saude-e-bem-estar", href: "/temas/saude-e-bem-estar", label: "Saúde e Bem-estar", icon: Heart },
  { id: "Infantil", slug: "infantil", href: "/temas/infantil", label: "Infantil", icon: Smile },
  { id: "Religião", slug: "religiao-e-espiritualidade", href: "/temas/religiao-e-espiritualidade", label: "Religião e Espiritualidade", icon: BookOpen },
  { id: "Arte e Cultura", slug: "arte-cultura-e-lazer", href: "/temas/arte-cultura-e-lazer", label: "Arte, Cultura e Lazer", icon: Palette },
  { id: "Games e Geek", slug: "games-e-geek", href: "/temas/games-e-geek", label: "Games e Geek", icon: Gamepad2 },
  { id: "Moda e Beleza", slug: "moda-e-beleza", href: "/temas/moda-e-beleza", label: "Moda e Beleza", icon: Shirt },
] as const;

export function HomeClient({
  data,
  initialThemeSlug,
}: {
  data: HomeDataPayload;
  initialThemeSlug?: string;
}) {
  const matchedThemeTab = initialThemeSlug
    ? FILTER_TABS.find((t) => t.slug === initialThemeSlug)
    : undefined;
  const isThemePage = Boolean(initialThemeSlug && matchedThemeTab);

  const [activeTab, setActiveTab] = useState<string>(
    matchedThemeTab?.id ?? "Explorar Tudo"
  );
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroDirection, setHeroDirection] = useState<1 | -1>(1);
  const catScrollRef = useRef<HTMLDivElement | null>(null);
  const eventsSectionRef = useRef<HTMLElement | null>(null);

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
        backgroundColor: theme.background,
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

                    {/* Conteúdo visível apenas no Banner da Frente */}
                    {isCenter && (
                      <>
                        {/* Selo Centralizado no Topo */}
                        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20">
                          <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-black/55 backdrop-blur-md border border-white/20 text-white whitespace-nowrap shadow-lg">
                            {item.eyebrow}
                          </span>
                        </div>

                        <div className="relative z-10 w-full p-6 sm:p-9 flex flex-col md:flex-row md:items-end justify-between gap-5 text-white">
                          <div className="max-w-xl space-y-2.5">
                            <h1 className="text-xl sm:text-3xl lg:text-[2rem] font-black tracking-tight leading-[1.12] drop-shadow-md">
                              {item.title}
                            </h1>
                            <div className="flex flex-wrap items-center gap-3.5 text-xs sm:text-sm text-zinc-200">
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-violet-400" />
                                {item.subtitle}
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-semibold text-lime-300">
                                <Calendar className="w-3.5 h-3.5" />
                                {item.price}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                            <MagneticWrap strength={5} className="w-full sm:w-auto">
                              <a
                                href={item.href}
                                className="moova-shimmer-sweep w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-white hover:bg-zinc-200 text-[#0A0A0C] transition-colors cursor-pointer shadow-lg"
                              >
                                <span>{item.cta}</span>
                                <ArrowRight className="w-4 h-4" />
                              </a>
                            </MagneticWrap>
                          </div>
                        </div>
                      </>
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
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  className="absolute left-3 md:left-[7%] top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/75 hover:bg-black text-white border border-white/25 backdrop-blur-md flex items-center justify-center shadow-xl cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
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
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  className="absolute right-3 md:right-[7%] top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/75 hover:bg-black text-white border border-white/25 backdrop-blur-md flex items-center justify-center shadow-xl cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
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
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentIdx
                      ? "w-7 bg-lime-400"
                      : isEditorial
                        ? "w-2 bg-zinc-300 hover:bg-zinc-500"
                        : "w-2 bg-white/35 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
          </section>
        )}

        {/* 2. CARROSSEL HORIZONTAL DE TEMAS EM CÍRCULOS (LINHA ÚNICA) */}
        <section className="relative flex items-center">
          <button
            type="button"
            onClick={() => scrollCategories(-1)}
            aria-label="Categorias anteriores"
            className={`hidden sm:flex shrink-0 w-9 h-9 rounded-full items-center justify-center border shadow-xs cursor-pointer transition-colors mr-2 ${
              isEditorial
                ? "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
                : "bg-[#141418] border-white/10 text-zinc-300 hover:border-white/30"
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            ref={catScrollRef}
            className="flex-1 flex items-start gap-4 sm:gap-5 overflow-x-auto scroll-smooth py-2 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedGenre(null);
                  }}
                  className="group shrink-0 flex flex-col items-center gap-2 w-16 sm:w-20 cursor-pointer"
                >
                  <motion.span
                    whileHover={{ y: -4, scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    animate={{
                      scale: isActive ? 1.08 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 380, damping: 24 }}
                    className={`w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center border transition-colors duration-300 ${
                      isActive
                        ? isEditorial
                          ? "bg-[#141416] text-white border-[#141416] shadow-md"
                          : "bg-white text-[#0A0A0C] border-white shadow-md shadow-white/15"
                        : isEditorial
                          ? "bg-white text-zinc-700 border-zinc-200 group-hover:border-zinc-400"
                          : "bg-[#141418] text-zinc-300 border-white/10 group-hover:border-white/30 group-hover:text-white"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.span>
                  <span
                    className={`text-[11px] font-semibold text-center leading-tight transition-colors duration-200 ${
                      isActive
                        ? isEditorial
                          ? "text-[#141416]"
                          : "text-white"
                        : isEditorial
                          ? "text-zinc-500 group-hover:text-zinc-900"
                          : "text-zinc-400 group-hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollCategories(1)}
            aria-label="Próximas categorias"
            className={`hidden sm:flex shrink-0 w-9 h-9 rounded-full items-center justify-center border shadow-xs cursor-pointer transition-colors ml-2 ${
              isEditorial
                ? "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
                : "bg-[#141418] border-white/10 text-zinc-300 hover:border-white/30"
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </section>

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
                      : "Bilheteria Inteligente • Brasília"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 mt-1">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                      {isThemePage
                        ? matchedThemeTab?.label
                        : "Destaques da Semana em Brasília"}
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
                    {filteredEvents.length} experiências disponíveis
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
            <section className="space-y-5">
              <RevealSection>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-amber-500">
                      Avaliações 100% Verificadas
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                      Roteiro Gastronômico & Esquenta Oficial
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("Onde Comer")}
                    className="text-xs font-bold text-violet-500 hover:underline cursor-pointer"
                  >
                    Ver modo editorial →
                  </button>
                </div>
              </RevealSection>

              <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {data.venues.map((venue) => (
                  <StaggerItem key={venue.id} className="h-full">
                    <VenueCard venue={venue} isEditorial={isEditorial} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </section>
          )}

        {/* 5. SEUS SQUADS & MATCH DE ROLÊ */}
        {activeTab !== "Guias Moova" && (
          <section className="space-y-5">
            <RevealSection>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-fuchsia-500">
                  Grupos • Enquetes & Pagamento Rateado
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  Minha Galera & Match de Rolê
                </h2>
              </div>
            </RevealSection>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {polls.map((poll) => {
                const totalVotes = poll.votes.reduce(
                  (acc, v) => acc + v.count,
                  0
                );
                return (
                  <StaggerItem key={poll.id} className="h-full">
                    <div
                      className={`h-full rounded-3xl p-6 border space-y-4 transition-colors ${
                        isEditorial
                          ? "bg-white border-[#E7E5E0] shadow-sm"
                          : "bg-[#141418] border-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white flex items-center justify-center">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-bold text-base">
                              {poll.squadName}
                            </h3>
                            <p className="text-xs opacity-60">
                              {poll.memberCount} membros • {poll.targetTitle}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-400">
                          {poll.inviteCode}
                        </span>
                      </div>

                      <p className="font-semibold text-sm sm:text-base">
                        {poll.question}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        {(["SIM", "TALVEZ"] as const).map((choice) => {
                          const count =
                            poll.votes.find((v) => v.choice === choice)?.count ??
                            0;
                          const pct =
                            totalVotes > 0
                              ? Math.round((count / totalVotes) * 100)
                              : 0;
                          const selected = poll.userVote === choice;
                          return (
                            <button
                              key={choice}
                              type="button"
                              disabled={isPending}
                              onClick={() => handleVote(poll.id, choice)}
                              className={`relative overflow-hidden rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                                selected
                                  ? "border-violet-500 bg-violet-500/15"
                                  : isEditorial
                                    ? "border-[#E7E5E0] hover:border-violet-400"
                                    : "border-white/10 hover:border-white/25"
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs font-bold">
                                <span className="inline-flex items-center gap-1.5">
                                  {selected && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
                                  )}
                                  {choice === "SIM"
                                    ? "Bora! Tô dentro"
                                    : "Talvez / Ver preço"}
                                </span>
                                <span>{pct}%</span>
                              </div>
                              <p className="text-[11px] opacity-60 mt-1">
                                {count} {count === 1 ? "voto" : "votos"}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </section>
        )}

        {/* 6. BENTO SHOWCASE (DESCUBRA + REVENDA OFICIAL ESTILO SHOTGUN) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card Escuro: Descubra */}
          <div className="rounded-[2rem] bg-[#111114] text-white border border-white/10 p-8 sm:p-10 flex flex-col justify-between gap-6 overflow-hidden">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-center leading-tight">
              Descubra os melhores
              <br />
              eventos da cidade
            </h2>
            <div className="mx-auto w-full max-w-[260px] rounded-[2rem] border-4 border-zinc-800 bg-[#0A0A0C] p-3 shadow-2xl space-y-3">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden">
                <img
                  src={
                    data.events[0]?.coverImageUrl ??
                    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600"
                  }
                  alt="Preview evento"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1 px-1">
                <p className="font-black text-sm truncate">
                  {data.events[0]?.title ?? "ECLIPSE // Open Air"}
                </p>
                <p className="text-[11px] text-zinc-400 truncate">
                  {data.events[0]?.venueName ?? "Setor de Clubes Sul"}
                </p>
                <p className="text-[11px] text-lime-300 font-bold">
                  +5% em Moovs • Revenda oficial ativa
                </p>
              </div>
            </div>
          </div>

          {/* Card Claro: Revenda Segura */}
          <div className="rounded-[2rem] bg-[#F4F4F6] text-[#141416] border border-zinc-200 p-8 sm:p-10 flex flex-col justify-between gap-6">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-center leading-tight">
              Revenda seu ingresso
              <br />
              se não puder ir
            </h2>
            <div className="mx-auto w-full max-w-xs rounded-2xl bg-white p-5 shadow-xl border border-zinc-200 space-y-4">
              <div>
                <p className="font-bold text-sm">
                  Revenda com segurança na Moova
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Seu ingresso volta para a fila oficial e o valor cai direto na sua conta ou em Moovs.
                </p>
              </div>
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 text-center space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Se vendido, você recebe
                </p>
                <p className="text-2xl font-black">R$ 95,00</p>
                <p className="text-[11px] text-zinc-500">
                  Crédito instantâneo via Pix ou Moovs
                </p>
              </div>
              <a
                href="/wallet"
                className="block w-full py-3 rounded-lg bg-[#141416] hover:bg-zinc-800 text-white text-center text-xs font-black uppercase tracking-wider transition-colors"
              >
                Revender meu ingresso
              </a>
            </div>
          </div>
        </section>

        {/* 6.5 ESPORTES QUE VÊM AÍ (HOME OU TEMA ESPORTES) */}
        {(!isThemePage || activeTab === "Esportes") && (
          <UpcomingSportsCarousel isEditorial={isEditorial} />
        )}

        {/* 7. GUIAS EDITORIAIS MOOVA (APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && (
        <section className="space-y-5 pb-10">
          <RevealSection>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-500">
                  Curadoria Local • Estilo Revista Digital
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  Guias Editoriais Moova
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
                Ver todos os guias <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </RevealSection>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.guides.map((guide) => (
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
                        Ler guia completo <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </motion.article>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
        )}

        {/* 8. ARTISTAS EM DESTAQUE (APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && (
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Artistas & Atrações em Destaque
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

        {/* 9. CASAS & PALCOS EM DESTAQUE (APENAS NA HOME PRINCIPAL) */}
        {!isThemePage && (
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Casas & Palcos
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { name: "ORLA CLUB", city: "BRASÍLIA", href: "/eventos/eclipse-techno-setor-de-clubes", img: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600" },
              { name: "CCBB TEATRO I", city: "BRASÍLIA", href: "/eventos/o-auto-da-compadecida-ccbb-bsb", img: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600" },
              { name: "PONTÃO DO LAGO SUL", city: "BRASÍLIA", href: "/eventos/sunset-pagode-sertanejo-pontao", img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600" },
              { name: "BECO COMEDY CLUB", city: "ASA SUL • BSB", href: "/eventos/comedia-na-405-sul-standup", img: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600" },
            ].map((house) => (
              <div
                key={house.name}
                className="rounded-xl overflow-hidden bg-[#18181D] text-white border border-white/10 flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden bg-zinc-900">
                  <img
                    src={house.img}
                    alt={house.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <p className="font-black text-xs tracking-wide">{house.name}</p>
                    <p className="text-[10px] text-zinc-400">{house.city}</p>
                  </div>
                  <a
                    href={house.href}
                    className="inline-block px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-wider transition-colors"
                  >
                    Confira
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
        )}

        {/* 10. CIDADES POPULARES (PILLS ESTILO SYMPLA/INGRESSE) */}
        <section className="space-y-4 pb-8">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Cidades populares
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {[
              { name: "Brasília", slug: "brasilia" },
              { name: "São Paulo", slug: "sao-paulo" },
              { name: "Rio de Janeiro", slug: "rio-de-janeiro" },
              { name: "Belo Horizonte", slug: "belo-horizonte" },
              { name: "Porto Alegre", slug: "porto-alegre" },
              { name: "Recife", slug: "recife" },
              { name: "Fortaleza", slug: "fortaleza" },
              { name: "Salvador", slug: "salvador" },
              { name: "Goiânia", slug: "goiania" },
              { name: "Curitiba", slug: "curitiba" },
              { name: "Florianópolis", slug: "florianopolis" },
              { name: "Manaus", slug: "manaus" },
            ].map((city) => (
              <a
                key={city.slug}
                href={`/cidades/${city.slug}`}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0] text-[#141416] hover:border-violet-500 shadow-xs"
                    : "bg-white/5 border-white/10 text-zinc-200 hover:bg-white/10 hover:border-violet-500/50"
                }`}
              >
                <span>Coisas para fazer em {city.name}</span>
                <span className="opacity-60">↗</span>
              </a>
            ))}
          </div>
        </section>
        {/* 10.5 APP SHOWCASE — O ROLÊ INTEIRO NO SEU BOLSO */}
        <AppShowcaseBanner />

        {/* 11. MAIS DE 6 MIL PARCEIROS + CARROSSEL DUPLO INFINITO */}
        <PartnersMarqueeBand isEditorial={isEditorial} />
      </main>
    </div>
  );
}
