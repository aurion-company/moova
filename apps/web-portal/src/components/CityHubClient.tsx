"use client";

import { useEffect, useState, useMemo, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Theater,
  Utensils,
  Bell,
  Globe,
  MapPin,
  Star,
} from "lucide-react";
import {
  getApprovedPlacesForCity,
  getPlaceSeoPath,
  SEED_CITY_PLACES,
} from "@/lib/content-agent-store";

export type CityPillar = "CULTURA" | "GASTRONOMIA" | "HOSPEDAGEM" | "TURISMO";

export interface CityListingItem {
  id: string;
  title: string;
  subtitle: string;
  pillar: CityPillar;
  image: string;
  logoUrl?: string;
  ratingAvg?: number;
  ratingCount?: number;
  href: string;
}

export interface CityHubData {
  slug: string;
  name: string;
  state: string;
  heroImage: string;
  items: CityListingItem[];
}

const PILLARS: {
  id: CityPillar;
  label: string;
  gradient: string;
  barGradient: string;
  text: string;
  darkText: string;
  icon: typeof Theater;
}[] = [
  {
    id: "CULTURA",
    label: "Cultura, Lazer e Bem-estar",
    gradient: "linear-gradient(90deg, #4C1D95 0%, #7C3AED 100%)",
    barGradient: "linear-gradient(90deg, #4C1D95 0%, #7C3AED 100%)",
    text: "#6D28D9",
    darkText: "#C4B5FD",
    icon: Theater,
  },
  {
    id: "GASTRONOMIA",
    label: "Gastronomia",
    gradient: "linear-gradient(90deg, #7C3AED 0%, #C026D3 100%)",
    barGradient: "linear-gradient(90deg, #7C3AED 0%, #C026D3 100%)",
    text: "#A21CAF",
    darkText: "#F0ABFC",
    icon: Utensils,
  },
  {
    id: "HOSPEDAGEM",
    label: "Hospedagem",
    gradient: "linear-gradient(90deg, #C026D3 0%, #EC4899 100%)",
    barGradient: "linear-gradient(90deg, #C026D3 0%, #EC4899 100%)",
    text: "#BE185D",
    darkText: "#F9A8D4",
    icon: Bell,
  },
  {
    id: "TURISMO",
    label: "Turismo",
    gradient: "linear-gradient(90deg, #EC4899 0%, #F59E0B 100%)",
    barGradient: "linear-gradient(90deg, #EC4899 0%, #F59E0B 100%)",
    text: "#D97706",
    darkText: "#FCD34D",
    icon: Globe,
  },
];

const ALL_STATES = [
  { slug: "rio-branco", label: "Rio Branco (AC)" },
  { slug: "maceio", label: "Maceió (AL)" },
  { slug: "macapa", label: "Macapá (AP)" },
  { slug: "manaus", label: "Manaus (AM)" },
  { slug: "salvador", label: "Salvador (BA)" },
  { slug: "fortaleza", label: "Fortaleza (CE)" },
  { slug: "brasilia", label: "Brasília (DF)" },
  { slug: "vitoria", label: "Vitória (ES)" },
  { slug: "goiania", label: "Goiânia (GO)" },
  { slug: "sao-luis", label: "São Luís (MA)" },
  { slug: "cuiaba", label: "Cuiabá (MT)" },
  { slug: "campo-grande", label: "Campo Grande (MS)" },
  { slug: "belo-horizonte", label: "Belo Horizonte (MG)" },
  { slug: "belem", label: "Belém (PA)" },
  { slug: "joao-pessoa", label: "João Pessoa (PB)" },
  { slug: "curitiba", label: "Curitiba (PR)" },
  { slug: "recife", label: "Recife (PE)" },
  { slug: "teresina", label: "Teresina (PI)" },
  { slug: "rio-de-janeiro", label: "Rio de Janeiro (RJ)" },
  { slug: "natal", label: "Natal (RN)" },
  { slug: "porto-alegre", label: "Porto Alegre (RS)" },
  { slug: "porto-velho", label: "Porto Velho (RO)" },
  { slug: "boa-vista", label: "Boa Vista (RR)" },
  { slug: "florianopolis", label: "Florianópolis (SC)" },
  { slug: "sao-paulo", label: "São Paulo (SP)" },
  { slug: "aracaju", label: "Aracaju (SE)" },
  { slug: "palmas", label: "Palmas (TO)" },
];

