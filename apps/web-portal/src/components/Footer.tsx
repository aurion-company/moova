"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowUp, Smartphone, Play, Globe } from "lucide-react";
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
  MagneticWrap,
} from "@/components/MoovaMotionPrimitives";
import {
  FOOTER_I18N,
  LANG_OPTIONS,
  readLangCookie,
  writeLangCookie,
  type LangCode,
} from "@/lib/i18n";

const PARTNER_LOGOS = [
  "BSB PULSE",
  "ORLA CLUB",
  "CASA CERRADO",
  "PONTÃO BSB",
  "KURO IZAKAYA",
  "CCBB TEATRO",
];

const COLUMNS = [
  {
    title: "SOBRE",
    links: [
      { label: "Sou produtor", href: "/para-produtores" },
      { label: "Moova para Restaurantes", href: "/para-produtores" },
      { label: "Moova Pass VIP", href: "/moova-pass" },
      { label: "Sorteios Exclusivos", href: "/sorteios" },
      { label: "Minha Galera (Grupos)", href: "/squads" },
      { label: "Trabalhe conosco 🚀", href: "/carreiras" },
      { label: "Press kit", href: "/press-kit" },
    ],
  },
  {
    title: "REGIÕES EM BRASÍLIA",
    links: [
      { label: "Asa Sul", href: "/regioes/asa-sul" },
      { label: "Asa Norte", href: "/regioes/asa-norte" },
      { label: "Lago Sul & Pontão", href: "/regioes/lago-sul" },
      { label: "Setor de Clubes", href: "/regioes/setor-de-clubes" },
      { label: "Sudoeste & Noroeste", href: "/regioes/sudoeste" },
      { label: "Ver tudo", href: "/cidades/brasilia", underline: true },
    ],
  },
  {
    title: "PRINCIPAIS PARCEIROS",
    links: [
      { label: "Seja um Parceiro Oficial", href: "/para-produtores" },
      { label: "Casas & Festivais em BSB", href: "/cidades/brasilia" },
      { label: "Restaurantes Verificados", href: "/cidades/brasilia" },
      { label: "Ver tudo", href: "/cidades/brasilia", underline: true },
    ],
  },
  {
    title: "EXPERIÊNCIAS",
    links: [
      { label: "Explorar Eventos", href: "/" },
      { label: "Sorteios Moova Pass", href: "/sorteios" },
      { label: "Minha Galera & Matches", href: "/squads" },
      { label: "Carteira & Moovs", href: "/wallet" },
      { label: "Ver tudo", href: "/", underline: true },
    ],
  },
  {
    title: "SUPORTE",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Entre em contato conosco", href: "/contato" },
      { label: "Denunciar conteúdo", href: "/denunciar" },
    ],
  },
];

const SPRING_ELASTIC = { type: "spring" as const, stiffness: 420, damping: 20 };

