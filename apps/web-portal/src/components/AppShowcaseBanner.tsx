"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  Calendar,
  Compass,
  Flame,
  MapPin,
  ScanLine,
  Search,
  Signal,
  Sparkles,
  Ticket,
  User,
  Users,
  Wifi,
} from "lucide-react";
import { MOBILE_I18N } from "@moova/i18n";
import { MagneticWrap, RevealSection } from "@/components/MoovaMotionPrimitives";
import { translateDynamicText, useMoovaLang, type LangCode } from "@/lib/i18n";

const APP_BANNER_I18N: Record<
  LangCode,
  {
    perksEyebrow: string;
    payTitleLine1: string;
    payTitleLine2: string;
    payDesc: string;
    topupBefore: string;
    topupHighlight: string;
    topupAfter: string;
    topupDesc: string;
    threeTapsTitle: string;
    threeTapsDesc: string;
    lineupLink: string;
    lineupDesc: string;
    rightTitle: string;
    rightDesc: string;
    appStoreSub: string;
    googlePlaySub: string;
    openProPwa: string;
  }
> = {
  "pt-BR": {
    perksEyebrow: "BENEFÍCIOS DE TER O APP",
    payTitleLine1: "PAGA TUDO PELO APP.",
    payTitleLine2: "ATÉ SEM SINAL.",
    payDesc:
      "Bebida, comida, lojinha: é só mostrar o celular. Funciona mesmo quando a internet do evento some.",
    topupBefore: "RECARGA",
    topupHighlight: "NA HORA",
    topupAfter: "QUE BATER A SEDE.",
    topupDesc:
      "Coloque saldo de onde estiver, sem cartão físico e sem fila de caixa.",
    threeTapsTitle: "INGRESSO EM 3 TOQUES.",
    threeTapsDesc:
      "Comprou, chegou no app. O QR Code dinâmico já é a sua entrada.",
    lineupLink: "LINE-UP NO BOLSO",
    lineupDesc: "Horários de cada show pra você não perder nenhum.",
    rightTitle: "O ROLÊ INTEIRO NO SEU BOLSO",
    rightDesc:
      "Ingresso, saldo, pagamento e line-up. Tudo num app só, do portão ao último show.",
    appStoreSub: "Baixar na",
    googlePlaySub: "Disponível no",
    openProPwa: "Abrir MOOVA Pro (Portaria / Produtor PWA)",
  },
  en: {
    perksEyebrow: "WHY GET THE APP",
    payTitleLine1: "PAY FOR EVERYTHING.",
    payTitleLine2: "EVEN OFFLINE.",
    payDesc:
      "Drinks, food, merch: just tap or show your phone. Works seamlessly even when venue Wi-Fi drops.",
    topupBefore: "TOP UP",
    topupHighlight: "INSTANTLY",
    topupAfter: "WHENEVER THIRST HITS.",
    topupDesc:
      "Add balance from anywhere — no physical cashless card and zero cashier lines.",
    threeTapsTitle: "TICKETS IN 3 TAPS.",
    threeTapsDesc:
      "Buy once, lands straight in the app. Your dynamic QR Code is your entry pass.",
    lineupLink: "LINEUP IN YOUR POCKET",
    lineupDesc: "Set times for every stage so you never miss an artist.",
    rightTitle: "THE WHOLE NIGHT IN YOUR POCKET",
    rightDesc:
      "Tickets, cashless balance, split payments, and set times. All in one app, from gate check-in to the closing set.",
    appStoreSub: "Download on the",
    googlePlaySub: "Get it on",
    openProPwa: "Open MOOVA Pro (Door / Producer PWA)",
  },
  es: {
    perksEyebrow: "BENEFICIOS DE TENER LA APP",
    payTitleLine1: "PAGA TODO CON LA APP.",
    payTitleLine2: "INCLUSO SIN SEÑAL.",
    payDesc:
      "Bebida, comida y tienda oficial: solo muestra tu celular. Funciona incluso cuando cae el internet del evento.",
    topupBefore: "RECARGA",
    topupHighlight: "AL INSTANTE",
    topupAfter: "SIN HACER FILA.",
    topupDesc:
      "Carga saldo desde donde estés, sin tarjeta física ni filas de caja.",
    threeTapsTitle: "ENTRADA EN 3 TOQUES.",
    threeTapsDesc:
      "Compras y llega directo a la app. El Código QR dinámico ya es tu acceso.",
    lineupLink: "LINE-UP EN TU BOLSILLO",
    lineupDesc: "Horarios de cada show para que no te pierdas ninguno.",
    rightTitle: "TODA LA SALIDA EN TU BOLSILLO",
    rightDesc:
      "Entradas, saldo, pagos y line-up. Todo en una sola app, desde la puerta hasta el último show.",
    appStoreSub: "Descárgalo en",
    googlePlaySub: "Disponible en",
    openProPwa: "Abrir MOOVA Pro (Puerta / Productor PWA)",
  },
};

