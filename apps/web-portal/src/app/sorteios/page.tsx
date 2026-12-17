"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Gift,
  Crown,
  Ticket,
  Calendar,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const RAFFLES = [
  {
    id: "raf-eclipse-vip",
    title: "Par de Backstage VIP + Open Bar — ECLIPSE Open Air",
    partner: "BSB Pulse • Setor de Clubes Sul",
    drawDate: "Quinta-feira às 20h",
    valueLabel: "Valor estimado: R$ 520,00",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
    participants: 318,
    blackMultiplier: true,
  },
  {
    id: "raf-casa-cerrado",
    title: "Jantar Degustação Harmonizado para 2 — Casa Cerrado",
    partner: "Casa Cerrado • CLS 409 Sul",
    drawDate: "Sexta-feira às 18h",
    valueLabel: "Valor estimado: R$ 480,00",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900",
    participants: 245,
    blackMultiplier: true,
  },
  {
    id: "raf-pontao-camarote",
    title: "Camarote Sunset do Lago + R$ 300 em Consumo",
    partner: "Pontão do Lago Sul",
    drawDate: "Sábado às 12h",
    valueLabel: "Valor estimado: R$ 750,00",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900",
    participants: 412,
    blackMultiplier: true,
  },
  {
    id: "raf-hotel-lago",
    title: "Diária de Fim de Semana com Café — Lago Paranoá",
    partner: "Hospedagem Parceira Moova • Brasília",
    drawDate: "Domingo às 20h",
    valueLabel: "Valor estimado: R$ 1.100,00",
    image:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
    participants: 529,
    blackMultiplier: true,
  },
];

export default function RafflesPage() {
  const [enteredMap, setEnteredMap] = useState<Record<string, string[]>>({});

  function handleEnterRaffle(raffleId: string) {
    if (enteredMap[raffleId]) return;
    // Assinante Moova Pass recebe números da sorte instantaneamente
    const codes = [
      `#MV-${Math.floor(10000 + Math.random() * 89999)}`,
      `#MV-${Math.floor(10000 + Math.random() * 89999)}`,
      `#MV-${Math.floor(10000 + Math.random() * 89999)}`,
    ];
    setEnteredMap((prev) => ({ ...prev, [raffleId]: codes }));
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>

          <Link
            href="/moova-pass"
            className="px-4 py-2 rounded-lg bg-[#141416] hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
          >
            Ver Planos Moova Pass
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 space-y-10">
        {/* Hero */}
        <section className="rounded-3xl bg-[#111114] text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 text-[11px] font-black uppercase tracking-wider">
              <Gift className="w-3.5 h-3.5" /> Exclusivo Assinantes Moova Pass
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
              Sorteios semanais de ingressos VIP, jantares e diárias
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300">
              Assinantes <strong>Moova Pass Club</strong> ganham <strong>1 número da sorte</strong> por sorteio. Assinantes <strong>Moova Pass Black</strong> têm <strong>3x mais chances</strong> automaticamente!
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 space-y-2 min-w-[220px]">
            <p className="text-[11px] uppercase tracking-wider text-zinc-300 font-bold">
              Seu Status Atual
            </p>
            <p className="text-lg font-black flex items-center gap-1.5 text-amber-300">
              <Crown className="w-5 h-5" /> Moova Pass Ativo
            </p>
            <p className="text-[11px] text-zinc-300">
              Você já pode participar de todos os sorteios abaixo com 1 clique.
            </p>
          </div>
        </section>

        {/* Grid de Sorteios */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RAFFLES.map((raffle) => {
            const myNumbers = enteredMap[raffle.id];
            return (
              <article
                key={raffle.id}
                className="rounded-3xl overflow-hidden bg-white border border-zinc-200 shadow-sm hover:shadow-xl transition-shadow flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-zinc-200 overflow-hidden">
                  <img
                    src={raffle.image}
                    alt={raffle.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-white text-[11px] font-bold">
                    {raffle.valueLabel}
                  </span>
                  {raffle.blackMultiplier && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-black">
                      <Sparkles className="w-3 h-3" /> 3x no Black
                    </span>
                  )}
                </div>

                <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-zinc-500">
                      {raffle.partner}
                    </p>
                    <h2 className="text-xl font-black leading-snug">
                      {raffle.title}
                    </h2>
                    <div className="flex items-center gap-4 text-xs text-zinc-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Sorteio: {raffle.drawDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Ticket className="w-3.5 h-3.5" /> {raffle.participants + (myNumbers ? 1 : 0)} participantes
                      </span>
                    </div>
                  </div>

                  {myNumbers ? (
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1.5">
                      <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Você está concorrendo!
                      </p>
                      <p className="text-[11px] font-mono text-emerald-700">
                        Seus números: {myNumbers.join(" • ")}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleEnterRaffle(raffle.id)}
                      className="w-full py-3.5 rounded-xl bg-[#141416] hover:bg-zinc-800 text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Participar do Sorteio
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}