export function CityHubClient({ city }: { city: CityHubData }) {
  const router = useRouter();
  const [isPendingCity, startCityTransition] = useTransition();
  const [loadingCityLabel, setLoadingCityLabel] = useState<string | null>(null);
  const [activePillar, setActivePillar] = useState<CityPillar | "ALL">("ALL");
  const [approvedItems, setApprovedItems] = useState<CityListingItem[]>([]);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      setIsDark(
        saved === "dark" ||
          document.documentElement.classList.contains("dark")
      );
    } catch {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<"light" | "dark">).detail;
      setIsDark(detail === "dark");
    };
    window.addEventListener("moova-theme-change", onTheme);
    return () => window.removeEventListener("moova-theme-change", onTheme);
  }, []);

  useEffect(() => {
    setLoadingCityLabel(null);
    const sync = () => {
      const places = getApprovedPlacesForCity(city.slug);
      setApprovedItems(
        places.map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: p.subtitle,
          pillar: p.pillar,
          image: p.coverImageUrl,
          logoUrl: p.logoUrl,
          ratingAvg: p.ratingAvg,
          ratingCount: p.ratingCount,
          href: getPlaceSeoPath(p),
        }))
      );
    };
    sync();
    window.addEventListener("moova-content-agent-change", sync);
    return () => window.removeEventListener("moova-content-agent-change", sync);
  }, [city.slug]);

  function handleNavigateCity(slug: string, label: string) {
    if (slug === city.slug) return;
    setLoadingCityLabel(label);
    startCityTransition(() => {
      router.push(`/cidades/${slug}`);
    });
  }

  const mergedItems = useMemo(() => {
    const seedForCity: CityListingItem[] = SEED_CITY_PLACES.filter(
      (p) => p.citySlug === city.slug && p.status === "APPROVED"
    ).map((p) => ({
      id: p.id,
      title: p.name,
      subtitle: p.subtitle,
      pillar: p.pillar,
      image: p.coverImageUrl,
      logoUrl: p.logoUrl,
      ratingAvg: p.ratingAvg,
      ratingCount: p.ratingCount,
      href: getPlaceSeoPath(p),
    }));

    const seen = new Set<string>();
    const combined: CityListingItem[] = [];
    for (const item of [...approvedItems, ...seedForCity, ...city.items]) {
      const k = item.title.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      combined.push(item);
    }
    return combined;
  }, [approvedItems, city.items, city.slug]);

  const filtered = useMemo(() => {
    if (activePillar === "ALL") return mergedItems;
    return mergedItems.filter((i) => i.pillar === activePillar);
  }, [activePillar, mergedItems]);

  return (
    <motion.div
      key={city.slug}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`min-h-screen pb-20 relative transition-colors duration-300 ${
        isDark
          ? "bg-[#0A0A0C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* Overlay suave de transição entre cidades */}
      <AnimatePresence>
        {(isPendingCity || loadingCityLabel) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className={`fixed inset-0 z-50 backdrop-blur-md flex flex-col items-center justify-center gap-4 ${
              isDark ? "bg-[#0A0A0C]/85" : "bg-[#FAF9F6]/80"
            }`}
          >
            <img
              src={isDark ? "/brand/White.svg" : "/brand/Color.svg"}
              alt="MOOVA"
              className="h-9 w-auto animate-pulse"
            />
            <div
              className={`w-40 h-1 rounded-full overflow-hidden ${
                isDark ? "bg-white/10" : "bg-zinc-200"
              }`}
            >
              <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 moova-loading-bar" />
            </div>
            <p
              className={`text-xs font-bold ${
                isDark ? "text-zinc-300" : "text-zinc-600"
              }`}
            >
              Carregando {loadingCityLabel ?? "cidade"}...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO "{Cidade} em um único lugar" */}
      <section className="relative h-[240px] sm:h-[290px] flex items-center justify-center overflow-hidden bg-zinc-900">
        <motion.img
          initial={{ scale: 1.06, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 0.78 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          src={city.heroImage}
          alt={city.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />
        <Link
          href="/cadastre-seu-negocio"
          className="absolute top-4 right-4 sm:right-6 z-20 px-4 py-2 rounded-full bg-[#FF0F5B] hover:bg-[#e00b4f] text-white text-xs font-bold shadow-md shadow-pink-500/25 transition-all hover:scale-[1.03]"
        >
          Cadastre seu negócio
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 text-center px-4 space-y-2"
        >
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-white">
            <MapPin className="w-3.5 h-3.5 text-[#FF0F5B]" />
            {city.name} - {city.state}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-lg">
            {city.name} em um único lugar
          </h1>
          <p className="text-xs sm:text-sm text-zinc-200 font-medium">
            Eventos, gastronomia verificada, hospedagem e turismo com benefícios Moova Pass
          </p>
        </motion.div>
      </section>

      {/* 4 PILARES EM GRADIENTE CONTÍNUO + BOTÃO TODOS */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-20 space-y-8">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isSelected = activePillar === pillar.id;
              return (
                <motion.div
                  key={pillar.id}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  className={`group/pillar rounded-full p-[2px] transition-all duration-300 shadow-lg ${
                    isSelected
                      ? "bg-gradient-to-r from-white via-amber-300 to-violet-300 scale-[1.02]"
                      : "bg-transparent hover:bg-gradient-to-r hover:from-violet-300 hover:via-white hover:to-amber-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActivePillar(isSelected ? "ALL" : pillar.id)
                    }
                    style={{ background: pillar.gradient }}
                    className="w-full py-3 px-4 rounded-full text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{pillar.label}</span>
                  </button>
                </motion.div>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActivePillar("ALL")}
            className={`shrink-0 px-4 py-3 rounded-full text-xs font-black border shadow-md transition-all cursor-pointer ${
              activePillar === "ALL"
                ? isDark
                  ? "bg-white text-zinc-950 border-white"
                  : "bg-zinc-900 text-white border-zinc-900"
                : isDark
                  ? "bg-[#141418] text-zinc-200 border-white/15 hover:border-white hover:text-white"
                  : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-900 hover:text-zinc-950"
            }`}
          >
            Todos
          </motion.button>
        </div>

        {/* GRID DE CARDS COM TRANSIÇÃO SUAVE AO TROCAR TÓPICOS */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePillar}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {filtered.map((item, idx) => {
              const pillarMeta = PILLARS.find((p) => p.id === item.pillar)!;
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.32,
                    delay: Math.min(idx * 0.04, 0.28),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -5 }}
                >
                  <Link
                    href={item.href}
                    className={`group h-full rounded-2xl overflow-hidden shadow-md hover:shadow-xl border transition-all flex flex-col ${
                      isDark
                        ? "bg-[#141418] border-white/10 hover:border-violet-500/40"
                        : "bg-white border-zinc-100"
                    }`}
                  >
                    <div
                      className={`relative aspect-[16/11] overflow-hidden ${
                        isDark ? "bg-zinc-800" : "bg-zinc-200"
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {typeof item.ratingAvg === "number" && (
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-amber-300 text-[11px] font-black shadow-sm">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {item.ratingAvg.toFixed(1)}
                        </span>
                      )}
                      {item.logoUrl && (
                        <img
                          src={item.logoUrl}
                          alt={`Logo ${item.title}`}
                          className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-xl bg-white p-1 object-contain shadow-md border border-zinc-200"
                        />
                      )}
                    </div>
                    <div
                      className="h-1 w-full"
                      style={{ background: pillarMeta.barGradient }}
                    />
                    <div className="p-4 text-center space-y-1 flex-1 flex flex-col justify-center">
                      <h2
                        className="font-bold text-sm leading-snug group-hover:opacity-85 transition-opacity"
                        style={{
                          color: isDark ? pillarMeta.darkText : pillarMeta.text,
                        }}
                      >
                        {item.title}
                      </h2>
                      <p
                        className={`text-[11px] ${
                          isDark ? "text-zinc-400" : "text-zinc-500"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* TODOS OS 27 ESTADOS DO BRASIL (COM TRANSIÇÃO SUAVE) */}
        <section
          className={`pt-8 border-t space-y-3 ${
            isDark ? "border-white/10" : "border-zinc-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                className={`text-sm font-black ${
                  isDark ? "text-zinc-100" : "text-zinc-800"
                }`}
              >
                Explore todos os estados do Brasil
              </h3>
              <p
                className={`text-[11px] ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                26 Estados + Distrito Federal
              </p>
            </div>
            <Link
              href="/cadastre-seu-negocio"
              className="text-xs font-bold text-[#FF0F5B] hover:underline"
            >
              Tem um negócio em outra cidade? Cadastre aqui →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_STATES.map((c) => {
              const isCurrent = c.slug === city.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => handleNavigateCity(c.slug, c.label)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                    isCurrent
                      ? isDark
                        ? "bg-white text-zinc-950 border-white shadow-sm"
                        : "bg-zinc-900 text-white border-zinc-900 shadow-sm"
                      : isDark
                        ? "bg-white/5 text-zinc-200 border-white/10 hover:border-violet-400 hover:text-violet-300"
                        : "bg-white text-zinc-700 border-zinc-200 hover:border-violet-500 hover:text-violet-700"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
