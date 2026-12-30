"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Star, ShieldCheck, MapPin, Sparkles } from "lucide-react";
import type { HomeVenueDTO } from "@/lib/home-data";
import { getCombinedVenueRating } from "@/lib/venue-ratings";
import {
  resolveEntityTranslation,
  translateDynamicText,
  useMoovaLang,
} from "@/lib/i18n";
import { Tilt3DCard } from "@/components/MoovaMotionPrimitives";

interface VenueCardProps {
  venue: HomeVenueDTO;
  isEditorial: boolean;
}

export function VenueCard({ venue: rawVenue, isEditorial }: VenueCardProps) {
  const lang = useMoovaLang();
  const venue = resolveEntityTranslation(rawVenue, lang);
  const priceSymbols = "$".repeat(Math.max(1, Math.min(4, venue.priceRange)));
  const ratingInfo = getCombinedVenueRating(rawVenue);

  return (
    <Link href={`/brasilia-df/gastro/${venue.slug}`} className="block h-full">
      <Tilt3DCard maxTilt={4} className="h-full rounded-3xl">
        <motion.article
          whileHover={{ y: -5 }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
          className={`group h-full rounded-3xl overflow-hidden border flex flex-col cursor-pointer transition-all ${
            isEditorial
              ? "bg-white border-[#E7E5E0] shadow-sm hover:shadow-xl"
              : "bg-[#141418] border-white/10 hover:border-amber-400/40"
          }`}
        >
          {/* Foto do Ambiente */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-200">
            <img
              src={venue.coverImageUrl}
              alt={venue.name}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

            {/* Nota Combinada (MOOVA Verificada + Internet) */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
              title={`Média geral: MOOVA ${ratingInfo.moovaRating.toFixed(1)} (${ratingInfo.moovaCount} verificadas) + ${ratingInfo.sourcesLabel} ${ratingInfo.internetRating.toFixed(1)} (${ratingInfo.internetCount})`}
              className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[#141416] text-xs font-bold shadow-md transition-transform duration-300 group-hover:scale-105"
            >
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 transition-transform duration-300 group-hover:rotate-12" />
              <span>{ratingInfo.combinedRating.toFixed(1)}</span>
              <ShieldCheck
                className="w-3.5 h-3.5 text-emerald-600 transition-transform duration-300 group-hover:scale-110"
                aria-label="Avaliação Verificada MOOVA + Internet"
              />
              <span className="text-[10px] font-medium text-zinc-500">
                ({ratingInfo.totalReviewsCount})
              </span>
            </motion.div>

            {/* Selo Parceiro Cadastrado */}
            {venue.benefitTitle && (
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/95 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                <ShieldCheck className="w-3 h-3" />
                {lang === "en" ? "Partner" : lang === "es" ? "Socio" : "Parceiro"}
              </span>
            )}

            {/* Benefício Moova Pass (100% visível dentro da foto) */}
            {venue.benefitTitle && (
              <div className="absolute bottom-2.5 left-3 right-3 flex">
                <span className="inline-flex items-center gap-1.5 max-w-full px-3 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span className="truncate">{venue.benefitTitle}</span>
                </span>
              </div>
            )}
          </div>

          {/* Conteúdo Editorial */}
          <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
            <div>
              <div className="flex items-center justify-between text-xs opacity-65 mb-1">
                <span>{venue.cuisineType}</span>
                <span className="font-bold tracking-wider">{priceSymbols}</span>
              </div>
              <h3 className="font-bold text-base leading-snug group-hover:text-violet-600 transition-colors">
                {venue.name}
              </h3>
              {venue.neighborhood && (
                <p className="flex items-center gap-1 text-xs opacity-65 mt-1">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{venue.neighborhood}, Brasília</span>
                </p>
              )}
              <p className="text-[10.5px] opacity-65 mt-1 font-medium">
                MOOVA <strong className="opacity-100">{ratingInfo.moovaRating.toFixed(1)}</strong> ·{" "}
                {lang === "en" ? "Web" : "Internet"}{" "}
                <strong className="opacity-100">{ratingInfo.internetRating.toFixed(1)}</strong> ({ratingInfo.sourcesLabel})
              </p>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {venue.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                    isEditorial
                      ? "bg-[#F4F3EF] text-[#52525B]"
                      : "bg-white/5 text-zinc-300"
                  }`}
                >
                  {translateDynamicText(tag, lang)}
                </span>
              ))}
            </div>

            {/* CTA Rápido */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className={` w-full py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isEditorial
                  ? "bg-[#141416] text-white hover:bg-violet-700"
                  : "bg-white/10 text-white hover:bg-violet-600"
              }`}
            >
              {lang === "en"
                ? "Book Table / Claim Perk"
                : lang === "es"
                  ? "Reservar Mesa / Canjear Beneficio"
                  : "Reservar Mesa / Resgatar Benefício"}
            </motion.button>
          </div>
        </motion.article>
      </Tilt3DCard>
    </Link>
  );
}
