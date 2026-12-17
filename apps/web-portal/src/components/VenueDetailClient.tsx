"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  MapPin,
  Sparkles,
  Coins,
  Calendar,
  Users,
  Clock,
  CheckCircle2,
} from "lucide-react";
import type { VenueDetailDTO } from "@/lib/detail-data";
import {
  createReservationAction,
  type CreateReservationResult,
} from "@/app/actions/create-reservation";
import { CompanionWidget } from "./CompanionWidget";
import { LocationMapSection } from "./LocationMapSection";

const TIME_SLOTS = ["18:30", "19:30", "20:30", "21:30", "22:00"];

export function VenueDetailClient({ venue }: { venue: VenueDetailDTO }) {
  const [partySize, setPartySize] = useState(2);
  const [dateIso, setDateIso] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState("20:30");
  const [reservationResult, setReservationResult] =
    useState<CreateReservationResult | null>(null);
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const priceSymbols = "$".repeat(Math.max(1, Math.min(4, venue.priceRange)));
  const maxDiscountBRL = (venue.maxMoovsDiscountCents / 100).toLocaleString(
    "pt-BR",
    { style: "currency", currency: "BRL" }
  );

  const avgFood =
    venue.reviews.length > 0
      ? venue.reviews.reduce((a, r) => a + r.ratingFood, 0) / venue.reviews.length
      : venue.avgRating;
  const avgService =
    venue.reviews.length > 0
      ? venue.reviews.reduce((a, r) => a + r.ratingService, 0) /
        venue.reviews.length
      : venue.avgRating;
  const avgVibe =
    venue.reviews.length > 0
      ? venue.reviews.reduce((a, r) => a + r.ratingVibe, 0) / venue.reviews.length
      : venue.avgRating;

  function handleReserve() {
    startTransition(async () => {
      const res = await createReservationAction({
        venueId: venue.id,
        userId: venue.activeUser.id,
        partySize,
        dateIso,
        timeSlot,
      });
      setReservationResult(res);
    });
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      {/* Top Bar Editorial */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E7E5E0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-700 hover:text-violet-700"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Guia Moova
          </Link>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
            Modo Editorial • DeBoa BSB
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
        {/* Galeria Assimétrica (3 fotos alinhadas na mesma altura 100%) */}
        <section className="grid grid-cols-1 md:grid-cols-3 md:h-[440px] gap-3 rounded-3xl overflow-hidden">
          <div className="md:col-span-2 h-72 md:h-full bg-zinc-200 overflow-hidden">
            <img
              src={venue.gallery[0]}
              alt={venue.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 md:grid-rows-2 gap-3 h-44 md:h-full">
            <div className="h-full bg-zinc-200 overflow-hidden">
              <img
                src={venue.gallery[1] ?? venue.gallery[0]}
                alt={`${venue.name} ambiente`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="h-full bg-zinc-200 overflow-hidden">
              <img
                src={venue.gallery[2] ?? venue.gallery[0]}
                alt={`${venue.name} gastronomia`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Coluna Esquerda: Info + Benefício Moova Pass + Avaliações Verificadas */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-1 rounded-full bg-zinc-900 text-white">
                  {venue.cuisineType}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F4F3EF] text-zinc-700">
                  {priceSymbols}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {venue.avgRating.toFixed(1)} ★ ({venue.verifiedReviewsCount} verificadas)
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                {venue.name}
              </h1>

              <p className="flex items-center gap-1.5 text-sm text-zinc-600">
                <MapPin className="w-4 h-4 text-violet-600 shrink-0" />
                {venue.address}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {venue.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-white border border-[#E7E5E0] text-zinc-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Banner Benefício Moova Pass & Resgate Moovs */}
            <div className="rounded-3xl p-6 bg-gradient-to-br from-violet-700 to-fuchsia-700 text-white space-y-4 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-300">
                    <Sparkles className="w-4 h-4" /> Benefício Moova Pass & Moovs
                  </span>
                  <h2 className="text-xl font-black">
                    {venue.benefitTitle ?? "Desconto exclusivo com saldo Moovs"}
                  </h2>
                  <p className="text-xs text-violet-100">
                    {venue.acceptsMoovsDiscount
                      ? `Resgate até ${maxDiscountBRL} direto na conta usando seus Moovs acumulados.`
                      : "Apresente seu cartão digital Moova Pass ao garçom para ativar o benefício."}
                  </p>
                </div>
                <Coins className="w-8 h-8 text-lime-300 shrink-0" />
              </div>

              {voucherCode ? (
                <div className="rounded-2xl bg-black/25 border border-white/20 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-violet-200">
                      Voucher gerado (válido hoje):
                    </p>
                    <p className="font-mono font-black text-lg tracking-wider text-lime-300">
                      {voucherCode}
                    </p>
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-lime-300" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setVoucherCode(
                      `MOOVS-${Math.floor(100000 + Math.random() * 900000)}`
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs cursor-pointer transition-colors"
                >
                  Gerar Voucher com Meus Moovs
                </button>
              )}
            </div>

            {/* Companhia de Rolê (Match de Amizade) */}
            <CompanionWidget targetTitle={venue.name} isEditorial />

            {/* Local. Como chegar ao restaurante. */}
            <LocationMapSection
              placeName={venue.name}
              address={venue.address}
              subtitle="Como chegar ao local."
              isEditorial
            />

            {/* Avaliações Verificadas */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">Avaliações Verificadas</h2>
                <span className="text-xs text-zinc-500">
                  Apenas clientes com check-in concluído
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Comida", val: avgFood },
                  { label: "Atendimento", val: avgService },
                  { label: "Ambiente", val: avgVibe },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-white border border-[#E7E5E0] p-4 text-center"
                  >
                    <p className="text-xs text-zinc-500">{m.label}</p>
                    <p className="text-2xl font-black text-zinc-900 mt-1 flex items-center justify-center gap-1">
                      {m.val.toFixed(1)}
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {venue.reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="rounded-2xl bg-white border border-[#E7E5E0] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm">{rev.userName}</p>
                      {rev.isVerified && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                          <ShieldCheck className="w-3.5 h-3.5" /> Avaliação Verificada
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-zinc-700 leading-relaxed">
                      {rev.comment}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          {/* Coluna Direita: Módulo de Reserva de Mesa */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl bg-white border border-[#E7E5E0] p-6 shadow-xl space-y-5">
              <h2 className="text-xl font-black">Reservar Mesa</h2>

              {reservationResult ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="font-black text-lg text-emerald-950">
                    Mesa Confirmada!
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Código de check-in:{" "}
                    <span className="font-mono font-black text-sm">
                      {reservationResult.confirmationCode}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-600">
                    {partySize} pessoas • {dateIso} às {timeSlot}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReservationResult(null)}
                    className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                  >
                    Fazer outra reserva
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-zinc-600 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Data
                      </span>
                      <input
                        type="date"
                        value={dateIso}
                        onChange={(e) => setDateIso(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-sm font-medium"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-bold text-zinc-600 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> Pessoas
                      </span>
                      <select
                        value={partySize}
                        onChange={(e) => setPartySize(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E5E0] bg-[#FAF9F6] text-sm font-medium"
                      >
                        {[1, 2, 3, 4, 6, 8].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "pessoa" : "pessoas"}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="space-y-1.5">
                      <span className="text-xs font-bold text-zinc-600 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Horário (Turnos)
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTimeSlot(slot)}
                            className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              timeSlot === slot
                                ? "bg-zinc-900 text-white border-zinc-900"
                                : "bg-[#FAF9F6] text-zinc-700 border-[#E7E5E0] hover:border-zinc-400"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleReserve}
                    className="w-full py-3.5 rounded-2xl bg-zinc-900 hover:bg-violet-700 text-white font-black text-sm transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isPending
                      ? "Confirmando reserva..."
                      : `Confirmar Reserva (${partySize}p • ${timeSlot})`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
