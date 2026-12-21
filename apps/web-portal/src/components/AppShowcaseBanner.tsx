"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  Bell,
  Home,
  QrCode,
  Signal,
  Sparkles,
  Star,
  User,
  Users,
  Wallet,
  Wifi,
  Wine,
} from "lucide-react";
import {
  MagneticWrap,
  NumberTicker,
  RevealSection,
} from "@/components/MoovaMotionPrimitives";

type PhoneTab = "Home" | "Galera" | "Carteira" | "Bar" | "Perfil";

const PHONE_NAV_ITEMS: { id: PhoneTab; label: string; icon: typeof Home }[] = [
  { id: "Home", label: "Home", icon: Home },
  { id: "Galera", label: "Galera", icon: Users },
  { id: "Carteira", label: "Carteira", icon: Wallet },
  { id: "Bar", label: "Bar", icon: Wine },
  { id: "Perfil", label: "Perfil", icon: User },
];

export function AppShowcaseBanner() {
  const [activePhoneTab, setActivePhoneTab] = useState<PhoneTab>("Home");

  return (
    <section
      aria-labelledby="moova-app-showcase-heading"
      className="relative overflow-hidden rounded-3xl bg-[#0D0E12] text-white border border-white/10 shadow-2xl"
    >
      {/* Luzes ambientes sutis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full bg-[#F59E0B]/12 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 w-[380px] h-[320px] rounded-full bg-violet-600/15 blur-[110px]"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-14">
        {/* COLUNA ESQUERDA — BENEFÍCIOS */}
        <div className="lg:col-span-4 space-y-7">
          {/* Bloco 1 */}
          <RevealSection delay={0} className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-zinc-400">
              BENEFÍCIOS DE TER O APP
            </p>
            <h2 className="font-display text-3xl sm:text-[34px] font-bold uppercase tracking-tight leading-[1.02] text-white">
              PAGA TUDO PELO APP.
              <span className="block text-[#F59E0B] mt-1">ATÉ SEM SINAL.</span>
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Bebida, comida, lojinha: é só mostrar o celular. Funciona mesmo
              quando a internet do evento some.
            </p>
          </RevealSection>

          {/* Bloco 2 */}
          <RevealSection delay={0.08} className="space-y-2 border-t border-white/10 pt-5">
            <h3 className="font-display text-lg font-bold uppercase tracking-tight leading-snug text-white">
              RECARGA{" "}
              <span className="relative inline-block text-white">
                NA HORA
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 -bottom-0.5 h-[3px] rounded-full bg-[#F59E0B]"
                />
              </span>{" "}
              QUE BATER A SEDE.
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Coloque saldo de onde estiver, sem cartão físico e sem fila de
              caixa.
            </p>
          </RevealSection>

          {/* Bloco 3 */}
          <RevealSection
            delay={0.14}
            className="flex items-start gap-4 border-t border-white/10 pt-5"
          >
            <span
              aria-hidden="true"
              className="font-display text-5xl font-bold leading-[0.88] select-none text-transparent [-webkit-text-stroke:1.5px_rgba(245,158,11,0.75)] shrink-0"
            >
              3
            </span>
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold uppercase tracking-tight leading-snug text-white">
                INGRESSO EM 3 TOQUES.
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Comprou, chegou no app. O QR Code dinâmico já é a sua entrada.
              </p>
            </div>
          </RevealSection>

          {/* Link inferior */}
          <RevealSection delay={0.2} className="border-t border-white/10 pt-5 space-y-1">
            <a
              href="/wallet"
              className="group inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-white hover:text-[#F59E0B] transition-colors"
            >
              <span>LINE-UP NO BOLSO</span>
              <ArrowRight className="w-4 h-4 text-[#F59E0B] transition-transform group-hover:translate-x-1" />
            </a>
            <p className="text-xs text-zinc-400">
              Horários de cada show pra você não perder nenhum.
            </p>
          </RevealSection>
        </div>

        {/* COLUNA CENTRAL — MOCKUP IPHONE REALISTA EM CSS/JSX */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.08 }}
          className="lg:col-span-4 flex justify-center"
        >
          <div className="relative moova-float-slow">
            {/* Botões laterais do aparelho */}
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

            {/* Moldura Titanium Dark */}
            <div className="w-[278px] sm:w-[294px] rounded-[2.9rem] p-[9px] bg-gradient-to-b from-zinc-600/80 via-zinc-900 to-zinc-800 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.92)] ring-1 ring-white/15">
              {/* Tela interna */}
              <div className="rounded-[2.35rem] bg-[#090A0E] border border-white/10 overflow-hidden flex flex-col">
                {/* Barra de status + Ilha Dinâmica */}
                <div className="px-5 pt-3 pb-2 flex items-center justify-between text-[11px] font-semibold text-white">
                  <span className="tabular-nums tracking-tight">15:41</span>
                  <div className="w-[88px] h-[22px] rounded-full bg-black border border-white/10 flex items-center justify-end pr-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-900 ring-1 ring-indigo-500/40" />
                  </div>
                  <div className="flex items-center gap-1 text-white/90">
                    <Signal className="w-3 h-3" />
                    <Wifi className="w-3 h-3" />
                    <BatteryFull className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Saudação do App */}
                <div className="px-4 pt-2 pb-3 flex items-center justify-between">
                  <div>
                    <p className="font-display text-sm font-bold tracking-tight text-white">
                      OI, FELIPE 👋
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Viva o melhor da MOOVA
                    </p>
                  </div>
                  <div className="relative w-8 h-8 rounded-full bg-white/10 border border-white/10 flex items-center justify-center">
                    <Bell className="w-3.5 h-3.5 text-zinc-200" />
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                  </div>
                </div>

                {/* Card Colorido de Destaque */}
                <div className="px-3.5 pb-3">
                  <div className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-[#F59E0B] via-[#EA580C] to-[#7C3AED] shadow-lg">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/20 blur-xl"
                    />
                    <div className="relative z-10 space-y-2.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-sm text-[9px] font-bold uppercase tracking-wider text-amber-200">
                        <Sparkles className="w-2.5 h-2.5" />
                        Destaque • Brasília
                      </span>
                      <div>
                        <p className="font-display text-base font-bold uppercase leading-tight text-white">
                          ECLIPSE OPEN AIR
                        </p>
                        <p className="text-[10px] text-white/85 mt-0.5">
                          Sáb • 22h • Setor de Clubes Sul
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <a
                          href="/eventos/eclipse-techno-setor-de-clubes"
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-white text-[#0D0E12] text-[10px] font-black uppercase tracking-wide text-center hover:bg-zinc-100 transition-colors"
                        >
                          COMPRE AGORA!
                        </a>
                        <a
                          href="/eventos/eclipse-techno-setor-de-clubes"
                          className="py-1.5 px-2.5 rounded-lg bg-black/35 hover:bg-black/50 backdrop-blur-sm border border-white/20 text-white text-[10px] font-bold uppercase tracking-wide transition-colors"
                        >
                          + SAIBA MAIS
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Cashless Offline */}
                <div className="px-3.5 pb-3 space-y-2">
                  <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] shrink-0" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-200 truncate">
                        CASHLESS OFFLINE
                      </span>
                    </div>
                    <span className="font-display text-sm font-bold text-[#F59E0B] tabular-nums shrink-0">
                      R$ 145,00
                    </span>
                  </div>

                  {/* Mini status da aba ativa no mockup */}
                  <div className="rounded-xl bg-[#13151C] border border-white/5 px-3 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-white leading-tight">
                          {activePhoneTab === "Home" && "QR Dinâmico Ativo"}
                          {activePhoneTab === "Galera" && "Squad • 6 confirmados"}
                          {activePhoneTab === "Carteira" && "2 ingressos prontos"}
                          {activePhoneTab === "Bar" && "Bar Express sem fila"}
                          {activePhoneTab === "Perfil" && "Moova Pass • VIP"}
                        </p>
                        <p className="text-[9px] text-zinc-400">
                          Atualiza offline a cada 15s
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                      PRONTO
                    </span>
                  </div>
                </div>

                {/* Barra de Navegação Inferior (5 ícones) */}
                <div className="mt-1 border-t border-white/10 bg-[#0D0E13] px-2 pt-2 pb-2.5">
                  <div className="grid grid-cols-5 gap-1">
                    {PHONE_NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isActive = activePhoneTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActivePhoneTab(item.id)}
                          className={`flex flex-col items-center gap-1 py-1 rounded-lg transition-colors cursor-pointer ${
                            isActive
                              ? "text-[#F59E0B]"
                              : "text-zinc-500 hover:text-zinc-300"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-[9px] font-semibold leading-none">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {/* Home indicator iOS */}
                  <div className="mt-2.5 flex justify-center">
                    <span className="w-24 h-1 rounded-full bg-white/25" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* COLUNA DIREITA — DOWNLOAD & NOTAS */}
        <div className="lg:col-span-4 space-y-6">
          <RevealSection delay={0.1} className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F59E0B]">
              APP MOOVATICKETS.COM.BR
            </p>
            <h2
              id="moova-app-showcase-heading"
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[1.02] text-white"
            >
              O ROLÊ INTEIRO NO SEU BOLSO
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Ingresso, saldo, pagamento e line-up. Tudo num app só, do portão
              ao último show.
            </p>
          </RevealSection>

          {/* Botões de Loja */}
          <RevealSection delay={0.18} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <MagneticWrap className="w-full" strength={5}>
                <a
                  href="/wallet"
                  className="group relative overflow-hidden w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white text-[#0D0E12] hover:bg-[#F59E0B] transition-colors shadow-lg"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent moova-shimmer-sweep"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="relative z-10 w-6 h-6 fill-current shrink-0"
                  >
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.08-.52 2.72-1.3Z" />
                  </svg>
                  <div className="relative z-10 leading-tight text-left">
                    <span className="block text-[10px] font-semibold opacity-75">
                      Baixar na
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
                  className="group relative overflow-hidden w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 hover:border-[#F59E0B]/60 text-white transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-[#F59E0B]/25 to-transparent moova-shimmer-sweep"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="relative z-10 w-6 h-6 fill-current shrink-0 text-[#F59E0B]"
                  >
                    <path d="M3.609 1.814 13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92Zm10.89 10.893 2.302 2.302-10.937 6.333 8.635-8.635Zm3.199-3.198 2.807 1.626a1 1 0 0 1 0 1.73l-2.808 1.626L15.206 12l2.492-2.491ZM5.864 2.658 16.8 8.99l-2.302 2.302-8.634-8.634Z" />
                  </svg>
                  <div className="relative z-10 leading-tight text-left">
                    <span className="block text-[10px] font-semibold text-zinc-400">
                      Disponível no
                    </span>
                    <span className="block font-display text-sm font-bold">
                      Google Play
                    </span>
                  </div>
                </a>
              </MagneticWrap>
            </div>

            {/* Botão secundário discreto PWA Portaria / Produtor */}
            <a
              href="/portaria"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-[#F59E0B] transition-colors pt-1"
            >
              <span>Abrir MOOVA Pro (Portaria / Produtor PWA)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </RevealSection>

          {/* Divisor horizontal sutil + Avaliações */}
          <RevealSection
            delay={0.26}
            className="border-t border-white/10 pt-5 grid grid-cols-2 gap-6"
          >
            <div className="space-y-1">
              <p className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                <NumberTicker value={4.5} decimals={1} />
              </p>
              <div
                className="flex items-center gap-0.5 text-[#F59E0B]"
                aria-label="Avaliação 4,5 de 5 estrelas na App Store"
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]"
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-zinc-400">App Store</p>
            </div>

            <div className="space-y-1 border-l border-white/10 pl-6">
              <p className="font-display text-3xl font-bold tracking-tight text-white tabular-nums">
                <NumberTicker value={4.8} decimals={1} />
              </p>
              <div
                className="flex items-center gap-0.5 text-[#F59E0B]"
                aria-label="Avaliação 4,8 de 5 estrelas no Google Play"
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]"
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-zinc-400">Google Play</p>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
