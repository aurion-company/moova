"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  Images,
  Instagram,
  MapPin,
  Megaphone,
  MessageCircle,
  Music2,
  Navigation,
  Phone,
  Share2,
  Sparkles,
  Star,
  Ticket,
  Users,
  X,
  Youtube,
} from "lucide-react";
import type { PlaceHouseDTO } from "@/lib/places-data";
import {
  PlaceReviewsModal,
  type ModalReviewItem,
} from "@/components/PlaceReviewsModal";

export function PlaceShowcaseClient({ house }: { house: PlaceHouseDTO }) {
  const [isDark, setIsDark] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [reviews, setReviews] = useState<ModalReviewItem[]>(() => [
    {
      id: `${house.slug}-rev-1`,
      userName: "Mariana Duarte",
      rating: 5,
      comment: `Experiência impecável no ${house.name}! Estrutura sensacional, som limpo e entrada super rápida pelo QR Code dinâmico da MOOVA.`,
      createdAt: "2026-12-18",
      verified: true,
      source: "MOOVA",
      photos: [house.gallery[0], house.gallery[1]].filter(Boolean),
    },
    {
      id: `${house.slug}-rev-2`,
      userName: "Lucas Ferreira",
      rating: 5,
      comment:
        "Ambiente muito bem organizado, bar digital sem fila e equipe super atenciosa. Recomendo chegar cedo para aproveitar tudo.",
      createdAt: "2026-12-14",
      verified: true,
      source: "Google",
      photos: house.gallery[2] ? [house.gallery[2]] : [],
    },
    {
      id: `${house.slug}-rev-3`,
      userName: "Camila Rocha",
      rating: 4,
      comment:
        "Lugar lindo e programação excelente. O estacionamento enche rápido nos fins de semana, mas vale muito a visita!",
      createdAt: "2026-12-10",
      verified: false,
      source: "TripAdvisor",
    },
  ]);
  const [ratingCount, setRatingCount] = useState(house.ratingCount);
  const [ratingAvg, setRatingAvg] = useState(house.ratingAvg);

  function handleAddHouseReview(payload: {
    rating: number;
    comment: string;
    photos: string[];
  }) {
    const nextItem: ModalReviewItem = {
      id: `rev-${Date.now()}`,
      userName: "Ana Clara Silva",
      rating: payload.rating,
      comment: payload.comment,
      createdAt: new Date().toISOString().slice(0, 10),
      verified: true,
      source: "MOOVA",
      photos: payload.photos,
    };
    setReviews((prev) => [nextItem, ...prev]);
    setRatingAvg((prevAvg) =>
      Number(((prevAvg * ratingCount + payload.rating) / (ratingCount + 1)).toFixed(1))
    );
    setRatingCount((c) => c + 1);
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "light") {
        setIsDark(false);
      } else {
        setIsDark(true);
      }
    } catch {
      setIsDark(true);
    }
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<"light" | "dark">).detail;
      setIsDark(detail === "dark");
    };
    window.addEventListener("moova-theme-change", onTheme);
    return () => window.removeEventListener("moova-theme-change", onTheme);
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) =>
          i === null ? null : (i + 1) % house.gallery.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((i) =>
          i === null
            ? null
            : (i - 1 + house.gallery.length) % house.gallery.length
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, house.gallery.length]);

  const mapDelta = 0.008;
  const bbox = `${house.lng - mapDelta},${house.lat - mapDelta},${house.lng + mapDelta},${house.lat + mapDelta}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${house.lat},${house.lng}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${house.lat},${house.lng}`;
  const wazeUrl = `https://waze.com/ul?ll=${house.lat},${house.lng}&navigate=yes`;

  function handleShare() {
    if (typeof window === "undefined") return;
    navigator.clipboard?.writeText(window.location.href);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2200);
  }

  const surfaceCard = isDark
    ? "bg-[#131318] border-white/10"
    : "bg-white border-zinc-200/80 shadow-sm";
  const mutedText = isDark ? "text-zinc-400" : "text-zinc-600";
  const bodyText = isDark ? "text-zinc-300" : "text-zinc-700";

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${
        isDark
          ? "bg-[#09090C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* HERO CINEMATOGRÁFICO */}
      <section className="relative h-[340px] sm:h-[420px] flex items-end overflow-hidden bg-zinc-950">
        <motion.img
          initial={{ scale: 1.08, opacity: 0.55 }}
          animate={{ scale: 1, opacity: 0.72 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          src={house.coverImageUrl}
          alt={house.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 ${
            isDark
              ? "bg-gradient-to-t from-[#09090C] via-[#09090C]/60 to-black/30"
              : "bg-gradient-to-t from-black/85 via-black/45 to-black/25"
          }`}
        />

        {/* Barra superior de navegação + ações rápidas */}
        <div className="absolute top-5 inset-x-0 z-20 max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <Link
            href="/locais"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-bold text-white hover:bg-black/70 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Casas &amp; Palcos
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReviewsOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black shadow-md transition-transform hover:scale-105 cursor-pointer"
              title="Ver avaliações, fotos e links no Google/TripAdvisor"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              {ratingAvg.toFixed(1)}
              <span className="font-semibold opacity-75">
                ({ratingCount})
              </span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-bold text-white hover:bg-black/70 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              {copiedMsg ? "Link copiado!" : "Compartilhar"}
            </button>
          </div>
        </div>

        {/* Conteúdo inferior do Hero */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-8 space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md">
              {house.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold">
              {house.modeBadge}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-lg">
            {house.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-200 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-fuchsia-400 shrink-0" />
              {house.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-lime-400 shrink-0" />
              {house.capacity}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-300 shrink-0" />
              {house.hours}
            </span>
          </div>
        </motion.div>
      </section>

      {/* CORPO PRINCIPAL EM 2 COLUNAS */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* COLUNA ESQUERDA (8 COLS): SOBRE + GALERIA + PROGRAMAÇÃO */}
        <div className="lg:col-span-8 space-y-8">
          {/* SOBRE O LOCAL + COMODIDADES */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className={`rounded-3xl border p-6 sm:p-7 space-y-5 ${surfaceCard}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black tracking-tight">
                Sobre o Local
              </h2>
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
                {house.neighborhood} • {house.city}
              </span>
            </div>

            <p className={`text-sm sm:text-base leading-relaxed ${bodyText}`}>
              {house.description}
            </p>

            {/* Comodidades & Estrutura */}
            <div className="pt-2 space-y-2.5">
              <p
                className={`text-[11px] font-black uppercase tracking-wider ${mutedText}`}
              >
                Estrutura &amp; Comodidades
              </p>
              <div className="flex flex-wrap gap-2">
                {house.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      isDark
                        ? "bg-white/5 border-white/10 text-zinc-200"
                        : "bg-zinc-50 border-zinc-200 text-zinc-700"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </motion.section>

          {/* GALERIA DE FOTOS DO LOCAL (BENTO + LIGHTBOX) */}
          {house.gallery.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className={`rounded-3xl border p-6 sm:p-7 space-y-4 ${surfaceCard}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Images className="w-5 h-5 text-fuchsia-500" />
                  <h2 className="text-xl font-black tracking-tight">
                    Galeria de Fotos
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  className="text-xs font-bold text-violet-500 hover:underline cursor-pointer"
                >
                  Ver todas ({house.gallery.length})
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {house.gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`group relative overflow-hidden rounded-2xl cursor-pointer border ${
                      isDark ? "border-white/10 bg-zinc-900" : "border-zinc-200 bg-zinc-100"
                    } ${
                      idx === 0
                        ? "col-span-2 row-span-2 aspect-[16/11] sm:aspect-auto sm:h-full"
                        : "aspect-[4/3]"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${house.name} foto ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end justify-end p-2.5">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity px-2.5 py-1 rounded-full bg-black/70 text-white text-[10px] font-bold">
                        Ampliar
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.section>
          )}

          {/* PROGRAMAÇÃO & PRÓXIMAS FESTAS */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-500">
                  Agenda da Casa • {house.partiesPerWeekLabel}
                </p>
                <h2 className="text-2xl font-black tracking-tight mt-0.5">
                  Próximas Festas &amp; Programação
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {house.parties.map((party) => (
                <motion.div
                  key={party.id}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-colors ${surfaceCard} hover:border-violet-500/50`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}
                      >
                        {party.genre}
                      </span>
                      {party.mode === "TICKETS" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-lime-400/20 text-lime-500 dark:text-lime-300 text-[10px] font-black">
                          <Ticket className="w-3 h-3" /> Ingressos &amp; Lotes
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-500 dark:text-violet-300 text-[10px] font-black">
                          <Megaphone className="w-3 h-3" /> Só Divulgação
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-black leading-snug">
                      {party.title}
                    </h3>

                    <div className={`flex items-center gap-3 text-xs ${mutedText}`}>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-violet-500" />
                        {party.dayLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-fuchsia-500" />
                        {party.timeLabel}
                      </span>
                    </div>

                    {party.guestListNote && (
                      <p
                        className={`text-xs rounded-xl p-2.5 border ${
                          isDark
                            ? "text-zinc-300 bg-white/5 border-white/10"
                            : "text-zinc-700 bg-zinc-50 border-zinc-200"
                        }`}
                      >
                        {party.guestListNote}
                      </p>
                    )}
                  </div>

                  {party.mode === "TICKETS" && party.eventHref ? (
                    <div
                      className={`pt-3 border-t flex items-center justify-between ${
                        isDark ? "border-white/10" : "border-zinc-200"
                      }`}
                    >
                      <span
                        className={`text-sm font-black ${
                          isDark ? "text-lime-300" : "text-emerald-700"
                        }`}
                      >
                        {party.priceLabel}
                      </span>
                      <Link
                        href={party.eventHref}
                        className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black inline-flex items-center gap-1 shadow-md"
                      >
                        Comprar <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div
                      className={`pt-3 border-t ${
                        isDark ? "border-white/10" : "border-zinc-200"
                      }`}
                    >
                      <a
                        href={`https://wa.me/${house.whatsapp}?text=${encodeURIComponent(
                          `Olá! Vi a festa "${party.title}" na MOOVA e gostaria de colocar meu nome na lista / saber mais.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className={`w-full py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          isDark
                            ? "bg-white/10 hover:bg-white/15 text-white"
                            : "bg-zinc-900 hover:bg-zinc-800 text-white"
                        }`}
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                        Lista Amiga / Info via WhatsApp
                      </a>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </section>
        </div>

        {/* COLUNA DIREITA STICKY (4 COLS): REDES SOCIAIS + LOCALIZAÇÃO + B2B */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* REDES SOCIAIS & CANAIS OFICIAIS */}
          <div className={`rounded-3xl border p-6 space-y-4 ${surfaceCard}`}>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-fuchsia-500">
                Canais Oficiais
              </p>
              <h3 className="text-lg font-black mt-0.5">
                Redes Sociais &amp; Contato
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              {house.socials.instagram && (
                <a
                  href={house.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all hover:border-fuchsia-500/50 ${
                    isDark
                      ? "bg-white/5 border-white/10 text-zinc-100"
                      : "bg-zinc-50 border-zinc-200 text-zinc-900"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 font-bold">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-violet-600 text-white flex items-center justify-center">
                      <Instagram className="w-4 h-4" />
                    </span>
                    <span>
                      Instagram
                      <span className={`block text-[11px] font-medium ${mutedText}`}>
                        {house.instagram}
                      </span>
                    </span>
                  </span>
                  <ExternalLink className={`w-3.5 h-3.5 ${mutedText}`} />
                </a>
              )}

              <a
                href={`https://wa.me/${house.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center justify-between p-3 rounded-2xl border transition-all hover:border-emerald-500/60 ${
                  isDark
                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-200"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                }`}
              >
                <span className="inline-flex items-center gap-2.5 font-bold">
                  <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <span>
                    WhatsApp Oficial
                    <span className="block text-[11px] font-medium opacity-80">
                      Reservas, camarotes e lista
                    </span>
                  </span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-75" />
              </a>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {house.socials.tiktok && (
                  <a
                    href={house.socials.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border font-bold transition-colors ${
                      isDark
                        ? "bg-white/5 border-white/10 hover:bg-white/10 text-zinc-200"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-800"
                    }`}
                  >
                    <Music2 className="w-3.5 h-3.5 text-cyan-400" />
                    TikTok
                  </a>
                )}
                {house.socials.spotify && (
                  <a
                    href={house.socials.spotify}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border font-bold transition-colors ${
                      isDark
                        ? "bg-white/5 border-white/10 hover:bg-white/10 text-zinc-200"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-800"
                    }`}
                  >
                    <Music2 className="w-3.5 h-3.5 text-emerald-400" />
                    Spotify
                  </a>
                )}
                {house.socials.youtube && (
                  <a
                    href={house.socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border font-bold transition-colors ${
                      isDark
                        ? "bg-white/5 border-white/10 hover:bg-white/10 text-zinc-200"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-800"
                    }`}
                  >
                    <Youtube className="w-3.5 h-3.5 text-red-500" />
                    YouTube
                  </a>
                )}
                {house.socials.website && (
                  <a
                    href={house.socials.website}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border font-bold transition-colors ${
                      isDark
                        ? "bg-white/5 border-white/10 hover:bg-white/10 text-zinc-200"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-800"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-violet-400" />
                    Site Oficial
                  </a>
                )}
              </div>

              <div
                className={`flex items-center gap-2 pt-2 text-[11px] font-semibold ${mutedText}`}
              >
                <Phone className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                <span>Telefone: {house.phone}</span>
              </div>
            </div>
          </div>

          {/* LOCALIZAÇÃO & MAPA INTERATIVO */}
          <div className={`rounded-3xl border p-6 space-y-4 ${surfaceCard}`}>
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-violet-500">
                Como Chegar
              </p>
              <h3 className="text-lg font-black mt-0.5">Localização</h3>
            </div>

            <div
              className={`rounded-2xl overflow-hidden border h-48 ${
                isDark
                  ? "border-white/10 bg-zinc-900"
                  : "border-zinc-200 bg-zinc-100"
              }`}
            >
              <iframe
                title={`Mapa de ${house.name}`}
                src={osmEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold leading-snug flex items-start gap-2">
                <MapPin className="w-4 h-4 text-fuchsia-500 shrink-0 mt-0.5" />
                <span>
                  {house.address}
                  <span className={`block text-[11px] font-normal ${mutedText}`}>
                    CEP: {house.cep}
                  </span>
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                Google Maps
              </a>
              <a
                href={wazeUrl}
                target="_blank"
                rel="noreferrer"
                className={`py-2.5 px-3 rounded-xl border text-xs font-black inline-flex items-center justify-center gap-1.5 transition-colors ${
                  isDark
                    ? "bg-white/5 border-white/15 hover:bg-white/10 text-white"
                    : "bg-zinc-100 border-zinc-200 hover:bg-zinc-200 text-zinc-900"
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-sky-400" />
                Abrir no Waze
              </a>
            </div>
          </div>

          {/* CTA PARA DONOS DE LOCAL */}
          <div className="rounded-3xl bg-gradient-to-br from-violet-950 via-[#151226] to-fuchsia-950 border border-violet-500/35 p-6 text-white space-y-3 shadow-lg">
            <p className="text-[11px] font-black uppercase tracking-wider text-lime-300 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Para Donos de Local
            </p>
            <h3 className="text-base font-black leading-snug">
              Divulgue seu local, agenda semanal ou venda ingressos com lotes
            </h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Publique a programação apenas para divulgação ou ative lotes,
              virada automática e QR Code dinâmico TOTP no painel.
            </p>
            <Link
              href="/cadastre-seu-negocio"
              className="block w-full py-2.5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-center text-xs font-black transition-colors"
            >
              Cadastrar Local →
            </Link>
          </div>
        </aside>
      </main>

      {/* POPUP INTERATIVO DE AVALIAÇÕES, FOTOS & LINKS EXTERNOS */}
      <PlaceReviewsModal
        open={reviewsOpen}
        onClose={() => setReviewsOpen(false)}
        placeName={house.name}
        cityLabel={`${house.neighborhood} • ${house.city}`}
        ratingAvg={ratingAvg}
        ratingCount={ratingCount}
        reviews={reviews}
        isDark={isDark}
        onAddReview={handleAddHouseReview}
      />

      {/* LIGHTBOX INTERATIVO DA GALERIA */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Fechar galeria"
            >
              <X className="w-5 h-5" />
            </button>

            {house.gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex - 1 + house.gallery.length) %
                        house.gallery.length
                    );
                  }}
                  className="absolute left-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Foto anterior"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(
                      (lightboxIndex + 1) % house.gallery.length
                    );
                  }}
                  className="absolute right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Próxima foto"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full flex flex-col items-center gap-3"
            >
              <img
                src={house.gallery[lightboxIndex]}
                alt={`${house.name} foto ${lightboxIndex + 1}`}
                className="max-h-[80vh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
              <p className="text-xs font-bold text-zinc-300">
                {house.name} — Foto {lightboxIndex + 1} de{" "}
                {house.gallery.length}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
