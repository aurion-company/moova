"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Flame, Coins } from "lucide-react";
import type { HomeEventDTO } from "@/lib/home-data";
import { Tilt3DCard } from "@/components/MoovaMotionPrimitives";

interface EventCardProps {
  event: HomeEventDTO;
  isEditorial: boolean;
}

export function EventCard({ event, isEditorial }: EventCardProps) {
  const dateObj = new Date(event.startAt);
  const formattedDate = dateObj.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  const priceLabel = (event.minPriceCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  return (
    <Link href={`/eventos/${event.slug}`} className="block h-full">
      <Tilt3DCard maxTilt={4.5} className="h-full rounded-3xl">
        <motion.article
          whileHover={{ y: -6 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className={`group relative h-full rounded-3xl overflow-hidden border flex flex-col cursor-pointer transition-colors ${
            isEditorial
              ? "bg-white border-[#E7E5E0] shadow-sm hover:shadow-xl"
              : "bg-[#141418] border-white/10 hover:border-violet-500/50 shadow-lg shadow-black/40"
          }`}
        >
          {/* Imagem / Preview animado no Hover */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-900">
            <img
              src={
                event.coverImageUrl ??
                "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800"
              }
              alt={event.title}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

            {/* Badges Superiores */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
              <span className="moova-shimmer-sweep inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/70 backdrop-blur-md text-amber-300 border border-amber-400/30 shadow-[0_0_14px_rgba(251,191,36,0.2)] transition-transform duration-300 group-hover:scale-105">
                <Flame className="w-3 h-3" />
                {event.batchBadge}
              </span>
              <span className="moova-shimmer-sweep inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-lime-400/95 text-zinc-950 shadow-[0_0_16px_rgba(163,230,53,0.38)] transition-transform duration-300 group-hover:scale-105">
                <Coins className="w-3 h-3" />+{event.cashbackPercent}% Moovs
              </span>
            </div>

            {/* Info sobreposta na base da mídia */}
            <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
              <span className="inline-block text-[10px] uppercase tracking-widest font-bold text-violet-300 mb-1">
                {event.category}
              </span>
              <h3 className="font-extrabold text-lg leading-tight line-clamp-2 group-hover:text-violet-200 transition-colors">
                {event.title}
              </h3>
            </div>
          </div>

          {/* Rodapé do Card */}
          <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
            <div className="space-y-1.5 text-xs">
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

            {/* Quem vai (Avatares do Squad) + Preço */}
            <div className="pt-3 border-t border-current/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {event.goingAvatars.map((avatar, idx) => (
                    <motion.div
                      key={avatar.name}
                      title={`${avatar.name} vai`}
                      whileHover={{ y: -4, scale: 1.15, zIndex: 10 }}
                      transition={{ type: "spring", stiffness: 420, damping: 20 }}
                      style={{ transitionDelay: `${idx * 35}ms` }}
                      className="relative w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-[#141418] transition-transform duration-300 group-hover:-translate-y-0.5"
                    >
                      {avatar.initials}
                    </motion.div>
                  ))}
                </div>
                <span className="text-[11px] opacity-65">
                  +{event.goingAvatars.length * 14} vão
                </span>
              </div>

              <div className="text-right">
                <p className="text-[10px] uppercase opacity-55">A partir de</p>
                <p className="text-sm font-extrabold text-violet-400">
                  {priceLabel}
                </p>
              </div>
            </div>
          </div>
        </motion.article>
      </Tilt3DCard>
    </Link>
  );
}
