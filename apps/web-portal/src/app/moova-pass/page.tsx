"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Crown, Sparkles, CheckCircle2 } from "lucide-react";
import { USER_AREA_I18N, useMoovaLang } from "@/lib/i18n";

const PLANS = [
  {
    id: "CLUB",
    name: "Moova Pass Club",
    tagline: "Para quem sai toda semana e quer economizar em taxas e restaurantes.",
    monthlyPrice: 19.9,
    annualPrice: 179.0,
    highlight: false,
    badge: "Mais acessível",
    features: [
      "50% de desconto na taxa de conveniência em ingressos",
      "3% de cashback em Moovs em todas as compras",
      "Concorre a sorteios semanais de ingressos e jantares (1x)",
      "Pré-venda exclusiva com 24h de antecedência",
      "Welcome drink ou sobremesa em restaurantes parceiros",
      "Desconto com Moovs direto na conta do restaurante",
    ],
  },
  {
    id: "BLACK",
    name: "Moova Pass Black",
    tagline: "Experiência VIP completa com taxa zero, 2x1 em gastronomia e cashback máximo.",
    monthlyPrice: 49.9,
    annualPrice: 449.0,
    highlight: true,
    badge: "Mais escolhido • VIP",
    features: [
      "TAXA ZERO (100% de isenção) em todos os ingressos",
      "5% de cashback em Moovs + bônus em dobro na Companhia de Rolê",
      "3x mais chances nos sorteios semanais VIP (ingressos, jantares e hotéis)",
      "Pré-venda VIP com 48h de antecedência em festivais",
      "2x1 em pratos principais e mesa prioritária em restaurantes",
      "Fila rápida (Fast Pass) em casas e festivais parceiros",
    ],
  },
] as const;

export default function MoovaPassPage() {
  const activeLang = useMoovaLang();
  const ut = USER_AREA_I18N[activeLang];
  const [billing, setBilling] = useState<"MONTHLY" | "ANNUAL">("MONTHLY");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> {ut.backHome}
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/sorteios"
              className="text-xs font-bold text-amber-700 hover:text-amber-900"
            >
              {ut.moovaPass.activeRaffles}
            </Link>
            <Link
              href="/wallet"
              className="text-xs font-bold text-zinc-700 hover:text-zinc-950"
            >
              {ut.moovaPass.myWallet}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 space-y-10">
        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 text-white text-[11px] font-bold uppercase tracking-wider">
            <Crown className="w-3.5 h-3.5 text-amber-400" /> {ut.moovaPass.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            {ut.moovaPass.heroTitle}
          </h1>
          <p className="text-sm text-zinc-600">
            {ut.moovaPass.heroSub}
          </p>

          {/* Toggle Mensal / Anual */}
          <div className="inline-flex items-center p-1 rounded-xl bg-zinc-200/80 mt-2">
            <button
              type="button"
              onClick={() => setBilling("MONTHLY")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                billing === "MONTHLY"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-600"
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setBilling("ANNUAL")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                billing === "ANNUAL"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-600"
              }`}
            >
              Anual (25% OFF)
            </button>
          </div>
        </section>

        {selectedPlan && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm text-emerald-900 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Plano <strong>{selectedPlan}</strong> ativado com sucesso! Seus benefícios já valem no próximo checkout.
            </span>
            <Link href="/wallet" className="font-bold underline ml-2">
              Ver na Wallet
            </Link>
          </div>
        )}

        {/* 2 Cards de Planos */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {PLANS.map((plan) => {
            const price =
              billing === "MONTHLY"
                ? plan.monthlyPrice
                : plan.annualPrice / 12;

            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between gap-6 border transition-all ${
                  plan.highlight
                    ? "bg-[#111114] text-white border-zinc-800 shadow-2xl"
                    : "bg-white text-[#141416] border-zinc-200 shadow-md"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                        plan.highlight
                          ? "bg-amber-400 text-zinc-950"
                          : "bg-zinc-100 text-zinc-700"
                      }`}
                    >
                      {plan.badge}
                    </span>
                    {plan.highlight && (
                      <Sparkles className="w-5 h-5 text-amber-400" />
                    )}
                  </div>

                  <div>
                    <h2 className="text-2xl font-black">{plan.name}</h2>
                    <p
                      className={`text-xs mt-1 ${
                        plan.highlight ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      {plan.tagline}
                    </p>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black tracking-tight">
                        R$ {price.toFixed(2).replace(".", ",")}
                      </span>
                      <span
                        className={`text-xs ${
                          plan.highlight ? "text-zinc-400" : "text-zinc-500"
                        }`}
                      >
                        /mês
                      </span>
                    </div>
                    {billing === "ANNUAL" && (
                      <p className="text-[11px] text-emerald-500 font-semibold mt-0.5">
                        Cobrado R$ {plan.annualPrice.toFixed(2).replace(".", ",")} por ano
                      </p>
                    )}
                  </div>

                  <ul className="space-y-3 pt-4 border-t border-current/10 text-xs sm:text-sm">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            plan.highlight
                              ? "text-amber-400"
                              : "text-emerald-600"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPlan(plan.name)}
                  className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                    plan.highlight
                      ? "bg-white hover:bg-zinc-200 text-zinc-950"
                      : "bg-[#141416] hover:bg-zinc-800 text-white"
                  }`}
                >
                  Assinar {plan.name}
                </button>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
