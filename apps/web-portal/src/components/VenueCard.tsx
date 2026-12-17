"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Star, ShieldCheck, MapPin, Sparkles } from "lucide-react";
import type { HomeVenueDTO } from "@/lib/home-data";

interface VenueCardProps {
  venue: HomeVenueDTO;
  isEditorial: boolean;
}

export function VenueCard({ venue, isEditorial }: VenueCardProps) {
  const priceSymbols = "$".repeat(Math.max(1, Math.min(4, venue.priceRange)));

  return (
    <Link href={`/lugares/${venue.slug}`} className="block h-full">
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className={`group rounded-3xl overflow-hidden border flex flex-col cursor-pointer transition-all ${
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
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Nota + Selo Avaliação Verificada */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[#141416] text-xs font-bold shadow-md">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span>{venue.avgRating.toFixed(1)}</span>
          <ShieldCheck
            className="w-3.5 h-3.5 text-emerald-600"
            aria-label="Avaliação Verificada"
          />
          <span className="text-[10px] font-medium text-zinc-500">
            ({venue.verifiedReviewsCount})
          </span>
        </div>

        {/* Benefício Moova Pass */}
        {venue.benefitTitle && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md">
            <Sparkles className="w-3 h-3" />
            <span>{venue.benefitTitle}</span>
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
              {tag}
            </span>
          ))}
        </div>

        {/* CTA Rápido */}
        <button
          type="button"
          className={`w-full py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            isEditorial
              ? "bg-[#141416] text-white hover:bg-violet-700"
              : "bg-white/10 text-white hover:bg-violet-600"
          }`}
        >
          Reservar Mesa / Resgatar Benefício
        </button>
      </div>
    </motion.article>
    </Link>
  );
}
