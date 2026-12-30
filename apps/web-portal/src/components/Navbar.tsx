"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { MagneticWrap } from "@/components/MoovaMotionPrimitives";
import {
  Search,
  MapPin,
  Coins,
  Ticket,
  Utensils,
  BookOpen,
  X,
  ChevronDown,
  ChevronRight,
  Camera,
  LocateFixed,
  ArrowUpRight,
  User,
  Users,
  ShieldCheck,
  Gift,
  LogOut,
} from "lucide-react";
import type {
  ActiveUserDTO,
  HomeEventDTO,
  HomeVenueDTO,
  HomeGuideDTO,
} from "@/lib/home-data";
import { NAVBAR_I18N, useMoovaLang, writeLangCookie, type LangCode } from "@/lib/i18n";

interface NavbarProps {
  isEditorial: boolean;
  activeUser: ActiveUserDTO;
  events: HomeEventDTO[];
  venues: HomeVenueDTO[];
  guides: HomeGuideDTO[];
  onSelectCategory: (tab: string) => void;
}

export function Navbar({
  isEditorial,
  activeUser,
  events,
  venues,
  guides,
  onSelectCategory,
}: NavbarProps) {
  const activeLang = useMoovaLang();
  const nt = NAVBAR_I18N[activeLang];
  const [query, setQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const [selectedCity, setSelectedCity] = useState("Brasília - DF");
  const [locating, setLocating] = useState(false);

  const avatarUrl =
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80";
  const userInitials = activeUser.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  useEffect(() => {
    if (!accountOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setAccountOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [accountOpen]);

  const cityOptions = [
    { label: "Brasília - DF", slug: "brasilia" },
    { label: "São Paulo - SP", slug: "sao-paulo" },
    { label: "Rio de Janeiro - RJ", slug: "rio-de-janeiro" },
    { label: "Belo Horizonte - MG", slug: "belo-horizonte" },
    { label: "Goiânia - GO", slug: "goiania" },
    { label: "Curitiba - PR", slug: "curitiba" },
    { label: "Salvador - BA", slug: "salvador" },
    { label: "Florianópolis - SC", slug: "florianopolis" },
    { label: "Recife - PE", slug: "recife" },
    { label: "Fortaleza - CE", slug: "fortaleza" },
    { label: "Porto Alegre - RS", slug: "porto-alegre" },
    { label: "Manaus - AM", slug: "manaus" },
  ];

  function handleDetectLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setSelectedCity("Perto de você (GPS)");
        setLocating(false);
        setCityOpen(false);
      },
      () => {
        setLocating(false);
      },
      { timeout: 6000 }
    );
  }

  const exploreItems = [
    {
      title:
        activeLang === "en"
          ? "Brasília Regions"
          : activeLang === "es"
            ? "Regiones de Brasilia"
            : "Regiões de Brasília",
      subtitle: "Plano Piloto, Lago Sul, Sudoeste",
      href: "/",
      thumb: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=200",
    },
    {
      title:
        activeLang === "en"
          ? "For Producers"
          : activeLang === "es"
            ? "Para Productores"
            : "Para Produtores",
      subtitle:
        activeLang === "en"
          ? "Smartboard, Split & Tiers"
          : activeLang === "es"
            ? "Smartboard, Split y Lotes"
            : "Smartboard, Split e Lotes",
      href: "/para-produtores",
      thumb: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200",
      highlight: true,
    },
    {
      title:
        activeLang === "en"
          ? "Parties & Shows"
          : activeLang === "es"
            ? "Fiestas y Shows"
            : "Festas & Shows",
      subtitle:
        activeLang === "en"
          ? `${events.length} featured events`
          : activeLang === "es"
            ? `${events.length} eventos destacados`
            : `${events.length} eventos em destaque`,
      href: "/",
      thumb: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=200",
    },
    {
      title:
        activeLang === "en"
          ? "Restaurants & Guides"
          : activeLang === "es"
            ? "Restaurantes y Guías"
            : "Restaurantes & Guias",
      subtitle:
        activeLang === "en"
          ? `${venues.length} verified places`
          : activeLang === "es"
            ? `${venues.length} lugares verificados`
            : `${venues.length} lugares verificados`,
      href: "/lugares/casa-cerrado-contemporaneo-asa-sul",
      thumb: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200",
    },
    {
      title:
        activeLang === "en"
          ? "My Squad"
          : activeLang === "es"
            ? "Mi Grupo"
            : "Minha Galera",
      subtitle:
        activeLang === "en"
          ? "Groups & split payments"
          : activeLang === "es"
            ? "Grupos y pago dividido"
            : "Grupos e pagamento rateado",
      href: "/squads",
      thumb: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200",
    },
    {
      title:
        activeLang === "en"
          ? "MOOVA Guides & Blog"
          : activeLang === "es"
            ? "Guías y Blog MOOVA"
            : "Guias & Blog MOOVA",
      subtitle:
        activeLang === "en"
          ? "Itineraries, rooftops & city tips"
          : activeLang === "es"
            ? "Rutas, rooftops y tips locales"
            : "Roteiros, rooftops e dicas da cidade",
      href: "/guias",
      thumb: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200",
    },
    {
      title:
        activeLang === "en"
          ? "MOOVA Photos (AI)"
          : activeLang === "es"
            ? "MOOVA Fotos (IA)"
            : "MOOVA Fotos (IA)",
      subtitle:
        activeLang === "en"
          ? "Find your official photos by face"
          : activeLang === "es"
            ? "Encuentra tus fotos por rostro"
            : "Encontre suas fotos oficiais pelo rosto",
      href: "/fotos",
      thumb: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200",
    },
  ];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { events: [], venues: [], guides: [] };
    return {
      events: events
        .filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q) ||
            (e.neighborhood ?? "").toLowerCase().includes(q)
        )
        .slice(0, 3),
      venues: venues
        .filter(
          (v) =>
            v.name.toLowerCase().includes(q) ||
            v.cuisineType.toLowerCase().includes(q) ||
            (v.neighborhood ?? "").toLowerCase().includes(q)
        )
        .slice(0, 3),
      guides: guides
        .filter((g) => g.title.toLowerCase().includes(q))
        .slice(0, 2),
    };
  }, [query, events, venues, guides]);

  const hasResults =
    results.events.length > 0 ||
    results.venues.length > 0 ||
    results.guides.length > 0;

  const moovsReais = (activeUser.moovsBalanceCents / 100).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    }
  );

  const firstName = activeUser.name.split(" ")[0] ?? "Visitante";
  const isFemale = firstName.toLowerCase().endsWith("a");
  const greeting = isFemale ? `Bem-vinda, ${firstName}` : `Bem-vindo, ${firstName}`;

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`sticky top-0 z-50 transition-colors duration-500 backdrop-blur-md border-b ${
        isEditorial
          ? "bg-[#FAF9F6]/85 border-[#E7E5E0] text-[#141416]"
          : "bg-[#0A0A0C]/80 border-white/10 text-[#FAFAFC]"
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-5">
        {/* Logo Maior + Seletor de Cidade */}
        <div className="flex items-center gap-5 shrink-0">
          <MagneticWrap strength={4}>
            <motion.button
              type="button"
              onClick={() => onSelectCategory("Explorar Tudo")}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="flex items-center cursor-pointer"
              aria-label="MOOVA Home"
            >
              <img
                src={isEditorial ? "/brand/Color.svg" : "/brand/White.svg"}
                alt="MOOVA"
                className="h-10 sm:h-11 w-auto object-contain"
              />
            </motion.button>
          </MagneticWrap>

          {/* Seletor de Localização (GPS + Estados/Cidades) */}
          <div className="relative hidden sm:block">
            <motion.button
              type="button"
              onClick={() => setCityOpen((o) => !o)}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-full border transition-colors cursor-pointer ${
                isEditorial
                  ? "bg-white border-[#E7E5E0] text-[#3F3F46] hover:border-zinc-400"
                  : "bg-white/5 border-white/10 text-zinc-200 hover:bg-white/10"
              }`}
            >
              <MapPin className="w-4 h-4 text-violet-500" />
              <span>{selectedCity}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                  cityOpen ? "rotate-180" : ""
                }`}
              />
            </motion.button>

            <AnimatePresence>
              {cityOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute left-0 mt-2.5 w-64 rounded-2xl bg-white text-[#141416] shadow-2xl border border-zinc-200 p-2 z-50 space-y-1.5"
                >
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold cursor-pointer transition-colors"
                  >
                    <LocateFixed className="w-4 h-4 shrink-0" />
                    <span>
                      {locating
                        ? "Detectando localização..."
                        : "Usar minha localização atual"}
                    </span>
                  </button>

                  <div className="border-t border-zinc-100 pt-1 max-h-60 overflow-y-auto space-y-0.5">
                    {cityOptions.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/cidades/${c.slug}`}
                        onClick={() => {
                          setSelectedCity(c.label);
                          setCityOpen(false);
                        }}
                        className={`block px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          selectedCity === c.label
                            ? "bg-zinc-900 text-white"
                            : "text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Botão Feed — Mini Rede Social de Produtores */}
          <Link
            href="/feed"
            className={`inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-2 rounded-full border transition-all hover:scale-[1.03] ${
              isEditorial
                ? "bg-gradient-to-r from-violet-600/10 to-fuchsia-600/10 border-violet-300/70 text-violet-700 hover:from-violet-600 hover:to-fuchsia-600 hover:text-white hover:border-transparent"
                : "bg-white/10 border-violet-500/35 text-violet-200 hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-600 hover:text-white hover:border-transparent"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse" />
            <span>Feed</span>
          </Link>
        </div>

        {/* Busca Global com Autocomplete */}
        <div className="relative flex-1 max-w-xl">
          <div
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full border transition-all duration-300 ${
              isSearchFocused ? "ring-2 ring-violet-500/20" : "ring-0 ring-transparent"
            } ${
              isEditorial
                ? "bg-white border-[#E7E5E0] focus-within:border-violet-600 text-[#141416] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                : "bg-white/5 border-white/10 focus-within:border-violet-500 text-white"
            }`}
          >
            <Search className="w-4 h-4 opacity-55 shrink-0" />
            <input
              type="text"
              value={query}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={nt.searchPlaceholder}
              className="w-full bg-transparent text-sm outline-none placeholder:opacity-55"
            />
            {query ? (
              <button
                onClick={() => setQuery("")}
                className="opacity-60 hover:opacity-100 cursor-pointer transition-opacity"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <AnimatePresence>
            {isSearchFocused && query.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute left-0 right-0 mt-2 rounded-2xl border shadow-2xl overflow-hidden p-2 ${
                  isEditorial
                    ? "bg-white border-[#E7E5E0] text-[#141416]"
                    : "bg-[#141418] border-white/10 text-white"
                }`}
              >
                {!hasResults ? (
                  <p className="text-xs opacity-60 px-3 py-4 text-center">
                    Nenhum resultado para &ldquo;{query}&rdquo; em Brasília.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {results.events.length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-semibold opacity-50 px-3 py-1">
                          Eventos
                        </p>
                        {results.events.map((ev, idx) => (
                          <motion.div
                            key={ev.id}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.22,
                              delay: idx * 0.04,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm cursor-pointer transition-colors ${
                              isEditorial
                                ? "hover:bg-zinc-100"
                                : "hover:bg-white/5"
                            }`}
                          >
                            <Ticket className="w-4 h-4 text-violet-500 shrink-0" />
                            <div className="truncate">
                              <p className="font-medium truncate">{ev.title}</p>
                              <p className="text-xs opacity-60 truncate">
                                {ev.neighborhood} • {ev.category}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {results.venues.length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-semibold opacity-50 px-3 py-1">
                          Onde Comer
                        </p>
                        {results.venues.map((v, idx) => (
                          <motion.div
                            key={v.id}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.22,
                              delay: (results.events.length + idx) * 0.04,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm cursor-pointer transition-colors ${
                              isEditorial
                                ? "hover:bg-zinc-100"
                                : "hover:bg-white/5"
                            }`}
                          >
                            <Utensils className="w-4 h-4 text-amber-500 shrink-0" />
                            <div className="truncate">
                              <p className="font-medium truncate">{v.name}</p>
                              <p className="text-xs opacity-60 truncate">
                                {v.cuisineType} • {v.neighborhood}
                              </p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {results.guides.length > 0 && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-semibold opacity-50 px-3 py-1">
                          Guias Moova
                        </p>
                        {results.guides.map((g, idx) => (
                          <motion.div
                            key={g.id}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.22,
                              delay:
                                (results.events.length +
                                  results.venues.length +
                                  idx) *
                                0.04,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            <Link
                              href={`/guias/${g.slug}`}
                              onClick={() => setIsSearchFocused(false)}
                              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm cursor-pointer transition-colors ${
                                isEditorial
                                  ? "hover:bg-zinc-100"
                                  : "hover:bg-white/5"
                              }`}
                            >
                              <BookOpen className="w-4 h-4 text-emerald-500 shrink-0" />
                              <p className="font-medium truncate">{g.title}</p>
                            </Link>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navegação Direita (EXPLORAR, MINHA GALERA, PARA PRODUTORES | Avatar + Nome | Moova Pass) */}
        <div className="flex items-center gap-5 shrink-0">
          {/* Dropdown EXPLORAR */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setExploreOpen((o) => !o)}
              onBlur={() => setTimeout(() => setExploreOpen(false), 180)}
              className={`group relative py-1 inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                isEditorial
                  ? "text-zinc-800 hover:text-black"
                  : "text-white hover:text-zinc-300"
              }`}
            >
              <span>{nt.explore}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                  exploreOpen ? "rotate-180" : ""
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${
                  isEditorial
                    ? "bg-violet-600"
                    : "bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300"
                }`}
              />
            </button>

            <AnimatePresence>
              {exploreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-3 w-72 rounded-2xl bg-white text-[#141416] shadow-2xl border border-zinc-200 p-2 space-y-1 z-50"
                >
                  {exploreItems.map((item) => (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={() => setExploreOpen(false)}
                      className={`flex items-center gap-3 p-2 rounded-xl transition-colors ${
                        item.highlight
                          ? "bg-zinc-100 hover:bg-zinc-200/80"
                          : "hover:bg-zinc-100"
                      }`}
                    >
                      <img
                        src={item.thumb}
                        alt={item.title}
                        className="w-11 h-11 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold truncate ${
                            item.highlight ? "text-rose-500" : "text-zinc-900"
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/squads"
            className={`group relative py-1 hidden lg:inline-flex items-center text-xs font-black uppercase tracking-wider transition-colors ${
              isEditorial
                ? "text-zinc-800 hover:text-black"
                : "text-white hover:text-zinc-300"
            }`}
          >
            <span>{nt.mySquad}</span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${
                isEditorial
                  ? "bg-violet-600"
                  : "bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300"
              }`}
            />
          </Link>

          <Link
            href="/para-produtores"
            className={`group relative py-1 hidden xl:inline-flex items-center text-xs font-black uppercase tracking-wider transition-colors ${
              isEditorial
                ? "text-zinc-800 hover:text-black"
                : "text-white hover:text-zinc-300"
            }`}
          >
            <span>{nt.forProducers}</span>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out ${
                isEditorial
                  ? "bg-violet-600"
                  : "bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300"
              }`}
            />
          </Link>

          <span
            className={`hidden md:block h-5 w-px ${
              isEditorial ? "bg-zinc-200" : "bg-white/15"
            }`}
          />

          {/* Atalho Direto: Ícone da Logo MOOVA -> Meus Ingressos (/ingressos) */}
          <Link
            href="/ingressos"
            title="Meus Ingressos"
            aria-label="Ir direto para Meus Ingressos"
            className="group relative hidden md:inline-flex items-center justify-center px-1 py-1 transition-transform duration-200 hover:scale-110 cursor-pointer"
          >
            <img
              src="/brand/Simbolo.svg"
              alt="Meus Ingressos"
              className={`h-5 w-auto object-contain transition-opacity duration-200 group-hover:opacity-80 ${
                isEditorial ? "brightness-0" : ""
              }`}
            />
          </Link>

          {/* Menu da Conta no Clique (Avatar circular + Primeiro Nome) */}
          <div ref={accountMenuRef} className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              className={`flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full border transition-all cursor-pointer ${
                accountOpen
                  ? isEditorial
                    ? "bg-violet-50 border-violet-500 text-zinc-900 shadow-sm ring-2 ring-violet-500/20"
                    : "bg-white/15 border-violet-400/70 text-white ring-2 ring-violet-500/25"
                  : isEditorial
                    ? "bg-white border-zinc-300/90 hover:border-violet-500 hover:bg-violet-50/40 text-zinc-900 shadow-xs"
                    : "bg-white/5 border-white/20 hover:border-violet-400/70 hover:bg-white/10 text-white"
              }`}
              title={greeting}
            >
              <span className="relative inline-flex shrink-0">
                {!avatarError ? (
                  <img
                    src={avatarUrl}
                    alt={activeUser.name}
                    onError={() => setAvatarError(true)}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/40"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white text-xs font-black flex items-center justify-center ring-2 ring-violet-500/40">
                    {userInitials}
                  </span>
                )}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0A0A0C]" />
              </span>
              <span className="text-sm font-semibold">{firstName}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                  accountOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Moderno ao Clicar */}
            <AnimatePresence>
              {accountOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute right-0 mt-2.5 w-80 rounded-[1.5rem] shadow-2xl border p-3 z-50 ${
                    isEditorial
                      ? "bg-white text-[#141416] border-zinc-200/90"
                      : "bg-[#131318] text-white border-white/10"
                  }`}
                >
                  {/* Cabeçalho do Perfil */}
                  <div className="flex items-center gap-3 px-2 pt-1 pb-3">
                    {!avatarError ? (
                      <img
                        src={avatarUrl}
                        alt={activeUser.name}
                        onError={() => setAvatarError(true)}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-violet-500/50 shrink-0"
                      />
                    ) : (
                      <span className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white text-sm font-black flex items-center justify-center ring-2 ring-violet-500/50 shrink-0">
                        {userInitials}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-extrabold truncate">
                          {activeUser.name}
                        </p>
                      </div>
                      <p className="text-[11px] opacity-60 truncate">
                        {activeUser.email}
                      </p>
                      <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-violet-500/15 text-violet-500 border border-violet-500/25">
                        {nt.passActive}
                      </span>
                    </div>
                  </div>

                  {/* Card UI de Saldo Moovs */}
                  <Link
                    href="/wallet"
                    onClick={() => setAccountOpen(false)}
                    className="group/card relative block overflow-hidden rounded-2xl bg-gradient-to-br from-[#141022] via-[#211338] to-[#0D231E] text-white p-3.5 mb-2.5 border border-white/10 shadow-lg hover:shadow-violet-500/20 transition-all"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-emerald-400/20 blur-2xl"
                    />
                    <div className="relative flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                          <Coins className="w-3 h-3" />
                          {nt.moovsBalance}
                        </p>
                        <p className="text-2xl font-black tracking-tight mt-0.5 leading-none">
                          {moovsReais}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                        {nt.cashbackActive}
                      </span>
                    </div>
                    <div className="relative mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-300">
                      <span>{nt.useInTickets}</span>
                      <span className="font-bold text-white inline-flex items-center gap-0.5 group-hover/card:translate-x-0.5 transition-transform">
                        {nt.walletLink} <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>

                  {/* Opções de Navegação */}
                  <div className="space-y-0.5">
                    {[
                      {
                        href: "/ingressos",
                        label:
                          activeLang === "en"
                            ? "My Tickets"
                            : activeLang === "es"
                              ? "Mis Entradas"
                              : "Meus Ingressos",
                        sub:
                          activeLang === "en"
                            ? "Dynamic QR, bar & parking passes"
                            : activeLang === "es"
                              ? "QR dinámico, bar y estacionamiento"
                              : "QR Code dinâmico, bar e estacionamento",
                        icon: Ticket,
                        badgeClass: "bg-violet-500/12 text-violet-500",
                      },
                      {
                        href: "/wallet",
                        label:
                          activeLang === "en"
                            ? "Wallet & Moova Pay"
                            : activeLang === "es"
                              ? "Billetera y Moova Pay"
                              : "Carteira & Moova Pay",
                        sub:
                          activeLang === "en"
                            ? "Virtual NFC card, Pix top-up & history"
                            : activeLang === "es"
                              ? "Tarjeta NFC, recarga Pix y extracto"
                              : "Cartão virtual NFC, recarga Pix e extrato",
                        icon: Coins,
                        badgeClass: "bg-emerald-500/12 text-emerald-500",
                      },
                      {
                        href: "/fotos",
                        label: nt.myPhotos,
                        sub: nt.myPhotosSub,
                        icon: Camera,
                        badgeClass: "bg-fuchsia-500/12 text-fuchsia-500",
                      },
                      {
                        href: "/conta",
                        label: nt.personalData,
                        sub: nt.personalDataSub,
                        icon: User,
                        badgeClass: "bg-sky-500/12 text-sky-500",
                      },
                      {
                        href: "/conta",
                        label: nt.idVerify,
                        sub: nt.idVerifySub,
                        icon: ShieldCheck,
                        badgeClass: "bg-emerald-500/12 text-emerald-500",
                      },
                      {
                        href: "/sorteios",
                        label: nt.raffles,
                        sub: nt.rafflesSub,
                        icon: Gift,
                        badgeClass: "bg-amber-500/12 text-amber-500",
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setAccountOpen(false)}
                          className={`group/item flex items-center gap-3 px-2.5 py-2 rounded-xl transition-colors ${
                            isEditorial
                              ? "hover:bg-zinc-100/90"
                              : "hover:bg-white/[0.06]"
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${item.badgeClass}`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold leading-tight truncate">
                              {item.label}
                            </p>
                            <p className="text-[10.5px] opacity-55 truncate mt-0.5">
                              {item.sub}
                            </p>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 opacity-30 group-hover/item:opacity-80 group-hover/item:translate-x-0.5 transition-all shrink-0" />
                        </Link>
                      );
                    })}
                  </div>

                  {/* Rodapé Sair */}
                  <div
                    className={`mt-2 pt-2 border-t ${
                      isEditorial ? "border-zinc-100" : "border-white/10"
                    }`}
                  >
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                        isEditorial
                          ? "text-red-600 hover:bg-red-50"
                          : "text-red-400 hover:bg-red-500/10"
                      }`}
                    >
                      <LogOut className="w-4 h-4" />
                      {nt.signOut}
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <MagneticWrap strength={4}>
            <Link
              href="/moova-pass"
              className="group inline-flex p-[1.5px] rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 moova-border-beam shadow-sm hover:shadow-md hover:shadow-violet-500/20 transition-all"
            >
              <span className="relative overflow-hidden px-4 py-2 rounded-[10px] bg-[#0B0B0E] text-white text-xs font-bold tracking-tight group-hover:bg-zinc-900 transition-colors">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
                <span className="relative z-10">Moova Pass</span>
              </span>
            </Link>
          </MagneticWrap>

          {/* Bandeirinhas de Idioma (BR / US / ES) */}
          <div
            className={`hidden sm:inline-flex items-center gap-1 p-1 rounded-full border ${
              isEditorial
                ? "bg-white border-zinc-200 shadow-xs"
                : "bg-white/5 border-white/15"
            }`}
            role="group"
            aria-label="Selecionar idioma"
          >
            {(
              [
                {
                  code: "pt-BR" as LangCode,
                  label: "Português (Brasil)",
                  svg: (
                    <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] block">
                      <rect width="24" height="16" fill="#009B3A" />
                      <polygon points="12,2 22,8 12,14 2,8" fill="#FEDF00" />
                      <circle cx="12" cy="8" r="3.2" fill="#002776" />
                    </svg>
                  ),
                },
                {
                  code: "en" as LangCode,
                  label: "English (US)",
                  svg: (
                    <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] block">
                      <rect width="24" height="16" fill="#B22234" />
                      <rect y="2" width="24" height="2" fill="#FFFFFF" />
                      <rect y="6" width="24" height="2" fill="#FFFFFF" />
                      <rect y="10" width="24" height="2" fill="#FFFFFF" />
                      <rect y="14" width="24" height="2" fill="#FFFFFF" />
                      <rect width="10" height="8.5" fill="#3C3B6E" />
                    </svg>
                  ),
                },
                {
                  code: "es" as LangCode,
                  label: "Español (ES)",
                  svg: (
                    <svg viewBox="0 0 24 16" className="w-4 h-3 rounded-[2px] block">
                      <rect width="24" height="16" fill="#AA151B" />
                      <rect y="4" width="24" height="8" fill="#F1BF00" />
                    </svg>
                  ),
                },
              ]
            ).map((flag) => {
              const isSelected = activeLang === flag.code;
              return (
                <button
                  key={flag.code}
                  type="button"
                  title={flag.label}
                  aria-label={flag.label}
                  aria-pressed={isSelected}
                  onClick={() => writeLangCookie(flag.code, true)}
                  className={`p-1 rounded-full transition-all cursor-pointer ${
                    isSelected
                      ? isEditorial
                        ? "bg-violet-100 ring-1 ring-[#b15edb] opacity-100 scale-105"
                        : "bg-white/15 ring-1 ring-[#ebcb7f] opacity-100 scale-105"
                      : "opacity-50 hover:opacity-100"
                  }`}
                >
                  {flag.svg}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
