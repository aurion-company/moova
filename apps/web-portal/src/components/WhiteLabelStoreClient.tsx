"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Instagram,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import {
  FEATURED_SWITCHER_SLUGS,
  formatBRLFromCents,
  type WhiteLabelProducer,
} from "@/lib/b2b-growth-data";
import { PixelInjector, trackMoovaConversion } from "@/components/PixelInjector";

interface WhiteLabelStoreClientProps {
  producer: WhiteLabelProducer;
  allProducers: WhiteLabelProducer[];
}

export function WhiteLabelStoreClient({
  producer,
  allProducers,
}: WhiteLabelStoreClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const switcherProducers = useMemo(
    () =>
      FEATURED_SWITCHER_SLUGS.map((slug) =>
        allProducers.find((p) => p.slug === slug)
      ).filter((p): p is WhiteLabelProducer => Boolean(p)),
    [allProducers]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(producer.events.map((e) => e.category)));
    return ["Todos", ...unique];
  }, [producer.events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return producer.events.filter((ev) => {
      const matchesCat =
        selectedCategory === "Todos" || ev.category === selectedCategory;
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [producer.events, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#08080B] text-white flex flex-col">
      {/* Pixels do Produtor (Meta + GA4 + TikTok) */}
      <PixelInjector
        metaPixelId={producer.metaPixelId}
        googleAnalyticsId={producer.googleAnalyticsId}
        tiktokPixelId={producer.tiktokPixelId}
        pageName={`White Label · ${producer.name}`}
      />

      {/* Mini Seletor de Marca White Label (Demo Interativa) */}
      <div className="bg-[#0E0E13] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span className="font-semibold text-zinc-300">
              Visualizar outra marca White Label:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {switcherProducers.map((brand) => {
              const isActive = brand.slug === producer.slug;
              return (
                <Link
                  key={brand.slug}
                  href={`/p/${brand.slug}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all border ${
                    isActive
                      ? "text-white shadow-sm"
                      : "bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:bg-white/10"
                  }`}
                  style={
                    isActive
                      ? {
                          backgroundColor: brand.primaryColor,
                          borderColor: brand.accentColor,
                        }
                      : undefined
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: isActive ? "#FFFFFF" : brand.primaryColor,
                    }}
                  />
                  <span>{brand.shortLabel}</span>
                </Link>
              );
            })}

            <Link
              href="/para-produtores"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Para Produtores</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Barra Superior 100% na cor da marca do produtor */}
      <header
        className="sticky top-0 z-30 border-b border-white/15 shadow-lg backdrop-blur-md"
        style={{ backgroundColor: producer.primaryColor }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 px-3 rounded-xl bg-black/25 border border-white/20 flex items-center justify-center font-black tracking-tighter text-sm text-white shrink-0">
              {producer.logoText}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-black text-sm sm:text-base truncate text-white">
                  {producer.name}
                </p>
                <CheckCircle2 className="w-4 h-4 text-white/90 shrink-0" />
              </div>
              <p className="text-[11px] text-white/80 truncate hidden sm:block">
                {producer.city} · Vitrine Oficial
              </p>
            </div>
          </div>

          <a
            href={producer.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackMoovaConversion("FollowInstagramClick", {
                producer: producer.slug,
                instagram: producer.instagram,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-950 hover:bg-zinc-100 text-xs font-black transition-colors shrink-0 shadow-sm"
          >
            <Instagram className="w-4 h-4" />
            <span className="hidden sm:inline">Seguir no Instagram</span>
            <span className="sm:hidden">{producer.instagram}</span>
          </a>
        </div>
      </header>

      {/* Hero do Produtor */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={producer.bannerUrl}
            alt={producer.name}
            className="w-full h-full object-cover opacity-45"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(125deg, ${producer.primaryColor}CC 0%, #08080BE8 58%, #08080B 100%)`,
            }}
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-2xl space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border"
                style={{
                  backgroundColor: `${producer.primaryColor}33`,
                  borderColor: `${producer.accentColor}66`,
                  color: producer.accentColor,
                }}
              >
                <Ticket className="w-3.5 h-3.5" />
                Bilheteria Oficial White Label
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-zinc-200 border border-white/10">
                <Users className="w-3.5 h-3.5" />
                {producer.followersCount} seguidores
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.05]">
              {producer.name}
            </h1>
            <p className="text-sm sm:text-base text-zinc-200 font-medium leading-relaxed">
              {producer.tagline}
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-xl">
              {producer.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" style={{ color: producer.accentColor }} />
                {producer.city}
              </span>
              <span className="text-white/25">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5" style={{ color: producer.accentColor }} />
                {producer.instagram}
              </span>
              <span className="text-white/25">•</span>
              <span className="text-emerald-400 font-semibold">
                Meta Pixel & GA4 ativos
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Filtros + Grid de Eventos */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Próximos Eventos ({filteredEvents.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Ingressos oficiais com confirmação imediata via Pix ou Cartão e QR dinâmico.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Filtro por categoria */}
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? "text-white"
                        : "bg-[#121217] border-white/10 text-zinc-400 hover:text-white"
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: producer.primaryColor,
                            borderColor: producer.accentColor,
                          }
                        : undefined
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Busca rápida */}
            <div className="relative min-w-[210px]">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar evento ou local..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#121217] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="rounded-2xl bg-[#111116] border border-white/10 p-10 text-center space-y-2">
            <Calendar className="w-7 h-7 mx-auto text-zinc-500" />
            <p className="font-bold text-sm">Nenhum evento encontrado</p>
            <p className="text-xs text-zinc-400">
              Tente limpar a busca ou selecionar outra categoria acima.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev, idx) => (
              <motion.article
                key={ev.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                className="group rounded-2xl bg-[#111116] border border-white/10 overflow-hidden flex flex-col hover:border-white/25 transition-all"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900">
                  <img
                    src={ev.imageUrl}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-transparent to-black/25" />

                  {/* Badge de Data (Dia + Mês em destaque) */}
                  <div className="absolute top-3 left-3 rounded-xl bg-[#0A0A0E]/90 backdrop-blur-md border border-white/15 px-3 py-1.5 text-center min-w-[54px] shadow-xl">
                    <span
                      className="block text-[10px] font-black uppercase tracking-widest leading-none"
                      style={{ color: producer.accentColor }}
                    >
                      {ev.month}
                    </span>
                    <span className="block text-2xl font-black leading-tight text-white">
                      {ev.day}
                    </span>
                  </div>

                  {/* Categoria */}
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-zinc-200">
                    {ev.category}
                  </span>

                  {/* Lote */}
                  <span
                    className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-black text-white shadow"
                    style={{ backgroundColor: `${producer.primaryColor}E6` }}
                  >
                    {ev.batchLabel}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: producer.accentColor }}
                    >
                      {ev.weekdayTime}
                    </p>
                    <h3 className="font-black text-base leading-snug text-white">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-zinc-500" />
                      <span className="truncate">{ev.venue}</span>
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                        A partir de
                      </p>
                      <p className="text-lg font-black text-white">
                        {formatBRLFromCents(ev.priceCents)}
                      </p>
                    </div>

                    <Link
                      href={`/eventos/${ev.slug}`}
                      onClick={() =>
                        trackMoovaConversion("InitiateCheckout", {
                          producer: producer.slug,
                          event_slug: ev.slug,
                          value: ev.priceCents / 100,
                          currency: "BRL",
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black text-white transition-transform hover:scale-[1.02] shadow-lg"
                      style={{ backgroundColor: producer.primaryColor }}
                    >
                      <span>Comprar Ingresso</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      {/* Rodapé discreto */}
      <footer className="border-t border-white/5 bg-[#060608]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>
            © {new Date().getFullYear()} {producer.name}. Todos os direitos reservados.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
          >
            <span>Tecnologia por</span>
            <span className="font-black tracking-tight text-zinc-200">
              MOOVA Tickets
            </span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