export function Footer() {
  const [activeLang, setActiveLang] = useState<LangCode>("pt-BR");

  useEffect(() => {
    setActiveLang(readLangCookie());
  }, []);

  const handleSelectLang = (code: LangCode) => {
    setActiveLang(code);
    writeLangCookie(code);
  };

  const t = FOOTER_I18N[activeLang];
  function handleScrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="relative bg-[#0A0A0C] text-[#FAFAFC] mt-auto overflow-hidden">
      {/* Linha superior com gradiente animado sutil */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 moova-border-beam opacity-85"
      />

      <div className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 lg:px-6 pt-14 pb-10 space-y-12">
        {/* 2. BRAND + CTA PROMOVA SEU EVENTO */}
        <StaggerContainer
          staggerDelay={0.08}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <StaggerItem>
            <MagneticWrap strength={4}>
              <Link
                href="/"
                className="flex items-center gap-2 transition-transform duration-200 hover:scale-[1.03]"
                aria-label="MOOVA"
              >
                <img
                  src="/brand/White.svg"
                  alt="MOOVA"
                  className="h-7 w-auto object-contain"
                />
              </Link>
            </MagneticWrap>
          </StaggerItem>

          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_ELASTIC}
            >
              <Link
                href="/para-produtores"
                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/20 hover:border-white/50 text-[11px] font-black uppercase tracking-wider text-white transition-colors"
              >
                <span>Promova seu evento</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </StaggerItem>
        </StaggerContainer>

        {/* 3. GRID 5 COLUNAS */}
        <StaggerContainer
          staggerDelay={0.06}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8"
        >
          {COLUMNS.map((col) => (
            <StaggerItem key={col.title} className="space-y-3">
              <h3 className="text-[11px] font-black uppercase tracking-wider text-white">
                {col.title}
              </h3>
              <ul className="space-y-2">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`inline-block text-xs text-zinc-400 hover:text-white hover:translate-x-1 transition-all duration-200 ${
                        item.underline ? "underline underline-offset-4" : ""
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* 4. COMUNIDADE (APP STORE / PLAY STORE) & REDES SOCIAIS */}
        <StaggerContainer
          staggerDelay={0.08}
          className="flex flex-wrap items-center justify-between gap-6 pt-4"
        >
          <StaggerItem className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-white">
              Entre na comunidade
            </p>
            <div className="flex items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -3, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold cursor-pointer transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                <span>App Store</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -3, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Store</span>
              </motion.button>
            </div>
          </StaggerItem>

          <StaggerItem className="space-y-3 sm:text-right">
            <p className="text-[11px] font-black uppercase tracking-wider text-white">
              Nossas redes sociais :)
            </p>
            <div className="flex items-center sm:justify-end gap-3 text-xs font-bold text-zinc-300">
              <motion.a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -3, scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 hover:text-white transition-colors"
              >
                Instagram
              </motion.a>
              <motion.a
                href="https://spotify.com"
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -3, scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 hover:text-white transition-colors"
              >
                Spotify
              </motion.a>
              <motion.a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -3, scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 hover:text-white transition-colors"
              >
                LinkedIn
              </motion.a>
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* 4.5 BANDEIRAS DE PAGAMENTO (LOGOS SVG OFICIAIS MONOCROMÁTICAS 1 COR) */}
        <StaggerContainer
          staggerDelay={0.05}
          className="py-3.5 border-t border-white/10 flex flex-wrap items-center justify-center gap-7 sm:gap-10 text-zinc-300"
        >
          {/* VISA (Official Vector Path) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, scale: 1.06 }}
              transition={SPRING_ELASTIC}
              className="cursor-default"
            >
              <svg
                viewBox="0 0 780 250"
                className="h-5 w-auto opacity-85 hover:opacity-100 transition-opacity"
                fill="currentColor"
                aria-label="Visa"
              >
                <path d="M293.2 246.3l33.4-195.8h53.3l-33.4 195.8h-53.3zm246.1-191.2c-10.6-4-27.2-8.2-47.9-8.2-52.8 0-90 26.6-90.2 64.7-.3 28.2 26.6 43.9 46.9 53.3 20.8 9.6 27.8 15.8 27.7 24.4-.1 13.2-16.6 19.2-32 19.2-21.4 0-32.8-3-50.3-10.2l-6.9-3.1-7.5 43.8c12.5 5.5 35.6 10.2 59.6 10.5 56.2 0 92.6-26.3 93-67 .2-22.3-14.1-39.3-45-53.3-18.8-9.1-30.3-15.2-30.2-24.4 0-8.2 9.8-16.9 30.9-16.9 17.6-.3 30.4 3.5 40.4 7.5l4.8 2.3 7.7-42.6zm137.4-4.6h-41.2c-12.8 0-22.3 3.5-27.9 16.3l-79.2 179.5h56l11.2-29.3h68.4c1.6 6.8 6.5 29.3 6.5 29.3h49.5l-43.3-195.8zm-65.8 126.4c4.4-11.2 21.3-54.8 21.3-54.8-.3.5 4.4-11.3 7.1-18.7l3.6 16.9s10.2 46.8 12.4 56.6h-44.4zM232.9 50.5L180.7 184l-5.6-27.1c-9.7-31.3-40-65.2-73.9-82.2l47.8 171.5h56.4l83.9-195.7h-56.4z" />
                <path d="M131.9 50.5H45.8l-.7 4.1c66.9 16.2 111.2 55.3 129.6 102.3l-18.7-90c-3.2-12.3-12.5-16-24.1-16.4z" />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* Mastercard (Official Overlapping Circles Monochrome) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, scale: 1.06 }}
              transition={SPRING_ELASTIC}
              className="cursor-default"
            >
              <svg
                viewBox="0 0 132 42"
                className="h-7 w-auto opacity-85 hover:opacity-100 transition-opacity"
                fill="currentColor"
                aria-label="Mastercard"
              >
                <circle
                  cx="51"
                  cy="14"
                  r="12"
                  fill="currentColor"
                  fillOpacity="0.9"
                />
                <circle
                  cx="71"
                  cy="14"
                  r="12"
                  fill="currentColor"
                  fillOpacity="0.55"
                />
                <text
                  x="61"
                  y="38"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="0.4"
                >
                  mastercard
                </text>
              </svg>
            </motion.div>
          </StaggerItem>

          {/* American Express (Logo Original SVG 1 Cor) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, scale: 1.06 }}
              transition={SPRING_ELASTIC}
              className="cursor-default"
            >
              <img
                src="/brand/amex.svg"
                alt="American Express"
                className="h-7 w-auto object-contain brightness-0 invert opacity-85 hover:opacity-100 transition-opacity"
              />
            </motion.div>
          </StaggerItem>

          {/* Elo (Official Monochrome Mark) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, scale: 1.06 }}
              transition={SPRING_ELASTIC}
              className="cursor-default"
            >
              <svg
                viewBox="0 0 100 38"
                className="h-6 w-auto opacity-85 hover:opacity-100 transition-opacity"
                fill="currentColor"
                aria-label="Elo"
              >
                <path d="M21.8 11.2c-6.4 0-11.3 4.8-11.3 11.1 0 6.5 4.9 11.2 11.6 11.2 4.6 0 8.2-2.1 10-5.4l-4.5-2.6c-1 1.7-2.9 2.9-5.4 2.9-3.2 0-5.7-1.9-6.2-4.8h16.6c.2-.9.3-1.8.3-2.6 0-5.7-4.5-9.8-11.1-9.8zm-5.7 8.4c.6-2.5 2.7-4 5.5-4 2.9 0 5 1.5 5.4 4H16.1zm24.4 13.4V5h5.8v28h-5.8zm23.7-21.8c-6.7 0-11.8 4.8-11.8 11.2s5.1 11.2 11.8 11.2 11.8-4.8 11.8-11.2-5.1-11.2-11.8-11.2zm0 17.2c-3.4 0-6-2.5-6-6s2.6-6 6-6 6 2.5 6 6-2.6 6-6 6z" />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* Hipercard (Official Italic Emblem Monochrome) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, scale: 1.06 }}
              transition={SPRING_ELASTIC}
              className="cursor-default"
            >
              <svg
                viewBox="0 0 112 32"
                className="h-6 w-auto opacity-85 hover:opacity-100 transition-opacity"
                fill="currentColor"
                aria-label="Hipercard"
              >
                <path
                  d="M6 2h100c2.2 0 4 1.8 4 4v20c0 2.2-1.8 4-4 4H6c-2.2 0-4-1.8-4-4V6c0-2.2 1.8-4 4-4z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <text
                  x="56"
                  y="21"
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fontStyle="italic"
                  letterSpacing="-0.3"
                >
                  Hipercard
                </text>
              </svg>
            </motion.div>
          </StaggerItem>

          {/* PIX (Logo Oficial Transparente 1 Cor) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -3, scale: 1.06 }}
              transition={SPRING_ELASTIC}
              className="cursor-default"
            >
              <img
                src="/brand/pix.png"
                alt="Pix powered by Banco Central"
                className="h-6 w-auto object-contain brightness-0 invert opacity-85 hover:opacity-100 transition-opacity"
              />
            </motion.div>
          </StaggerItem>
        </StaggerContainer>

        {/* 5. BARRA LEGAL INFERIOR */}
        <RevealSection
          className="pt-4 border-t border-white/10 space-y-4"
          y={14}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] uppercase tracking-wider text-zinc-400">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                href="/legal/termos"
                className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
              >
                {t.terms}
              </Link>
              <Link
                href="/legal/privacidade"
                className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
              >
                {t.privacy}
              </Link>
              <Link
                href="/legal/consumidor"
                className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
              >
                {t.consumer}
              </Link>
              <Link
                href="/legal/cookies"
                className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
              >
                {t.cookies}
              </Link>
              <Link
                href="/para-produtores"
                className="inline-block hover:text-white hover:translate-x-1 transition-all duration-200"
              >
                {t.partners}
              </Link>
            </div>

            <div
              className="inline-flex items-center gap-5 text-[12px] normal-case tracking-normal"
              role="group"
              aria-label="Selecionar idioma"
            >
              <Globe className="w-4 h-4 text-white shrink-0" />
              {LANG_OPTIONS.map((lang) => {
                const isActive = activeLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelectLang(lang.code)}
                    className={`cursor-pointer focus:outline-none focus-visible:ring-0 transition-colors ${
                      isActive
                        ? "text-white font-semibold underline underline-offset-4 decoration-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="text-[11px] text-zinc-500 space-y-1">
              <p>{t.rights}</p>
              <p className="text-[10px]">{t.tagline}</p>
            </div>

            <motion.button
              type="button"
              onClick={handleScrollToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_ELASTIC}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-[11px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
              aria-label={t.backToTop}
            >
              <span>{t.backToTop}</span>
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-1 group-hover:animate-bounce" />
            </motion.button>
          </div>
        </RevealSection>
      </div>
    </footer>
  );
}
