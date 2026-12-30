"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  FileCode2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  Users,
  Utensils,
  X,
} from "lucide-react";
import type { HomeVenueDTO } from "@/lib/home-data";
import {
  getRestaurantHtmlMenu,
  saveRestaurantHtmlMenu,
} from "@/lib/restaurant-menu-store";
import {
  PlaceReviewsModal,
  type ModalReviewItem,
} from "@/components/PlaceReviewsModal";

interface EditorialRestaurant extends HomeVenueDTO {
  citySlug: string;
  cityLabel: string;
  isPartner: boolean;
  shifts: ("Almoço" | "Happy Hour" | "Jantar")[];
}

const EXTRA_EDITORIAL_VENUES: EditorialRestaurant[] = [
  {
    id: "gastro-extra-1",
    name: "Mangai Brasília — Culinária Nordestina",
    slug: "mangai-brasilia-id-gastro",
    cuisineType: "Nordestina & Regional",
    priceRange: 3,
    neighborhood: "SCE Sul • Ponte JK",
    coverImageUrl:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&auto=format&fit=crop&q=80",
    tags: ["Almoço em Família", "Vista Lago", "Buffet"],
    avgRating: 4.8,
    verifiedReviewsCount: 318,
    benefitTitle: "Sobremesa Cortesia Moova Pass",
    acceptsMoovsDiscount: true,
    maxMoovsDiscountCents: 2500,
    citySlug: "brasilia-df",
    cityLabel: "Brasília - DF",
    isPartner: true,
    shifts: ["Almoço", "Happy Hour", "Jantar"],
  },
  {
    id: "gastro-extra-2",
    name: "Trattoria da Orla — Massas Artesanais",
    slug: "trattoria-da-orla-lago-sul",
    cuisineType: "Italiana",
    priceRange: 4,
    neighborhood: "Lago Sul",
    coverImageUrl:
      "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=1000&auto=format&fit=crop&q=80",
    tags: ["Carta de Vinhos", "Jantar Romântico", "Massas Frescas"],
    avgRating: 4.9,
    verifiedReviewsCount: 184,
    benefitTitle: null,
    acceptsMoovsDiscount: false,
    maxMoovsDiscountCents: 0,
    citySlug: "brasilia-df",
    cityLabel: "Brasília - DF",
    isPartner: false,
    shifts: ["Almoço", "Jantar"],
  },
];

