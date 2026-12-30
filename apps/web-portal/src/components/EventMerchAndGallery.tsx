"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Star,
  Clock,
  Music,
  Flame,
  UserCheck,
  MapPin,
  Globe,
  Instagram,
  MessageCircle,
  Images,
  Send,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  ShoppingBag,
  Plus,
  Minus,
  QrCode,
  Truck,
  PackageCheck,
  ExternalLink,
  ShieldCheck,
  Zap,
} from "lucide-react";
import type {
  EventFeverMeta,
  EventOfficialLinks,
  PastEditionPhoto,
  VisitorReview,
  MerchProduct,
  ProducerDeliveryConfig,
} from "@/lib/event-merch-data";
import {
  EVENT_DETAIL_I18N,
  toIntlLocale,
  translateDynamicText,
  useMoovaLang,
} from "@/lib/i18n";

function formatBRL(cents: number, locale = "pt-BR"): string {
  return (cents / 100).toLocaleString(locale, {
    style: "currency",
    currency: "BRL",
  });
}

/* ============================================================================
 * 1. EventMetaStrip (Faixa estilo Fever + Links Oficiais da Festa)
 * ========================================================================== */
export interface EventMetaStripProps {
  meta: EventFeverMeta;
  links: EventOfficialLinks;
  onScrollToGallery?: () => void;
  onScrollToReviews?: () => void;
}

