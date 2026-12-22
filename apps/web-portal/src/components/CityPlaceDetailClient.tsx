"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Star,
  UserCheck,
  X,
} from "lucide-react";
import {
  PILLAR_META,
  SEED_CITY_PLACES,
  addPlaceReview,
  findPlaceBySlug,
  type DiscoveredCityPlace,
} from "@/lib/content-agent-store";
import { PlaceReviewsModal } from "@/components/PlaceReviewsModal";

export function CityPlaceDetailClient({ slug }: { slug: string }) {
  const [place, setPlace] = useState<DiscoveredCityPlace | null>(
    () => SEED_CITY_PLACES.find((p) => p.slug === slug) ?? null
  );
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);

  // Avaliação com conta de usuário normal
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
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
    const found = findPlaceBySlug(slug);
    if (found) setPlace(found);
  }, [slug]);

  if (!place) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4 transition-colors duration-300 ${
          isDark
            ? "bg-[#0A0A0C] text-[#FAFAFC]"
            : "bg-[#FAF9F6] text-[#141416]"
        }`}
      >
        <p className="text-xl font-black">Local não encontrado neste guia</p>
        <Link
          href="/cidades/brasilia"
          className="px-5 py-2.5 rounded-full bg-violet-600 text-white text-xs font-bold"
        >
          Voltar ao Guia de Brasília
        </Link>
      </div>
    );
  }

  const meta = PILLAR_META[place.pillar];
  const mapDelta = 0.008;
  const bbox = `${place.lng - mapDelta},${place.lat - mapDelta},${place.lng + mapDelta},${place.lat + mapDelta}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox
  )}&layer=mapnik&marker=${place.lat},${place.lng}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: place.name,
    description: place.seoDescription || place.description,
    image: place.coverImageUrl,
    telephone: place.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: place.address,
      addressLocality: place.cityName,
      postalCode: place.cep,
      addressCountry: "BR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: place.lat,
      longitude: place.lng,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: place.ratingAvg,
      reviewCount: place.ratingCount,
    },
  };

  function handleShare(channel: "whatsapp" | "x" | "copy") {
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    if (channel === "whatsapp") {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${place?.name} — ${currentUrl}`)}`,
        "_blank"
      );
      return;
    }
    if (channel === "x") {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          `${place?.name} no Guia MOOVA`
        )}&url=${encodeURIComponent(currentUrl)}`,
        "_blank"
      );
      return;
    }
    navigator.clipboard?.writeText(currentUrl);
    setCopiedMsg("Link copiado!");
    setTimeout(() => setCopiedMsg(null), 2000);
  }

  function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!place) return;
    if (!reviewComment.trim()) {
      setReviewNotice("Escreva um comentário curto sobre sua experiência.");
      return;
    }
    const updated = addPlaceReview(place.slug, {
      userName: "Ana Clara Silva",
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    if (updated) {
      setPlace(updated);
      setReviewComment("");
      setReviewNotice("Avaliação publicada! A nota do local foi atualizada.");
    }
  }

  return (
    <div
      className={`min-h-screen pb-16 moova-fade-up transition-colors duration-300 ${
        isDark
          ? "bg-[#0A0A0C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Banner Azul/Temático Superior com Nota & Compartilhar */}
      <section className="bg-[#0B4370] text-white py-8 px-4 sm:px-6 text-center space-y-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs pb-2">
          <Link
            href={`/cidades/${place.citySlug}`}
            className="inline-flex items-center gap-1.5 font-bold text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para {place.cityName}
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReviewsModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-[11px] transition-transform hover:scale-105 cursor-pointer"
              title="Ver avaliações, fotos e links externos"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              {place.ratingAvg.toFixed(1)} ({place.ratingCount} avaliações)
            </button>
            <span
              className="px-3 py-1 rounded-full text-[11px] font-black text-white"
              style={{ backgroundColor: meta.colorHex }}
            >
              {meta.label}
            </span>
          </div>
        </div>

        <div className="max-w-4xl mx-auto flex flex-col items-center gap-3">
          {place.logoUrl && (
            <img
              src={place.logoUrl}
              alt={`Logo ${place.name}`}
              className="w-12 h-12 rounded-xl bg-white p-1.5 object-contain shadow-md"
            />
          )}
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            {place.name}
          </h1>
          <div className="flex items-center justify-center gap-2.5 text-xs text-white/85">
            <span className="italic">Compartilhar via</span>
            <button
              type="button"
              onClick={() => handleShare("whatsapp")}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              title="WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleShare("x")}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center font-bold cursor-pointer"
              title="X / Twitter"
            >
              𝕏
            </button>
            <button
              type="button"
              onClick={() => handleShare("copy")}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              title="Copiar link"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            {copiedMsg && (
              <span className="text-[11px] font-bold text-lime-300">
                {copiedMsg}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Conteúdo Principal */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Foto Principal + Coluna de Contatos e Endereço */}
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-7 items-center rounded-3xl border p-5 sm:p-6 shadow-sm ${
            isDark
              ? "bg-[#141418] border-white/10"
              : "bg-white border-zinc-200"
          }`}
        >
          <div
            className={`md:col-span-6 overflow-hidden rounded-2xl aspect-[16/11] ${
              isDark ? "bg-zinc-900" : "bg-zinc-100"
            }`}
          >
            <img
              src={place.coverImageUrl}
              alt={place.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className={`md:col-span-6 space-y-3.5 text-sm font-medium ${
              isDark ? "text-sky-300" : "text-[#0B4370]"
            }`}
          >
            {place.phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0" />
                <span>{place.phone}</span>
              </div>
            )}
            {place.whatsapp && (
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{place.whatsapp}</span>
              </div>
            )}
            {place.instagram && (
              <div className="flex items-center gap-3">
                <Instagram className="w-4 h-4 shrink-0" />
                <span>{place.instagram}</span>
              </div>
            )}
            {place.website && (
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 shrink-0" />
                <a
                  href={
                    place.website.startsWith("http")
                      ? place.website
                      : `https://${place.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline truncate"
                >
                  {place.website}
                </a>
              </div>
            )}
            {place.hours && (
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{place.hours}</span>
              </div>
            )}
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {place.address}
                {place.cep ? `, CEP: ${place.cep}` : ""}
              </span>
            </div>
          </div>
        </div>

        {/* Descrição Editorial */}
        <section
          className={`rounded-3xl border p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed ${
            isDark
              ? "bg-[#141418] border-white/10 text-zinc-300"
              : "bg-white border-zinc-200 text-zinc-700"
          }`}
        >
          {place.description.split("\n\n").map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </section>

        {/* Galeria de Fotos */}
        {place.gallery.length > 0 && (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {place.gallery.map((imgUrl, idx) => (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setLightboxImg(imgUrl)}
                className="aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-200 cursor-pointer group"
              >
                <img
                  src={imgUrl}
                  alt={`${place.name} foto ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </button>
            ))}
          </section>
        )}

        {/* Avaliações de Usuários + Formulário para Avaliar */}
        <section
          className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${
            isDark
              ? "bg-[#141418] border-white/10"
              : "bg-white border-zinc-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black">
                Avaliações da Comunidade MOOVA
              </h2>
              <p
                className={`text-xs mt-0.5 ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                Avalie com sua conta de usuário e ajude outros frequentadores.
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border ${
                isDark
                  ? "bg-amber-500/10 border-amber-500/30"
                  : "bg-amber-50 border-amber-200"
              }`}
            >
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span
                className={`text-lg font-black ${
                  isDark ? "text-amber-200" : "text-zinc-900"
                }`}
              >
                {place.ratingAvg.toFixed(1)}
              </span>
              <span
                className={`text-xs ${
                  isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
              >
                ({place.ratingCount} avaliações)
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSubmitReview}
            className={`rounded-2xl border p-4 space-y-3 ${
              isDark
                ? "bg-[#0A0A0C] border-white/10"
                : "bg-[#FAF9F6] border-zinc-200"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  isDark ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                <UserCheck className="w-4 h-4 text-violet-500" />
                Avaliando como <strong>Ana Clara Silva</strong>
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    className="p-0.5 cursor-pointer"
                    aria-label={`Nota ${n}`}
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        n <= reviewRating
                          ? "text-amber-400 fill-amber-400"
                          : "text-zinc-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Conte como foi sua experiência neste lugar..."
                className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none focus:border-violet-600 ${
                  isDark
                    ? "bg-[#141418] border-white/15 text-white placeholder:text-zinc-500"
                    : "bg-white border-zinc-300 text-zinc-900"
                }`}
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black cursor-pointer shrink-0"
              >
                Enviar Avaliação
              </button>
            </div>
            {reviewNotice && (
              <p
                className={`text-xs font-bold ${
                  isDark ? "text-emerald-400" : "text-emerald-700"
                }`}
              >
                {reviewNotice}
              </p>
            )}
          </form>

          {place.reviews && place.reviews.length > 0 && (
            <div className="space-y-3">
              {place.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className={`rounded-2xl border p-4 space-y-1.5 ${
                    isDark
                      ? "border-white/10 bg-white/5"
                      : "border-zinc-100 bg-zinc-50/70"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-bold ${
                        isDark ? "text-white" : "text-zinc-900"
                      }`}
                    >
                      {rev.userName}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-500 font-black">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <p
                    className={`text-xs ${
                      isDark ? "text-zinc-300" : "text-zinc-700"
                    }`}
                  >
                    {rev.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Localização no Mapa (OpenStreetMap sem erro de API Key) */}
        <section className="space-y-3">
          <p
            className={`text-center text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 ${
              isDark ? "text-sky-300" : "text-[#0B4370]"
            }`}
          >
            <MapPin className="w-4 h-4" />
            Localização: {place.address}
          </p>
          <div
            className={`rounded-3xl overflow-hidden border shadow-sm h-72 sm:h-80 ${
              isDark
                ? "border-white/10 bg-zinc-900"
                : "border-zinc-200 bg-zinc-100"
            }`}
          >
            <iframe
              title={`Mapa de ${place.name}`}
              src={osmEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </section>
      </main>

      {/* Popup de Avaliações + Fotos + Google/TripAdvisor */}
      <PlaceReviewsModal
        open={reviewsModalOpen}
        onClose={() => setReviewsModalOpen(false)}
        placeName={place.name}
        cityLabel={place.cityName}
        ratingAvg={place.ratingAvg}
        ratingCount={place.ratingCount}
        isDark={isDark}
        reviews={(place.reviews ?? []).map((r, idx) => ({
          id: r.id,
          userName: r.userName,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt,
          verified: true,
          source: "MOOVA",
          photos: idx === 0 && place.gallery[0] ? [place.gallery[0]] : [],
        }))}
        onAddReview={({ rating, comment }) => {
          const updated = addPlaceReview(place.slug, {
            userName: "Ana Clara Silva",
            rating,
            comment,
          });
          if (updated) setPlace(updated);
        }}
      />

      {/* Lightbox */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImg}
            alt="Foto ampliada"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