export function GastronomiaEditorialClient({
  venues,
}: {
  venues: HomeVenueDTO[];
}) {
  const [isDark, setIsDark] = useState(false);
  const [search, setSearch] = useState("");
  const [cuisineFilter, setCuisineFilter] = useState("ALL");
  const [priceFilter, setPriceFilter] = useState<number | "ALL">("ALL");
  const [onlyPartners, setOnlyPartners] = useState(false);

  // Filtros de Reserva (Dia, Turno, Pessoas)
  const [reservationDate, setReservationDate] = useState("2026-12-26");
  const [reservationShift, setReservationShift] = useState<
    "ALL" | "Almoço" | "Happy Hour" | "Jantar"
  >("ALL");
  const [partySize, setPartySize] = useState(2);

  // Popup de Avaliações
  const [activeReviewVenue, setActiveReviewVenue] =
    useState<EditorialRestaurant | null>(null);

  // Modal de Cardápio HTML (Visualizar ou Subir HTML)
  const [menuModalVenue, setMenuModalVenue] =
    useState<EditorialRestaurant | null>(null);
  const [menuHtmlContent, setMenuHtmlContent] = useState<string>("");
  const [menuEditorMode, setMenuEditorMode] = useState(false);
  const [menuSavedNotice, setMenuSavedNotice] = useState<string | null>(null);
  const [canManageMenus, setCanManageMenus] = useState(false);

  useEffect(() => {
    try {
      const role = (window.localStorage.getItem("moova_role") ?? "").toUpperCase();
      const params = new URLSearchParams(window.location.search);
      const isAuthorizedRole =
        role === "ADMIN" ||
        role === "SUPER_ADMIN" ||
        role === "PRODUCER" ||
        role === "OWNER";
      const isAuthorizedParam =
        params.get("admin") === "1" || params.get("parceiro") === "1";
      setCanManageMenus(isAuthorizedRole || isAuthorizedParam);
    } catch {
      setCanManageMenus(false);
    }
  }, []);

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

  const allRestaurants: EditorialRestaurant[] = useMemo(() => {
    const mapped: EditorialRestaurant[] = venues.map((v) => ({
      ...v,
      citySlug: "brasilia-df",
      cityLabel: "Brasília - DF",
      isPartner: Boolean(v.benefitTitle),
      shifts:
        v.cuisineType.toLowerCase().includes("brunch")
          ? ["Almoço", "Happy Hour"]
          : ["Almoço", "Happy Hour", "Jantar"],
    }));
    return [...mapped, ...EXTRA_EDITORIAL_VENUES];
  }, [venues]);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    for (const r of allRestaurants) set.add(r.cuisineType);
    return Array.from(set);
  }, [allRestaurants]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRestaurants.filter((r) => {
      if (cuisineFilter !== "ALL" && r.cuisineType !== cuisineFilter) {
        return false;
      }
      if (priceFilter !== "ALL" && r.priceRange !== priceFilter) {
        return false;
      }
      if (onlyPartners && !r.isPartner) {
        return false;
      }
      if (
        reservationShift !== "ALL" &&
        !r.shifts.includes(reservationShift)
      ) {
        return false;
      }
      if (q) {
        const hay = `${r.name} ${r.cuisineType} ${r.neighborhood ?? ""} ${r.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allRestaurants,
    search,
    cuisineFilter,
    priceFilter,
    onlyPartners,
    reservationShift,
  ]);

  function openHtmlMenuModal(venue: EditorialRestaurant, startInEdit = false) {
    setMenuModalVenue(venue);
    const existing = getRestaurantHtmlMenu(venue.slug);
    setMenuHtmlContent(
      existing ||
        `<!doctype html>\n<html lang="pt-BR">\n<body style="font-family:system-ui;padding:24px;">\n  <h2>${venue.name} — Cardápio Oficial</h2>\n  <p>${
          canManageMenus
            ? "Suba seu arquivo .html ou edite este cardápio diretamente aqui."
            : "O cardápio digital deste estabelecimento estará disponível em breve."
        }</p>\n</body>\n</html>`
    );
    setMenuEditorMode(canManageMenus ? startInEdit : false);
    setMenuSavedNotice(null);
  }

  function handleHtmlFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setMenuHtmlContent(reader.result);
        setMenuSavedNotice(`Arquivo "${file.name}" carregado! Clique em Salvar para publicar.`);
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function handleSaveHtmlMenu() {
    if (!menuModalVenue) return;
    saveRestaurantHtmlMenu(menuModalVenue.slug, menuHtmlContent);
    setMenuSavedNotice("Cardápio HTML salvo e publicado na página do restaurante!");
    setMenuEditorMode(false);
  }

  const cardSurface = isDark
    ? "bg-[#141418] border-white/10"
    : "bg-white border-[#E7E5E0] shadow-sm";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${
        isDark
          ? "bg-[#0A0A0C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* HERO EDITORIAL GASTRONÔMICO */}
      <section className="relative overflow-hidden border-b border-zinc-200/70 dark:border-white/10 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[11px] font-black uppercase tracking-widest">
                <Utensils className="w-3.5 h-3.5" /> Modo Editorial • Guia Gastronômico MOOVA
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
                Onde Comer &amp; Reservar Mesa
              </h1>
              <p className={`text-sm sm:text-base ${muted}`}>
                Restaurantes com avaliações 100% verificadas, cardápio digital em
                HTML, benefícios Moova Pass e reserva direta para o dia escolhido.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {canManageMenus && (
                <button
                  type="button"
                  onClick={() => openHtmlMenuModal(allRestaurants[0], true)}
                  className={`px-4 py-2.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isDark
                      ? "bg-white/5 border-white/15 hover:border-violet-400 text-white"
                      : "bg-white border-zinc-300 hover:border-violet-500 text-zinc-800"
                  }`}
                >
                  <Code2 className="w-4 h-4 text-violet-500" />
                  Subir Cardápio em HTML
                </button>
              )}
              <Link
                href="/cadastre-seu-negocio"
                className="px-4 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-black shadow-md"
              >
                Cadastrar Local →
              </Link>
            </div>
          </div>

          {/* BARRA DE BUSCA + DIA DA RESERVA + TURNO + PESSOAS */}
          <div className={`rounded-3xl border p-4 sm:p-5 space-y-4 ${cardSurface}`}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar restaurante, prato, bairro..."
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs outline-none focus:border-violet-500 ${
                    isDark
                      ? "bg-[#0A0A0C] border-white/15 text-white placeholder:text-zinc-500"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-900"
                  }`}
                />
              </div>

              <div className="md:col-span-3 relative">
                <Calendar className="w-4 h-4 text-violet-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={reservationDate}
                  onChange={(e) => setReservationDate(e.target.value)}
                  aria-label="Dia da reserva"
                  className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-xs font-bold outline-none focus:border-violet-500 ${
                    isDark
                      ? "bg-[#0A0A0C] border-white/15 text-white"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-900"
                  }`}
                />
              </div>

              <div className="md:col-span-2 relative">
                <Clock className="w-4 h-4 text-amber-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={reservationShift}
                  onChange={(e) =>
                    setReservationShift(
                      e.target.value as "ALL" | "Almoço" | "Happy Hour" | "Jantar"
                    )
                  }
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs font-bold outline-none focus:border-violet-500 ${
                    isDark
                      ? "bg-[#0A0A0C] border-white/15 text-white"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-900"
                  }`}
                >
                  <option value="ALL">Qualquer turno</option>
                  <option value="Almoço">Almoço</option>
                  <option value="Happy Hour">Happy Hour</option>
                  <option value="Jantar">Jantar</option>
                </select>
              </div>

              <div className="md:col-span-2 relative">
                <Users className="w-4 h-4 text-fuchsia-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                  className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-xs font-bold outline-none focus:border-violet-500 ${
                    isDark
                      ? "bg-[#0A0A0C] border-white/15 text-white"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-900"
                  }`}
                >
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "pessoa" : "pessoas"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* FILTROS SECUNDÁRIOS */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCuisineFilter("ALL")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                  cuisineFilter === "ALL"
                    ? "bg-violet-600 text-white border-violet-600"
                    : isDark
                      ? "bg-white/5 border-white/10 text-zinc-300"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-700"
                }`}
              >
                Todas as cozinhas
              </button>
              {cuisines.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() =>
                    setCuisineFilter(cuisineFilter === c ? "ALL" : c)
                  }
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    cuisineFilter === c
                      ? "bg-violet-600 text-white border-violet-600"
                      : isDark
                        ? "bg-white/5 border-white/10 text-zinc-300"
                        : "bg-[#FAF9F6] border-zinc-200 text-zinc-700"
                  }`}
                >
                  {c}
                </button>
              ))}

              <span className="mx-1 text-zinc-400">|</span>

              {[2, 3, 4].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriceFilter(priceFilter === p ? "ALL" : p)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                    priceFilter === p
                      ? "bg-amber-400 text-zinc-950 border-amber-400"
                      : isDark
                        ? "bg-white/5 border-white/10 text-zinc-300"
                        : "bg-[#FAF9F6] border-zinc-200 text-zinc-700"
                  }`}
                >
                  {"$".repeat(p)}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOnlyPartners((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  onlyPartners
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : isDark
                      ? "bg-white/5 border-white/10 text-zinc-300"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-700"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Apenas Parceiros Cadastrados
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* GRID DE RESTAURANTES */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className={muted}>
            Mostrando <strong>{filtered.length}</strong> opções para{" "}
            <strong>
              {new Date(`${reservationDate}T12:00:00`).toLocaleDateString("pt-BR")}
            </strong>{" "}
            • {partySize} {partySize === 1 ? "pessoa" : "pessoas"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((venue) => {
            const priceSymbols = "$".repeat(
              Math.max(1, Math.min(4, venue.priceRange))
            );
            const hasHtmlMenu = Boolean(getRestaurantHtmlMenu(venue.slug));
            return (
              <motion.article
                key={venue.id}
                whileHover={{ y: -4 }}
                className={`rounded-3xl overflow-hidden border flex flex-col justify-between transition-all ${cardSurface}`}
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-zinc-200">
                    <Link href={`/${venue.citySlug}/gastro/${venue.slug}`}>
                      <img
                        src={venue.coverImageUrl}
                        alt={venue.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </Link>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                    {/* Botão Clicável de Avaliações */}
                    <button
                      type="button"
                      onClick={() => setActiveReviewVenue(venue)}
                      className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black shadow-md cursor-pointer transition-transform hover:scale-105"
                      title="Ver avaliações, fotos e links Google/TripAdvisor"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {venue.avgRating.toFixed(1)}
                      <span className="font-semibold opacity-75">
                        ({venue.verifiedReviewsCount})
                      </span>
                    </button>

                    {/* Tag Parceiro Cadastrado */}
                    {venue.isPartner && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/95 text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                        <ShieldCheck className="w-3 h-3" />
                        Parceiro Cadastrado
                      </span>
                    )}

                    {/* Benefício Moova Pass */}
                    {venue.benefitTitle && (
                      <div className="absolute bottom-2.5 left-3 right-3 flex">
                        <span className="inline-flex items-center gap-1.5 max-w-full px-3 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span className="truncate">{venue.benefitTitle}</span>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-3">
                    <div className={`flex items-center justify-between text-xs ${muted}`}>
                      <span>{venue.cuisineType}</span>
                      <span className="font-bold tracking-wider">
                        {priceSymbols}
                      </span>
                    </div>

                    <div>
                      <Link
                        href={`/${venue.citySlug}/gastro/${venue.slug}`}
                        className="font-black text-lg leading-snug hover:text-violet-500 transition-colors"
                      >
                        {venue.name}
                      </Link>
                      <p className={`flex items-center gap-1 text-xs mt-1 ${muted}`}>
                        <MapPin className="w-3.5 h-3.5 text-fuchsia-500 shrink-0" />
                        {venue.neighborhood} • {venue.cityLabel}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {venue.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                            isDark
                              ? "bg-white/5 text-zinc-300"
                              : "bg-[#F4F3EF] text-zinc-600"
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex flex-col gap-2">
                  <div
                    className={
                      hasHtmlMenu || canManageMenus
                        ? "grid grid-cols-2 gap-2"
                        : "grid grid-cols-1 gap-2"
                    }
                  >
                    {(hasHtmlMenu || canManageMenus) && (
                      <button
                        type="button"
                        onClick={() => openHtmlMenuModal(venue, false)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          isDark
                            ? "bg-white/5 border-white/15 hover:border-violet-400 text-zinc-200"
                            : "bg-zinc-50 border-zinc-200 hover:border-violet-500 text-zinc-800"
                        }`}
                      >
                        <FileCode2 className="w-3.5 h-3.5 text-violet-500" />
                        {hasHtmlMenu ? "Ver Cardápio" : "Subir HTML"}
                      </button>
                    )}

                    <Link
                      href={`/${venue.citySlug}/gastro/${venue.slug}?data=${reservationDate}&pessoas=${partySize}`}
                      className="py-2.5 px-3 rounded-xl bg-zinc-900 dark:bg-violet-600 hover:bg-violet-700 text-white text-xs font-black text-center transition-colors"
                    >
                      Reservar Mesa →
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </main>

      {/* POPUP DE AVALIAÇÕES */}
      {activeReviewVenue && (
        <PlaceReviewsModal
          open={Boolean(activeReviewVenue)}
          onClose={() => setActiveReviewVenue(null)}
          placeName={activeReviewVenue.name}
          cityLabel={`${activeReviewVenue.neighborhood ?? ""} • ${activeReviewVenue.cityLabel}`}
          ratingAvg={activeReviewVenue.avgRating}
          ratingCount={activeReviewVenue.verifiedReviewsCount}
          isDark={isDark}
          reviews={[
            {
              id: `${activeReviewVenue.id}-r1`,
              userName: "Fernanda Lima",
              rating: 5,
              comment: `Comida espetacular no ${activeReviewVenue.name}! Reserva confirmada pela MOOVA e o desconto em Moovs entrou direto na conta.`,
              createdAt: "2026-12-19",
              verified: true,
              source: "MOOVA",
              photos: [activeReviewVenue.coverImageUrl],
            },
            {
              id: `${activeReviewVenue.id}-r2`,
              userName: "Gustavo Mendes",
              rating: 4,
              comment:
                "Ambiente muito aconchegante e drinks excelentes. Recomendo reservar com antecedência para sexta e sábado.",
              createdAt: "2026-12-15",
              verified: true,
              source: "Google",
            },
          ] as ModalReviewItem[]}
        />
      )}

      {/* MODAL DE CARDÁPIO HTML (VER OU SUBIR .HTML) */}
      {menuModalVenue && (
        <div
          onClick={() => setMenuModalVenue(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl p-6 space-y-4 ${
              isDark
                ? "bg-[#121217] border-white/15 text-white"
                : "bg-white border-zinc-200 text-zinc-900"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-violet-500">
                  Cardápio Digital Oficial (HTML)
                </p>
                <h2 className="text-xl font-black">{menuModalVenue.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                {canManageMenus && (
                  <button
                    type="button"
                    onClick={() => setMenuEditorMode((m) => !m)}
                    className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {menuEditorMode ? "Ver Preview" : "Subir / Editar HTML"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMenuModalVenue(null)}
                  className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {menuSavedNotice && (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2.5 text-xs font-bold text-emerald-500 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {menuSavedNotice}
              </div>
            )}

            {menuEditorMode ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="px-4 py-2 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-500 dark:text-violet-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Enviar arquivo .HTML do computador
                    <input
                      type="file"
                      accept=".html,.htm,text/html"
                      onChange={handleHtmlFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveHtmlMenu}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
                  >
                    Salvar &amp; Publicar Cardápio
                  </button>
                </div>
                <textarea
                  rows={12}
                  value={menuHtmlContent}
                  onChange={(e) => setMenuHtmlContent(e.target.value)}
                  className={`w-full rounded-2xl border p-4 font-mono text-xs outline-none focus:border-violet-500 ${
                    isDark
                      ? "bg-[#09090C] border-white/15 text-zinc-200"
                      : "bg-zinc-50 border-zinc-300 text-zinc-800"
                  }`}
                />
              </div>
            ) : (
              <div className="rounded-2xl overflow-hidden border border-zinc-300 dark:border-white/15 bg-white h-[460px]">
                <iframe
                  title={`Cardápio HTML ${menuModalVenue.name}`}
                  srcDoc={menuHtmlContent}
                  sandbox="allow-same-origin"
                  className="w-full h-full border-0"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
