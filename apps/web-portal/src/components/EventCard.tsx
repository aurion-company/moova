"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Flame, Coins } from "lucide-react";
import type { HomeEventDTO } from "@/lib/home-data";
import { resolveEntityTranslation, useMoovaLang } from "@/lib/i18n";

interface EventCardProps {
  event: HomeEventDTO;
  isEditorial: boolean;
}

// Só a urgência ganha cor própria; os demais lotes ficam neutros para o
// selo "esgotando" realmente chamar atenção.
function isUrgentBatch(badge: string) {
  const lower = badge.toLowerCase();
  return lower.includes("último") || lower.includes("esgotando");
}

export function EventCard({ event: rawEvent, isEditorial }: EventCardProps) {
  const lang = useMoovaLang();
  const event = resolveEntityTranslation(rawEvent, lang);
  const locale = lang === "en" ? "en-US" : lang === "es" ? "es-ES" : "pt-BR";
  const dateObj = new Date(event.startAt);
  const formattedDate = dateObj.toLocaleDateString(locale, {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  const priceLabel =
    event.minPriceCents === 0
      ? lang === "en"
        ? "Free"
        : lang === "es"
          ? "Gratis"
          : "Gratuito"
      : (event.minPriceCents / 100).toLocaleString(locale, {
          style: "currency",
          currency: "BRL",
        });
  const urgent = isUrgentBatch(rawEvent.batchBadge);
  const goingCount = event.goingAvatars.length;

  return (
    <Link
      href={`/eventos/${event.slug}`}
      className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500"
    >
      <motion.div className="h-full rounded-2xl">
        <motion.article
          whileHover={{ y: -3 }}
          transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
          className={`group relative h-full rounded-2xl overflow-hidden border flex flex-col cursor-pointer transition-colors ${
            isEditorial
              ? "bg-white border-[#E7E5E0] hover:border-zinc-300"
              : "bg-[#141418] border-white/10 hover:border-white/25"
          }`}
        >
          {/* Mídia mais compacta (altura reduzida para mostrar mais cards na tela) */}
          <div className="relative aspect-[16/11] w-full overflow-hidden bg-zinc-900">
            <img
              src={
                event.coverImageUrl ??
                "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800"
              }
              alt={event.title}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/30 to-transparent" />

            {/* Badges Superiores com cores distintas por tipo de lote */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                  urgent
                    ? "bg-rose-600 text-white"
                    : "bg-black/65 text-white backdrop-blur-sm"
                }`}
              >
                {urgent && <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />}
                {event.batchBadge}
              </span>
              {event.cashbackPercent > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-300 text-zinc-950">
                  <Coins className="w-3 h-3" aria-hidden="true" />+{event.cashbackPercent}% Moovs
                </span>
              )}
            </div>

            {/* Info sobreposta na base da mídia */}
            <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
              <span className="inline-block text-[10px] uppercase tracking-widest font-bold text-violet-300 mb-0.5">
                {event.category}
              </span>
              <h3 className="font-extrabold text-base sm:text-[17px] leading-tight line-clamp-2 group-hover:text-violet-200 transition-colors">
                {event.title}
              </h3>
            </div>
          </div>

          {/* Rodapé do Card compacto + Preço em destaque */}
          <div className="p-3.5 flex flex-col gap-2.5 flex-1 justify-between">
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 opacity-80">
                <Calendar className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                <span className="capitalize">{formattedDate}</span>
              </div>
              <div className="flex items-center gap-1.5 opacity-70">
                <MapPin className="w-3.5 h-3.5 text-fuchsia-500 shrink-0" />
                <span className="truncate">
                  {event.venueName}
                  {event.neighborhood ? ` • ${event.neighborhood}` : ""}
                </span>
              </div>
            </div>

            {/* Quem vai + Preço ampliado */}
            <div className="pt-2.5 border-t border-current/10 flex items-end justify-between gap-2">
              {goingCount > 0 ? (
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5">
                    {event.goingAvatars.map((avatar) => (
                      <div
                        key={avatar.name}
                        title={`${avatar.name} vai`}
                        className={`w-6 h-6 rounded-full bg-violet-700 text-[10px] font-semibold text-white flex items-center justify-center ring-2 ${
                          isEditorial ? "ring-white" : "ring-[#141418]"
                        }`}
                      >
                        {avatar.initials}
                      </div>
                    ))}
                  </div>
                  <span className="text-[11px] opacity-65">
                    {goingCount} {lang === "en" ? "going" : lang === "es" ? "van" : "vão"}
                  </span>
                </div>
              ) : (
                <span />
              )}

              <div className="text-right leading-none">
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-60 mb-1">
                  {lang === "en" ? "From" : lang === "es" ? "Desde" : "A partir de"}
                </p>
                <p
                  className={`text-lg sm:text-xl font-black tracking-tight ${
                    isEditorial ? "text-zinc-900" : "text-amber-300"
                  }`}
                >
                  {priceLabel}
                </p>
              </div>
            </div>
          </div>
        </motion.article>
      </motion.div>
    </Link>
  );
}
