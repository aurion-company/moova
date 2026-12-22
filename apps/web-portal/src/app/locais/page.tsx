import Link from "next/link";
import { ArrowRight, MapPin, Megaphone, Ticket } from "lucide-react";
import { PLACE_HOUSES } from "@/lib/places-data";

export default function LocaisIndexPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-20 moova-fade-up">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-black uppercase tracking-widest text-violet-400">
              Casas, Boates, Teatros &amp; Palcos
            </p>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Locais &amp; Programação Oficial
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl">
              Explore casas noturnas, clubes e palcos com agenda semanal — tanto
              para divulgação de festas quanto para compra de ingressos e lotes.
            </p>
          </div>
          <Link
            href="/cadastre-seu-negocio"
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-black"
          >
            Cadastrar Local →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLACE_HOUSES.map((house) => (
            <Link
              key={house.slug}
              href={`/locais/${house.slug}`}
              className="group rounded-[1.75rem] overflow-hidden bg-[#141418] border border-white/10 hover:border-violet-500/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/11] overflow-hidden bg-zinc-900">
                  <img
                    src={house.coverImageUrl}
                    alt={house.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white inline-flex items-center gap-1">
                    {house.mode === "TICKETS" ? (
                      <Ticket className="w-3 h-3 text-lime-400" />
                    ) : (
                      <Megaphone className="w-3 h-3 text-violet-400" />
                    )}
                    {house.modeBadge}
                  </span>
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                      {house.category}
                    </p>
                    <h2 className="font-black text-base text-white">
                      {house.name}
                    </h2>
                  </div>
                </div>

                <div className="p-4 space-y-2 text-xs text-zinc-400">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
                    <span className="truncate">
                      {house.city} • {house.neighborhood}
                    </span>
                  </p>
                  <p className="text-zinc-300 font-semibold">
                    {house.partiesPerWeekLabel}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4">
                <span className="w-full py-2 rounded-full bg-white/10 group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-fuchsia-600 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 transition-all">
                  Explorar casa <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