const DEMO_EVENT = {
  category: "Festivais",
  badge: "Últimos do 2º Lote",
  title: "Na Praia Festival — Noite Tropical",
  subtitle: "Vintage Culture, Menos é Mais & Bhaskar",
  dateLabel: "Sáb, 18 Out",
  timeLabel: "16h00",
  region: "Asa Norte • DF",
  priceFrom: 160,
  cashbackPercent: 5,
};

const DEMO_CATEGORIES = ["Festivais", "Eletrônica", "Sertanejo", "Pagode"];

const TAB_ICONS = [Compass, Ticket, Users, ScanLine, User] as const;

export function AppShowcaseBanner() {
  const lang = useMoovaLang();
  const ab = APP_BANNER_I18N[lang];
  const mt = MOBILE_I18N[lang] ?? MOBILE_I18N["pt-BR"];
  const tr = (text: string) => translateDynamicText(text, lang);
  const tabLabels = [mt.tabs.explore, mt.tabs.wallet, mt.tabs.squad, mt.tabs.doorCheckin, mt.tabs.profile];

  return (
    <section
      aria-labelledby="moova-app-showcase-heading"
      className="relative overflow-hidden rounded-3xl bg-[#0D0E12] text-white border border-white/10"
    >
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
        {/* COLUNA ESQUERDA — BENEFÍCIOS */}
        <div className="lg:col-span-4 space-y-7">
          <RevealSection delay={0} className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-zinc-400">
              {ab.perksEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-[34px] font-bold uppercase tracking-tight leading-[1.02] text-white">
              {ab.payTitleLine1}
              <span className="block text-[#EBCB7F] mt-1">{ab.payTitleLine2}</span>
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">{ab.payDesc}</p>
          </RevealSection>

          <RevealSection delay={0.08} className="space-y-2 border-t border-white/10 pt-5">
            <h3 className="font-display text-lg font-bold uppercase tracking-tight leading-snug text-white">
              {ab.topupBefore}{" "}
              <span className="relative inline-block text-white">
                {ab.topupHighlight}
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-[3px] rounded-full bg-[#EBCB7F]"
                />
              </span>{" "}
              {ab.topupAfter}
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {ab.topupDesc}
            </p>
          </RevealSection>

          <RevealSection
            delay={0.14}
            className="flex items-start gap-4 border-t border-white/10 pt-5"
          >
            <span
              aria-hidden="true"
              className="font-display text-5xl font-bold leading-[0.88] select-none text-transparent [-webkit-text-stroke:1.5px_rgba(235,203,127,0.75)] shrink-0"
            >
              3
            </span>
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold uppercase tracking-tight leading-snug text-white">
                {ab.threeTapsTitle}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {ab.threeTapsDesc}
              </p>
            </div>
          </RevealSection>

          <RevealSection delay={0.2} className="border-t border-white/10 pt-5 space-y-1">
            <a
              href="/wallet"
              className="group inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-white hover:text-[#EBCB7F] transition-colors"
            >
              <span>{ab.lineupLink}</span>
              <ArrowRight
                className="w-4 h-4 text-[#EBCB7F] transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <p className="text-xs text-zinc-400">{ab.lineupDesc}</p>
          </RevealSection>
        </div>

        {/* COLUNA CENTRAL — MOCKUP DO CELULAR */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1], delay: 0.08 }}
          className="lg:col-span-4 flex justify-center"
        >
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[3px] top-24 h-7 w-[3px] rounded-l bg-zinc-700"
            />
            <span
              aria-hidden="true"
              className="absolute -left-[3px] top-36 h-11 w-[3px] rounded-l bg-zinc-700"
            />
            <span
              aria-hidden="true"
              className="absolute -left-[3px] top-50 h-11 w-[3px] rounded-l bg-zinc-700"
            />
            <span
              aria-hidden="true"
              className="absolute -right-[3px] top-32 h-14 w-[3px] rounded-r bg-zinc-700"
            />

            <div
              role="img"
              aria-label={`${mt.tabs.explore}: ${tr(DEMO_EVENT.title)}`}
              className="w-[278px] sm:w-[294px] rounded-[2.9rem] p-[9px] bg-gradient-to-b from-zinc-600/80 via-zinc-900 to-zinc-800 shadow-2xl shadow-black/60 ring-1 ring-white/15"
            >
              <div className="rounded-[2.35rem] bg-[#0A0A0C] border border-white/10 overflow-hidden flex flex-col h-[560px]">
                {/* barra de status */}
                <div className="px-5 pt-3 pb-1 flex items-center justify-between text-[11px] font-semibold text-white">
                  <span className="tabular-nums tracking-tight">15:41</span>
                  <div className="w-[88px] h-[22px] rounded-full bg-black border border-white/10" />
                  <div className="flex items-center gap-1 text-white">
                    <Signal className="w-3 h-3" aria-hidden="true" />
                    <Wifi className="w-3 h-3" aria-hidden="true" />
                    <BatteryFull className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>

                {/* tela Explorar (espelha apps/mobile-app/app/(tabs)/index.tsx) */}
                <div className="flex-1 overflow-hidden px-3 pt-2 [mask-image:linear-gradient(to_bottom,#000_88%,transparent)]">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-[17px] font-extrabold tracking-tight text-white leading-none">
                        {mt.explore.greeting("Ana")}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-zinc-400">
                        <MapPin className="w-3 h-3 text-violet-400" aria-hidden="true" />
                        Brasília, DF
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-400">
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                      1280 Moovs
                    </span>
                  </div>

                  <div className="flex items-center gap-2 h-10 rounded-xl border border-white/10 bg-[#14141A] px-3 mb-2.5">
                    <Search className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                    <span className="text-[11px] text-zinc-500 truncate">
                      {mt.explore.searchPlaceholder}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mb-3 overflow-hidden">
                    <span className="shrink-0 rounded-full bg-violet-600 border border-violet-600 px-2.5 py-1 text-[10px] font-semibold text-white">
                      {mt.explore.categoriesAll}
                    </span>
                    {DEMO_CATEGORIES.map((cat) => (
                      <span
                        key={cat}
                        className="shrink-0 rounded-full bg-[#14141A] border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-zinc-400"
                      >
                        {tr(cat)}
                      </span>
                    ))}
                  </div>

                  <p className="flex items-center gap-1.5 mb-2 text-[13px] font-bold text-white">
                    <Flame className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                    {mt.explore.featuredTitle}
                  </p>

                  <div className="rounded-2xl border border-white/10 bg-[#14141A] overflow-hidden">
                    <div className="border-l-4 border-violet-600 bg-[#181822] p-3">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="rounded-full bg-violet-600/20 px-2 py-0.5 text-[9px] font-bold text-violet-300">
                          {tr(DEMO_EVENT.category)}
                        </span>
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold text-amber-400 truncate">
                          {tr(DEMO_EVENT.badge)}
                        </span>
                      </div>
                      <p className="text-[13px] font-extrabold leading-snug text-white">
                        {tr(DEMO_EVENT.title)}
                      </p>
                      <p className="mt-0.5 mb-2 text-[10px] text-zinc-300 leading-snug">
                        {tr(DEMO_EVENT.subtitle)}
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9.5px] text-zinc-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          {DEMO_EVENT.dateLabel} • {DEMO_EVENT.timeLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" aria-hidden="true" />
                          {DEMO_EVENT.region}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3">
                      <div className="min-w-0">
                        <p className="text-[9px] text-zinc-500 truncate">
                          {mt.explore.fromPrice} • +{DEMO_EVENT.cashbackPercent}% Moovs
                        </p>
                        <p className="text-[15px] font-extrabold text-white tabular-nums">
                          {DEMO_EVENT.priceFrom.toLocaleString(
                            lang === "en" ? "en-US" : lang === "es" ? "es-ES" : "pt-BR",
                            { style: "currency", currency: "BRL" }
                          )}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-2 text-[9.5px] font-bold text-white">
                        <Ticket className="w-3 h-3" aria-hidden="true" />
                        {mt.explore.buyIn3Taps}
                      </span>
                    </div>
                  </div>
                </div>

                {/* barra de abas do app */}
                <div className="border-t border-white/[0.08] bg-[#0F0F14] px-1 pt-2 pb-3">
                  <div className="grid grid-cols-5">
                    {TAB_ICONS.map((Icon, idx) => (
                      <span
                        key={idx}
                        className={`flex flex-col items-center gap-0.5 ${
                          idx === 0 ? "text-[#7C3AED]" : "text-zinc-500"
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} aria-hidden="true" />
                        <span className="text-[8.5px] font-semibold leading-none truncate max-w-full px-0.5">
                          {tabLabels[idx]}
                        </span>
                      </span>
                    ))}
                  </div>
                  <div className="mt-2.5 flex justify-center">
                    <span className="w-24 h-1 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* COLUNA DIREITA — DOWNLOAD */}
        <div className="lg:col-span-4 space-y-6">
          <RevealSection delay={0.1} className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#EBCB7F]">
              APP MOOVATICKETS.COM.BR
            </p>
            <h2
              id="moova-app-showcase-heading"
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[1.02] text-white"
            >
              {ab.rightTitle}
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">{ab.rightDesc}</p>
          </RevealSection>

          <RevealSection delay={0.18} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <MagneticWrap className="w-full" strength={5}>
                <a
                  href="/wallet"
                  className="group w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white text-[#0D0E12] hover:bg-[#EBCB7F] transition-colors"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="w-6 h-6 fill-current shrink-0"
                  >
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.08-.52 2.72-1.3Z" />
                  </svg>
                  <div className="leading-tight text-left">
                    <span className="block text-[10px] font-semibold opacity-75">
                      {ab.appStoreSub}
                    </span>
                    <span className="block font-display text-sm font-bold">
                      App Store
                    </span>
                  </div>
                </a>
              </MagneticWrap>

              <MagneticWrap className="w-full" strength={5}>
                <a
                  href="/wallet"
                  className="group w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 hover:border-[#EBCB7F]/60 text-white transition-colors"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="w-6 h-6 fill-current shrink-0 text-[#EBCB7F]"
                  >
                    <path d="M3.609 1.814 13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92Zm10.89 10.893 2.302 2.302-10.937 6.333 8.635-8.635Zm3.199-3.198 2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491ZM5.864 2.658 16.8 8.99l-2.302 2.302-8.634-8.634Z" />
                  </svg>
                  <div className="leading-tight text-left">
                    <span className="block text-[10px] font-semibold text-zinc-400">
                      {ab.googlePlaySub}
                    </span>
                    <span className="block font-display text-sm font-bold">
                      Google Play
                    </span>
                  </div>
                </a>
              </MagneticWrap>
            </div>

            <a
              href="/portaria"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-[#EBCB7F] transition-colors pt-1"
            >
              <span>{ab.openProPwa}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
