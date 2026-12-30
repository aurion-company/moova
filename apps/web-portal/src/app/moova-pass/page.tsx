"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Crown, Sparkles, CheckCircle2 } from "lucide-react";
import { USER_AREA_I18N, useMoovaLang, type LangCode } from "@/lib/i18n";
import {
  MoovaPassAsaasModal,
  type CheckoutPlanInfo,
} from "@/components/MoovaPassAsaasModal";

interface LocalizedPlan {
  id: "CLUB" | "BLACK";
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  highlight: boolean;
  badge: string;
  features: string[];
}

const PLANS_BY_LANG: Record<LangCode, LocalizedPlan[]> = {
  "pt-BR": [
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
      tagline: "Taxa zero em todo ingresso, 2x1 em pratos principais e fila rápida na porta.",
      monthlyPrice: 49.9,
      annualPrice: 449.0,
      highlight: true,
      badge: "Mais escolhido",
      features: [
        "Taxa zero (100% de isenção) em todos os ingressos",
        "5% de cashback em Moovs + bônus em dobro na Companhia de Rolê",
        "3x mais chances nos sorteios semanais (ingressos, jantares e hotéis)",
        "Pré-venda com 48h de antecedência em festivais",
        "2x1 em pratos principais e mesa prioritária em restaurantes",
        "Fila rápida (Fast Pass) em casas e festivais parceiros",
      ],
    },
  ],
  en: [
    {
      id: "CLUB",
      name: "Moova Pass Club",
      tagline: "For weekly explorers who want to save on ticket fees and dining.",
      monthlyPrice: 19.9,
      annualPrice: 179.0,
      highlight: false,
      badge: "Most accessible",
      features: [
        "50% off convenience fees on all tickets",
        "3% cashback in Moovs on every purchase",
        "Entry into weekly ticket & dinner giveaways (1x)",
        "Exclusive 24h early-access presales",
        "Welcome drink or dessert at partner restaurants",
        "Redeem Moovs directly on your restaurant bill",
      ],
    },
    {
      id: "BLACK",
      name: "Moova Pass Black",
      tagline: "Full VIP experience with zero fees, 2-for-1 dining and maximum cashback.",
      monthlyPrice: 49.9,
      annualPrice: 449.0,
      highlight: true,
      badge: "Most popular • VIP",
      features: [
        "ZERO FEES (100% waived) on all tickets",
        "5% cashback in Moovs + 2x Match bonus",
        "3x chances in weekly VIP giveaways (tickets, dinners & hotels)",
        "48h VIP early-access presales for festivals",
        "2-for-1 main dishes & priority seating at restaurants",
        "Fast Pass lane at partner clubs & festivals",
      ],
    },
  ],
  es: [
    {
      id: "CLUB",
      name: "Moova Pass Club",
      tagline: "Para quienes salen cada semana y quieren ahorrar en cargos y restaurantes.",
      monthlyPrice: 19.9,
      annualPrice: 179.0,
      highlight: false,
      badge: "Más accesible",
      features: [
        "50% de descuento en el cargo por servicio en entradas",
        "3% de cashback en Moovs en todas tus compras",
        "Participa en sorteos semanales de entradas y cenas (1x)",
        "Preventa exclusiva con 24h de anticipación",
        "Welcome drink o postre en restaurantes asociados",
        "Descuento con Moovs directo en la cuenta del restaurante",
      ],
    },
    {
      id: "BLACK",
      name: "Moova Pass Black",
      tagline: "Experiencia VIP completa con cargo cero, 2x1 en gastronomía y cashback máximo.",
      monthlyPrice: 49.9,
      annualPrice: 449.0,
      highlight: true,
      badge: "Más elegido • VIP",
      features: [
        "CARGO CERO (100% exento) en todas las entradas",
        "5% de cashback en Moovs + bono doble en Match",
        "3x más chances en sorteos VIP semanales (entradas, cenas y hoteles)",
        "Preventa VIP con 48h de anticipación en festivales",
        "2x1 en platos principales y mesa prioritaria en restaurantes",
        "Fila rápida (Fast Pass) en locales y festivales asociados",
      ],
    },
  ],
};

