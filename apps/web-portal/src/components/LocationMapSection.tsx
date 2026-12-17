"use client";

import { ExternalLink, Navigation } from "lucide-react";

interface LocationMapSectionProps {
  placeName: string;
  address: string;
  subtitle?: string;
  isEditorial?: boolean;
}

export function LocationMapSection({
  placeName,
  address,
  subtitle = "Como chegar ao evento.",
  isEditorial = false,
}: LocationMapSectionProps) {
  const query = encodeURIComponent(`${placeName}, ${address}`);
  const embedUrl = `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}`;

  return (
    <section className="space-y-3">
      <h2 className="text-xl sm:text-2xl tracking-tight">
        <strong className="font-black">Local.</strong>{" "}
        <span className={isEditorial ? "text-zinc-500 font-medium" : "text-zinc-400 font-medium"}>
          {subtitle}
        </span>
      </h2>

      <div
        className={`rounded-2xl overflow-hidden border shadow-md ${
          isEditorial
            ? "bg-white border-zinc-200 text-[#141416]"
            : "bg-[#141418] border-white/10 text-white"
        }`}
      >
        {/* Mapa Interativo Google Maps */}
        <div className="relative w-full h-[300px] sm:h-[340px] bg-zinc-200">
          <iframe
            title={`Mapa de ${placeName}`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>

        {/* Barra Inferior: Nome + Endereço + Como chegar > */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="font-bold text-sm sm:text-base">{placeName}</p>
            <p
              className={`text-xs ${
                isEditorial ? "text-zinc-500" : "text-zinc-400"
              }`}
            >
              {address}
            </p>
          </div>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-600 hover:text-violet-500 transition-colors"
          >
            <Navigation className="w-4 h-4" />
            <span>Como chegar</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>
      </div>
    </section>
  );
}