export function EventMetaStrip({
  meta,
  links,
  onScrollToGallery,
  onScrollToReviews,
}: EventMetaStripProps) {
  const lang = useMoovaLang();
  const et = EVENT_DETAIL_I18N[lang];
  const intlLocale = toIntlLocale(lang);

  const metaItems = [
    {
      icon: Clock,
      label: et.metaDuration,
      value: translateDynamicText(meta.duration, lang),
    },
    {
      icon: Music,
      label: et.metaAttraction,
      value: translateDynamicText(meta.liveMusic, lang),
    },
    {
      icon: Flame,
      label: et.metaVibe,
      value: translateDynamicText(meta.vibe, lang),
    },
    {
      icon: UserCheck,
      label: et.metaAge,
      value: translateDynamicText(meta.ageRating, lang),
    },
    {
      icon: MapPin,
      label: et.metaVenue,
      value: translateDynamicText(meta.venueType, lang),
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-4 relative z-20">
      <div className="rounded-3xl bg-[#141418]/95 backdrop-blur-xl border border-white/10 p-5 sm:p-6 shadow-2xl space-y-5">
        {/* Linha superior: Selo SÓ NA MOOVA + Rating + Links Rápidos */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25">
              <Sparkles className="w-3.5 h-3.5" />
              {translateDynamicText(meta.exclusiveBadge, lang)}
            </span>

            <button
              type="button"
              onClick={onScrollToReviews}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
            >
              <span className="font-black text-sm text-white">
                {lang === "en"
                  ? meta.rating.toFixed(1)
                  : meta.rating.toFixed(1).replace(".", ",")}
              </span>
              <span className="inline-flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </span>
              <span className="text-xs text-zinc-400">
                ({meta.reviewsCount.toLocaleString(intlLocale)})
              </span>
            </button>
          </div>

          {/* Barra rápida de links oficiais */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={links.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-zinc-200 transition-colors"
            >
              <Instagram className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>{links.instagramHandle}</span>
            </a>

            <a
              href={links.officialSiteUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-zinc-200 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-violet-400" />
              <span>{et.metaOfficialSite}</span>
            </a>

            <a
              href={links.whatsappGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-bold text-emerald-300 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{et.metaWhatsappGroup}</span>
            </a>

            {onScrollToGallery ? (
              <button
                type="button"
                onClick={onScrollToGallery}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-xs font-bold text-violet-300 transition-colors cursor-pointer"
              >
                <Images className="w-3.5 h-3.5" />
                <span>{et.metaPastAlbum}</span>
              </button>
            ) : (
              <a
                href={links.pastPhotosAlbumUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-xs font-bold text-violet-300 transition-colors"
              >
                <Images className="w-3.5 h-3.5" />
                <span>{et.metaPastAlbum}</span>
              </a>
            )}
          </div>
        </div>

        {/* 5 ícones de metadados estilo Fever */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {metaItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-2xl bg-[#0A0A0C] border border-white/[0.07] p-3"
              >
                <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-violet-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    {item.label}
                  </p>
                  <p className="text-xs font-semibold text-zinc-100 leading-snug mt-0.5">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 2. EventPastGalleryAndReviews (Galeria Edições Anteriores + Lightbox + Reviews)
 * ========================================================================== */
export interface EventPastGalleryAndReviewsProps {
  gallery: PastEditionPhoto[];
  reviews: VisitorReview[];
  meta: EventFeverMeta;
  links: EventOfficialLinks;
  eventTitle: string;
}

export function EventPastGalleryAndReviews({
  gallery,
  reviews,
  meta,
  links,
  eventTitle,
}: EventPastGalleryAndReviewsProps) {
  const lang = useMoovaLang();
  const et = EVENT_DETAIL_I18N[lang];
  const galleryScrollRef = useRef<HTMLDivElement | null>(null);
  const reviewsScrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  function handleGalleryScroll() {
    const el = galleryScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(100);
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollLeft / maxScroll) * 100));
    setScrollProgress(pct);
  }

  function scrollCarousel(
    ref: React.RefObject<HTMLDivElement | null>,
    direction: "left" | "right"
  ) {
    const el = ref.current;
    if (!el) return;
    const offset = direction === "left" ? -320 : 320;
    el.scrollBy({ left: offset, behavior: "smooth" });
  }

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % gallery.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, gallery.length]);

  const activePhoto =
    lightboxIndex !== null ? gallery[lightboxIndex] ?? null : null;

  return (
    <div className="space-y-10">
      {/* BLOCO GALERIA — Edições Anteriores */}
      <section id="galeria-edicoes" className="space-y-4 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-violet-400">
              <Images className="w-3.5 h-3.5" /> GALERIA
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
              {et.pastGalleryTitle}
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Sinta a vibe de quem já viveu {eventTitle}. Clique nas fotos para
              ampliar.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(galleryScrollRef, "left")}
              aria-label="Fotos anteriores"
              className="w-9 h-9 rounded-full bg-[#141418] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(galleryScrollRef, "right")}
              aria-label="Próximas fotos"
              className="w-9 h-9 rounded-full bg-[#141418] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carrossel horizontal de fotos */}
        <div
          ref={galleryScrollRef}
          onScroll={handleGalleryScroll}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {gallery.map((photo, idx) => (
            <motion.button
              key={photo.id}
              type="button"
              whileHover={{ y: -3 }}
              onClick={() => setLightboxIndex(idx)}
              className="group relative snap-start shrink-0 w-[265px] sm:w-[300px] h-[200px] rounded-2xl overflow-hidden border border-white/10 bg-[#141418] text-left cursor-pointer"
            >
              <img
                src={photo.imageUrl}
                alt={photo.caption}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/65 backdrop-blur-md border border-white/15 text-zinc-200">
                {photo.edition}
              </span>

              <div className="absolute bottom-3 left-3 right-3">
                <p className="text-xs font-bold text-white leading-snug line-clamp-2">
                  {photo.caption}
                </p>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Barra de progresso inferior sincronizada com o scroll */}
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-lime-400 transition-all duration-150"
            style={{ width: `${Math.max(18, scrollProgress)}%` }}
          />
        </div>

        {/* CTAs Oficiais: Grupo de Divulgação + Link Oficial da Festa */}
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-white">
              Fique por dentro de viradas de lote e aftermovies
            </p>
            <p className="text-xs text-zinc-400">
              {links.whatsappGroupLabel} e canais oficiais da produtora.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={links.whatsappGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Entrar no Grupo WhatsApp
            </a>
            <a
              href={links.officialSiteUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-bold transition-colors"
            >
              Link Oficial da Festa
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={links.telegramGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-bold transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Telegram
            </a>
          </div>
        </div>
      </section>

      {/* BLOCO AVALIAÇÕES — O que dizem os visitantes */}
      <section id="avaliacoes-visitantes" className="space-y-4 scroll-mt-24">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-400">
              <Star className="w-3.5 h-3.5 fill-emerald-400" /> AVALIAÇÕES
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
              {et.visitorReviewsTitle}
            </h2>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(reviewsScrollRef, "left")}
              aria-label="Avaliações anteriores"
              className="w-9 h-9 rounded-full bg-[#141418] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(reviewsScrollRef, "right")}
              aria-label="Próximas avaliações"
              className="w-9 h-9 rounded-full bg-[#141418] hover:bg-white/10 border border-white/10 flex items-center justify-center text-zinc-200 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card Resumo 4.8 / 5 */}
        <div className="rounded-3xl bg-gradient-to-r from-[#141418] via-[#191624] to-[#141418] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-white">
                {meta.rating.toFixed(1).replace(".", ",")}
              </span>
              <span className="text-sm font-bold text-zinc-400">/ 5</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-zinc-400">
                Baseado em{" "}
                <strong className="text-zinc-200">
                  {meta.reviewsCount.toLocaleString("pt-BR")} avaliações
                </strong>{" "}
                de ingressos validados
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            100% Compradores Verificados
          </span>
        </div>

        {/* Carrossel horizontal de depoimentos */}
        <div
          ref={reviewsScrollRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="snap-start shrink-0 w-[280px] sm:w-[315px] rounded-2xl bg-[#141418] border border-white/10 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-black text-xs flex items-center justify-center shrink-0">
                      {rev.initials}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">
                        {rev.authorName}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {rev.dateLabel}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {rev.verifiedTicket && (
                <div className="pt-2 border-t border-white/5 flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ingresso verificado na Moova
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Modal da Galeria */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-[#141418] border border-white/15 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Fechar galeria"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-[16/10] bg-black">
                <img
                  src={activePhoto.imageUrl}
                  alt={activePhoto.caption}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + gallery.length) % gallery.length
                    )
                  }
                  aria-label="Foto anterior"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center border border-white/15 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % gallery.length)
                  }
                  aria-label="Próxima foto"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center border border-white/15 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
                    {activePhoto.edition} • {lightboxIndex + 1}/{gallery.length}
                  </span>
                  <p className="text-base font-black text-white mt-0.5">
                    {activePhoto.caption}
                  </p>
                </div>
                {activePhoto.credit && (
                  <span className="text-xs text-zinc-400">
                    {activePhoto.credit}
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * 3. EventMerchStoreSection (Loja Oficial de Produtos + Order Bump + Entrega)
 * ========================================================================== */
export interface EventMerchStoreSectionProps {
  products: MerchProduct[];
  deliveryConfig: ProducerDeliveryConfig;
  eventTitle: string;
  onMerchTotalChange?: (summary: {
    totalCents: number;
    itemCount: number;
  }) => void;
}

type DeliveryMethod = "pickup" | "delivery";

export function EventMerchStoreSection({
  products,
  deliveryConfig,
  eventTitle,
  onMerchTotalChange,
}: EventMerchStoreSectionProps) {
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      for (const p of products) {
        initial[p.id] = p.sizes.includes("M") ? "M" : p.sizes[0] ?? "Único";
      }
      return initial;
    }
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    deliveryConfig.allowEventPickup ? "pickup" : "delivery"
  );
  const [cep, setCep] = useState("");
  const [address, setAddress] = useState("");
  const [orderCode, setOrderCode] = useState<string | null>(null);

  const orderBumpProduct = useMemo(
    () => products.find((p) => p.isOrderBump) ?? null,
    [products]
  );

  const regularProducts = useMemo(
    () => products.filter((p) => !p.isOrderBump),
    [products]
  );

  const cartLines = useMemo(() => {
    return products
      .map((p) => ({
        product: p,
        qty: quantities[p.id] ?? 0,
        size: selectedSizes[p.id] ?? p.sizes[0] ?? "Único",
      }))
      .filter((line) => line.qty > 0);
  }, [products, quantities, selectedSizes]);

  const itemCount = cartLines.reduce((acc, l) => acc + l.qty, 0);
  const merchSubtotalCents = cartLines.reduce(
    (acc, l) => acc + l.product.priceCents * l.qty,
    0
  );
  const shippingCents =
    itemCount > 0 && deliveryMethod === "delivery"
      ? deliveryConfig.deliveryFeeCents
      : 0;
  const grandTotalCents = merchSubtotalCents + shippingCents;

  useEffect(() => {
    onMerchTotalChange?.({
      totalCents: grandTotalCents,
      itemCount,
    });
  }, [grandTotalCents, itemCount, onMerchTotalChange]);

  function updateProductQty(productId: string, delta: number, maxStock: number) {
    setOrderCode(null);
    setQuantities((prev) => {
      const curr = prev[productId] ?? 0;
      const next = Math.max(0, Math.min(Math.min(10, maxStock), curr + delta));
      return { ...prev, [productId]: next };
    });
  }

  function handleConfirmMerch() {
    if (itemCount === 0) return;
    if (deliveryMethod === "delivery" && cep.trim().length < 5) return;
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setOrderCode(`#MERCH-${randomNum}`);
  }

  const canConfirm =
    itemCount > 0 &&
    (deliveryMethod === "pickup" ||
      (cep.trim().length >= 5 && address.trim().length >= 5));

  return (
    <section
      id="loja-oficial-evento"
      className="rounded-3xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-6 shadow-2xl"
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-lime-400">
            <ShoppingBag className="w-3.5 h-3.5" /> LOJA OFICIAL DO EVENTO
          </span>
          <h2 className="text-xl font-black text-white mt-0.5">
            Produtos Oficiais & Merch
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Garanta sua camiseta, boné, copo eco ou kit brinde de{" "}
            <strong className="text-zinc-200">{eventTitle}</strong> sem pegar
            fila no dia.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-zinc-300">
          Configurado pela Produtora
        </span>
      </div>

      {/* Banner Destaque Order Bump: Combo Ingresso + Camiseta Oficial */}
      {orderBumpProduct && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600/25 via-fuchsia-600/15 to-[#0A0A0C] border border-violet-500/50 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-lime-400 text-zinc-950 text-[10px] font-black uppercase tracking-wider">
              <Zap className="w-3 h-3 fill-zinc-950" />
              Levar junto no mesmo checkout?
            </span>
            {orderBumpProduct.badge && (
              <span className="text-[11px] font-black text-violet-300">
                {orderBumpProduct.badge}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <img
              src={orderBumpProduct.imageUrl}
              alt={orderBumpProduct.name}
              className="w-full sm:w-28 h-36 sm:h-28 rounded-xl object-cover border border-white/15 shrink-0"
            />
            <div className="flex-1 space-y-2">
              <div>
                <h3 className="text-base font-black text-white">
                  {orderBumpProduct.name}
                </h3>
                <p className="text-xs text-violet-200/80 mt-0.5">
                  {orderBumpProduct.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-baseline gap-2">
                  {orderBumpProduct.originalPriceCents && (
                    <span className="text-xs text-zinc-400 line-through">
                      {formatBRL(orderBumpProduct.originalPriceCents)}
                    </span>
                  )}
                  <span className="text-lg font-black text-lime-400">
                    {formatBRL(orderBumpProduct.priceCents)}
                  </span>
                </div>

                {/* Tamanhos do Combo */}
                <div className="flex items-center gap-1.5">
                  {orderBumpProduct.sizes.map((sz) => {
                    const active = selectedSizes[orderBumpProduct.id] === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setSelectedSizes((prev) => ({
                            ...prev,
                            [orderBumpProduct.id]: sz,
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? "bg-white text-zinc-950 border-white"
                            : "bg-black/40 text-zinc-300 border-white/15 hover:border-white/40"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                {(quantities[orderBumpProduct.id] ?? 0) > 0 ? (
                  <div className="inline-flex items-center gap-3 bg-black/50 border border-white/15 rounded-full px-2 py-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateProductQty(
                          orderBumpProduct.id,
                          -1,
                          orderBumpProduct.stockRemaining
                        )
                      }
                      aria-label="Remover combo"
                      className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-black w-4 text-center">
                      {quantities[orderBumpProduct.id]}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProductQty(
                          orderBumpProduct.id,
                          1,
                          orderBumpProduct.stockRemaining
                        )
                      }
                      aria-label="Adicionar combo"
                      className="w-7 h-7 rounded-full bg-lime-400 hover:bg-lime-300 text-zinc-950 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      updateProductQty(
                        orderBumpProduct.id,
                        1,
                        orderBumpProduct.stockRemaining
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar Combo ao Pedido
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vitrine de Produtos Oficiais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {regularProducts.map((product) => {
          const qty = quantities[product.id] ?? 0;
          const activeSize =
            selectedSizes[product.id] ?? product.sizes[0] ?? "Único";

          return (
            <div
              key={product.id}
              className={`rounded-2xl p-3.5 border transition-colors flex flex-col justify-between gap-3 ${
                qty > 0
                  ? "bg-violet-600/10 border-violet-500/60"
                  : "bg-[#0A0A0C] border-white/10"
              }`}
            >
              <div className="flex gap-3">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-white/10">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  {product.badge && (
                    <span className="absolute bottom-1 left-1 right-1 text-center text-[8px] font-black uppercase bg-black/80 text-lime-300 px-1 py-0.5 rounded">
                      {product.badge}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-bold text-white leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">
                    {product.subtitle}
                  </p>
                  <div className="flex items-baseline gap-1.5 mt-1.5">
                    {product.originalPriceCents && (
                      <span className="text-[10px] text-zinc-500 line-through">
                        {formatBRL(product.originalPriceCents)}
                      </span>
                    )}
                    <span className="text-sm font-black text-violet-300">
                      {formatBRL(product.priceCents)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Seletor de tamanho + Quantidade */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                <div className="flex flex-wrap items-center gap-1">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        setSelectedSizes((prev) => ({
                          ...prev,
                          [product.id]: sz,
                        }))
                      }
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                        activeSize === sz
                          ? "bg-violet-500 text-white border-violet-400"
                          : "bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateProductQty(product.id, -1, product.stockRemaining)
                    }
                    disabled={qty === 0}
                    aria-label={`Diminuir ${product.name}`}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-4 text-center text-xs font-bold">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateProductQty(product.id, 1, product.stockRemaining)
                    }
                    aria-label={`Aumentar ${product.name}`}
                    className="w-7 h-7 rounded-full bg-violet-600 hover:bg-violet-500 flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Seletor de Recebimento (Retirar no Evento x Entrega em Casa) */}
      <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
        <p className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
          Como deseja receber seus produtos?
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {deliveryConfig.allowEventPickup && (
            <button
              type="button"
              onClick={() => {
                setDeliveryMethod("pickup");
                setOrderCode(null);
              }}
              className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                deliveryMethod === "pickup"
                  ? "bg-emerald-500/10 border-emerald-500/60"
                  : "bg-[#141418] border-white/10 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-white">
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  Retirar no Evento
                </span>
                <span className="text-[11px] font-black text-emerald-400">
                  Grátis
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                Gera voucher QR Code na <strong className="text-zinc-200">/wallet</strong> para retirar na lojinha oficial.
              </p>
            </button>
          )}

          {deliveryConfig.allowHomeDelivery && (
            <button
              type="button"
              onClick={() => {
                setDeliveryMethod("delivery");
                setOrderCode(null);
              }}
              className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                deliveryMethod === "delivery"
                  ? "bg-violet-500/15 border-violet-500/60"
                  : "bg-[#141418] border-white/10 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-white">
                  <Truck className="w-4 h-4 text-violet-400" />
                  Entrega em Casa
                </span>
                <span className="text-[11px] font-black text-violet-300">
                  + {formatBRL(deliveryConfig.deliveryFeeCents)}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                Frete definido pela produtora • {deliveryConfig.deliveryEtaLabel}.
              </p>
            </button>
          )}
        </div>

        {/* Campos rápidos de CEP e Endereço quando Entrega em Casa */}
        {deliveryMethod === "delivery" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <input
              type="text"
              value={cep}
              onChange={(e) => setCep(e.target.value)}
              placeholder="CEP (ex: 70040-010)"
              maxLength={9}
              className="px-3.5 py-2.5 rounded-xl bg-[#141418] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
            />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Rua, número, complemento e bairro"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#141418] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
            />
          </div>
        )}
      </div>

      {/* Resumo & Confirmação Instantânea */}
      {orderCode ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-emerald-500/10 border border-emerald-500/40 p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-300 font-black text-sm">
              <PackageCheck className="w-5 h-5" />
              Pedido de Merch Reservado!
            </div>
            <span className="font-mono text-xs font-black px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-500/30">
              {orderCode}
            </span>
          </div>

          <div className="space-y-1 text-xs text-zinc-200">
            {cartLines.map((l) => (
              <div
                key={l.product.id}
                className="flex items-center justify-between"
              >
                <span>
                  {l.qty}x {l.product.name} ({l.size})
                </span>
                <span className="font-bold">
                  {formatBRL(l.product.priceCents * l.qty)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between text-zinc-400 pt-1 border-t border-white/10">
              <span>
                {deliveryMethod === "pickup"
                  ? "Retirada na Lojinha Oficial (QR Code)"
                  : `Entrega em Casa (CEP ${cep})`}
              </span>
              <span className="font-bold text-white">
                {shippingCents === 0 ? "Grátis" : formatBRL(shippingCents)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-black text-emerald-300 pt-1">
              <span>Total Merch</span>
              <span>{formatBRL(grandTotalCents)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Link
              href="/wallet"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-400 hover:bg-emerald-300 text-zinc-950 text-xs font-black transition-colors"
            >
              <QrCode className="w-3.5 h-3.5" />
              Ver Voucher na Carteira (/wallet)
            </Link>
            <button
              type="button"
              onClick={() => setOrderCode(null)}
              className="text-xs font-bold text-zinc-400 hover:text-white cursor-pointer"
            >
              Alterar itens
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {itemCount > 0 && (
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-zinc-400">
                {itemCount} {itemCount === 1 ? "produto selecionado" : "produtos selecionados"} •{" "}
                {deliveryMethod === "pickup"
                  ? "Retirada Grátis"
                  : `Frete ${formatBRL(shippingCents)}`}
              </span>
              <span className="font-black text-sm text-white">
                {formatBRL(grandTotalCents)}
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={!canConfirm}
            onClick={handleConfirmMerch}
            className="w-full py-3.5 rounded-full font-black text-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white disabled:from-white/10 disabled:to-white/10 disabled:text-zinc-500 cursor-pointer disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-600/20"
          >
            {itemCount === 0
              ? "Selecione produtos para garantir seu merch"
              : deliveryMethod === "delivery" && !canConfirm
                ? "Informe CEP e endereço para entrega"
                : `Garantir Produtos (${itemCount}x) • ${formatBRL(grandTotalCents)}`}
          </button>

          <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
            Produtos oficiais licenciados pela produtora • Garantia Moova
          </p>
        </div>
      )}
    </section>
  );
}