const LABELS_BY_LANG = {
  "pt-BR": {
    monthly: "Mensal",
    annual: "Anual (25% OFF)",
    perMonth: "/mês",
    billedYearly: (val: string) => `Cobrado R$ ${val} por ano`,
    subscribe: (name: string) => `Assinar ${name}`,
    activeBanner: (name: string) =>
      `Plano ${name} selecionado neste preview! Seus benefícios serão cobrados via Pix/Cartão quando o gateway for ativado no /admin.`,
    viewWallet: "Ver na Wallet",
  },
  en: {
    monthly: "Monthly",
    annual: "Annual (25% OFF)",
    perMonth: "/mo",
    billedYearly: (val: string) => `Billed R$ ${val} per year`,
    subscribe: (name: string) => `Subscribe to ${name}`,
    activeBanner: (name: string) =>
      `${name} selected in preview mode! Billing via Pix/Card activates once your gateway is connected in /admin.`,
    viewWallet: "View in Wallet",
  },
  es: {
    monthly: "Mensual",
    annual: "Anual (25% OFF)",
    perMonth: "/mes",
    billedYearly: (val: string) => `Cobrado R$ ${val} al año`,
    subscribe: (name: string) => `Suscribirme a ${name}`,
    activeBanner: (name: string) =>
      `¡Plan ${name} seleccionado en vista previa! El cobro vía Pix/Tarjeta se activa al conectar el gateway en /admin.`,
    viewWallet: "Ver en Billetera",
  },
} as const;

export default function MoovaPassPage() {
  const activeLang = useMoovaLang();
  const ut = USER_AREA_I18N[activeLang];
  const plans = PLANS_BY_LANG[activeLang];
  const copy = LABELS_BY_LANG[activeLang];
  const [billing, setBilling] = useState<"MONTHLY" | "ANNUAL">("ANNUAL");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [checkoutPlan, setCheckoutPlan] = useState<CheckoutPlanInfo | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-pass-selected-plan");
      if (saved) setSelectedPlan(saved);
    } catch {
      // ignora
    }
  }, []);

  function handleSelectPlan(plan: LocalizedPlan) {
    setCheckoutPlan({
      id: plan.id,
      name: plan.name,
      billing,
      totalPrice: billing === "MONTHLY" ? plan.monthlyPrice : plan.annualPrice,
    });
  }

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
            {ut.moovaPass.heroSub} Se paga em 1 ingresso + 1 jantar por mês. Sem fidelidade — cancele em 1 clique na Wallet.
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
              {copy.monthly}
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
              {copy.annual}
            </button>
          </div>
        </section>

        {selectedPlan && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm text-emerald-900 flex flex-wrap items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{copy.activeBanner(selectedPlan)}</span>
            <Link href="/wallet" className="font-bold underline ml-1">
              {copy.viewWallet}
            </Link>
          </div>
        )}

        {/* 2 Cards de Planos */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {plans.map((plan) => {
            const price =
              billing === "MONTHLY" ? plan.monthlyPrice : plan.annualPrice / 12;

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
                      {billing === "ANNUAL" && (
                        <span
                          className={`text-xs line-through ml-1.5 ${
                            plan.highlight ? "text-zinc-500" : "text-zinc-400"
                          }`}
                        >
                          R$ {plan.monthlyPrice.toFixed(2).replace(".", ",")}
                        </span>
                      )}
                      <span
                        className={`text-xs ${
                          plan.highlight ? "text-zinc-400" : "text-zinc-500"
                        }`}
                      >
                        {copy.perMonth}
                      </span>
                    </div>
                    {billing === "ANNUAL" && (
                      <p className="text-[11px] text-emerald-500 font-semibold mt-0.5">
                        {copy.billedYearly(
                          plan.annualPrice.toFixed(2).replace(".", ",")
                        )}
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
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                    plan.highlight
                      ? "bg-white hover:bg-zinc-200 text-zinc-950"
                      : "bg-[#141416] hover:bg-zinc-800 text-white"
                  }`}
                >
                  {copy.subscribe(plan.name)}
                </button>
              </div>
            );
          })}
        </section>
      </main>

      <MoovaPassAsaasModal
        plan={checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
        onActivated={(planName) => {
          setSelectedPlan(planName);
          try {
            window.localStorage.setItem("moova-pass-selected-plan", planName);
          } catch {
            // ignora
          }
        }}
      />
    </div>
  );
}
