"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowUp, Globe } from "lucide-react";
import {
  RevealSection,
  StaggerContainer,
  StaggerItem,
  MagneticWrap,
} from "@/components/MoovaMotionPrimitives";
import {
  FOOTER_I18N,
  LANG_OPTIONS,
  useMoovaLang,
  writeLangCookie,
  type LangCode,
} from "@/lib/i18n";

const SPRING_ELASTIC = { type: "spring" as const, stiffness: 420, damping: 20 };

export function Footer() {
  const activeLang = useMoovaLang();

  const handleSelectLang = (code: LangCode) => {
    writeLangCookie(code, true);
  };

  const t = FOOTER_I18N[activeLang];
  function handleScrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="relative bg-[#07070A] text-[#FAFAFC] mt-auto overflow-hidden">
      <style>{`
        @keyframes moova-footer-mesh {
          0% { background-position: 0% 40%; }
          50% { background-position: 100% 60%; }
          100% { background-position: 0% 40%; }
        }
        @keyframes moova-footer-glow {
          0%, 100% { transform: translate3d(-6%, 0, 0) scale(1); opacity: 0.55; }
          50% { transform: translate3d(8%, -6%, 0) scale(1.12); opacity: 0.85; }
        }
        .moova-footer-aurora {
          background: linear-gradient(125deg, #07070A 0%, #1B0933 28%, #09080E 52%, #290E4C 78%, #07070A 100%);
          background-size: 260% 260%;
          animation: moova-footer-mesh 16s ease-in-out infinite;
        }
        .moova-footer-orb {
          animation: moova-footer-glow 12s ease-in-out infinite;
        }
      `}</style>

      {/* Fundo animado em Roxo Escuro + Quase Preto */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 moova-footer-aurora"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[460px] h-[260px] rounded-full bg-purple-900/30 blur-[110px] moova-footer-orb"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/5 w-[420px] h-[240px] rounded-full bg-violet-950/45 blur-[100px] moova-footer-orb"
      />

      {/* Linha superior com gradiente animado sutil */}
      <div
        aria-hidden="true"
        className="relative z-10 h-[2px] w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 moova-border-beam opacity-85"
      />

      <div className="relative z-10 w-full lg:w-[75%] mx-auto px-4 sm:px-6 lg:px-6 pt-14 pb-10 space-y-12">
        {/* BRAND + CTA PROMOVA SEU EVENTO */}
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
                <span>{t.promoteCta}</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </StaggerItem>
        </StaggerContainer>

        {/* GRID 5 COLUNAS TRADUZIDAS */}
        <StaggerContainer
          staggerDelay={0.06}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8"
        >
          {t.columns.map((col) => (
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

        {/* LOJAS DE APPS (APPLE / GOOGLE PLAY) & REDES SOCIAIS COM LOGOS SVG VETORIAIS */}
        <StaggerContainer
          staggerDelay={0.08}
          className="flex flex-wrap items-center justify-between gap-6 pt-4"
        >
          <StaggerItem className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-white">
              {t.communityTitle}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {/* Apple App Store Badge */}
              <motion.a
                href="#app-moova"
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 fill-current shrink-0"
                  aria-hidden="true"
                >
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <div className="text-left leading-tight">
                  <p className="text-[9px] text-zinc-400 font-medium">
                    {t.appStoreSub}
                  </p>
                  <p className="text-xs font-extrabold tracking-tight">
                    App Store
                  </p>
                </div>
              </motion.a>

              {/* Google Play Badge */}
              <motion.a
                href="#app-moova"
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#34A853"
                    d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.335V3.149c0-.517.224-.998.609-1.335z"
                  />
                  <path
                    fill="#4285F4"
                    d="M17.235 8.557L13.792 12l3.443 3.443 3.888-2.222c.775-.443.775-1.999 0-2.442l-3.888-2.222z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M3.609 22.186L13.792 12l3.443 3.443-12.111 6.922c-.575.329-1.151.179-1.515-.179z"
                  />
                  <path
                    fill="#EA4335"
                    d="M17.235 8.557L5.124 1.635c-.364-.358-.94-.508-1.515-.179L13.792 12l3.443-3.443z"
                  />
                </svg>
                <div className="text-left leading-tight">
                  <p className="text-[9px] text-zinc-400 font-medium">
                    {t.playStoreSub}
                  </p>
                  <p className="text-xs font-extrabold tracking-tight">
                    Google Play
                  </p>
                </div>
              </motion.a>
            </div>
          </StaggerItem>

          <StaggerItem className="space-y-3 sm:text-right">
            <p className="text-[11px] font-black uppercase tracking-wider text-white">
              {t.socialTitle}
            </p>
            <div className="flex flex-wrap items-center sm:justify-end gap-2.5 text-xs font-bold text-zinc-200">
              {/* Instagram */}
              <motion.a
                href="https://instagram.com/moovatickets"
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -3, scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-gradient-to-r hover:from-fuchsia-600/30 hover:to-amber-500/30 border border-white/10 hover:border-fuchsia-400/40 text-white transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                  <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5zm9.65 1.4a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z" />
                </svg>
                <span>Instagram</span>
              </motion.a>

              {/* Spotify */}
              <motion.a
                href="https://open.spotify.com"
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -3, scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-white transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#1DB954] shrink-0" aria-hidden="true">
                  <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.586 14.424a.624.624 0 0 1-.857.207c-2.348-1.435-5.304-1.76-8.785-.964a.624.624 0 1 1-.278-1.217c3.809-.87 7.077-.496 9.713 1.117.294.18.387.563.207.857zm1.223-2.723a.78.78 0 0 1-1.072.257c-2.687-1.652-6.785-2.131-9.965-1.166a.78.78 0 0 1-.452-1.493c3.632-1.102 8.147-.568 11.234 1.329a.78.78 0 0 1 .255 1.073zm.105-2.835c-3.223-1.914-8.54-2.09-11.618-1.156a.936.936 0 1 1-.543-1.791c3.533-1.072 9.404-.865 13.115 1.338a.936.936 0 0 1-.954 1.609z" />
                </svg>
                <span>Spotify</span>
              </motion.a>

              {/* LinkedIn */}
              <motion.a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -3, scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_ELASTIC}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-sky-500/20 border border-white/10 hover:border-sky-400/40 text-white transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>LinkedIn</span>
              </motion.a>
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* BANDEIRAS DE PAGAMENTO 100% VETOR SVG EM ALTA DEFINIÇÃO */}
        <StaggerContainer
          staggerDelay={0.05}
          className="py-4 border-t border-white/10 flex flex-wrap items-center justify-center gap-4 sm:gap-6"
        >
          {/* VISA (Vetor puro) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.05 }}
              transition={SPRING_ELASTIC}
              className="h-9 px-3.5 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-white opacity-90 hover:opacity-100"
              title="Visa"
            >
              <svg viewBox="0 0 780 250" className="h-4 w-auto fill-current" aria-label="Visa">
                <path d="M293.2 246.3l33.4-195.8h53.3l-33.4 195.8h-53.3zm246.1-191.2c-10.6-4-27.2-8.2-47.9-8.2-52.8 0-90 26.6-90.2 64.7-.3 28.2 26.6 43.9 46.9 53.3 20.8 9.6 27.8 15.8 27.7 24.4-.1 13.2-16.6 19.2-32 19.2-21.4 0-32.8-3-50.3-10.2l-6.9-3.1-7.5 43.8c12.5 5.5 35.6 10.2 59.6 10.5 56.2 0 92.6-26.3 93-67 .2-22.3-14.1-39.3-45-53.3-18.8-9.1-30.3-15.2-30.2-24.4 0-8.2 9.8-16.9 30.9-16.9 17.6-.3 30.4 3.5 40.4 7.5l4.8 2.3 7.7-42.6zm137.4-4.6h-41.2c-12.8 0-22.3 3.5-27.9 16.3l-79.2 179.5h56l11.2-29.3h68.4c1.6 6.8 6.5 29.3 6.5 29.3h49.5l-43.3-195.8zm-65.8 126.4c4.4-11.2 21.3-54.8 21.3-54.8-.3.5 4.4-11.3 7.1-18.7l3.6 16.9s10.2 46.8 12.4 56.6h-44.4zM232.9 50.5L180.7 184l-5.6-27.1c-9.7-31.3-40-65.2-73.9-82.2l47.8 171.5h56.4l83.9-195.7h-56.4z" />
                <path d="M131.9 50.5H45.8l-.7 4.1c66.9 16.2 111.2 55.3 129.6 102.3l-18.7-90c-3.2-12.3-12.5-16-24.1-16.4z" />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* Mastercard (Vetor puro 2 círculos oficiais) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.05 }}
              transition={SPRING_ELASTIC}
              className="h-9 px-3.5 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center opacity-90 hover:opacity-100"
              title="Mastercard"
            >
              <svg viewBox="0 0 48 30" className="h-5 w-auto" aria-label="Mastercard">
                <circle cx="17.5" cy="15" r="11.5" fill="#EB001B" />
                <circle cx="30.5" cy="15" r="11.5" fill="#F79E1B" />
                <path
                  d="M24 6.13a11.47 11.47 0 0 0-4.27 8.87A11.47 11.47 0 0 0 24 23.87a11.47 11.47 0 0 0 4.27-8.87A11.47 11.47 0 0 0 24 6.13z"
                  fill="#FF5F00"
                />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* American Express (Vetor puro) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.05 }}
              transition={SPRING_ELASTIC}
              className="h-9 px-3 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center opacity-90 hover:opacity-100"
              title="American Express"
            >
              <svg viewBox="0 0 64 26" className="h-5 w-auto" aria-label="American Express">
                <rect width="64" height="26" rx="4" fill="#006FCF" />
                <path
                  fill="#FFFFFF"
                  d="M11.6 18.8l3.9-11.6h3.2l3.9 11.6h-2.9l-.7-2.2h-3.8l-.7 2.2h-2.9zm4.3-4.3h2.4l-1.2-3.9-1.2 3.9zm7.8 4.3V7.2h3.9l2.4 7.3 2.4-7.3h3.9v11.6h-2.6v-7.9l-2.6 7.9h-2.2l-2.6-7.9v7.9h-2.6zm14.6 0V7.2h8.2v2.3h-5.5v2.3h5.2v2.2h-5.2v2.5h5.5v2.3h-8.2zm9.4 0l3.7-5.9-3.5-5.7h3.2l2 3.5 2-3.5h3.1l-3.5 5.7 3.7 5.9h-3.2l-2.1-3.7-2.2 3.7h-3.2z"
                />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* Elo (Vetor puro) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.05 }}
              transition={SPRING_ELASTIC}
              className="h-9 px-3.5 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-white opacity-90 hover:opacity-100"
              title="Elo"
            >
              <svg viewBox="0 0 100 38" className="h-5 w-auto fill-current" aria-label="Elo">
                <path d="M21.8 11.2c-6.4 0-11.3 4.8-11.3 11.1 0 6.5 4.9 11.2 11.6 11.2 4.6 0 8.2-2.1 10-5.4l-4.5-2.6c-1 1.7-2.9 2.9-5.4 2.9-3.2 0-5.7-1.9-6.2-4.8h16.6c.2-.9.3-1.8.3-2.6 0-5.7-4.5-9.8-11.1-9.8zm-5.7 8.4c.6-2.5 2.7-4 5.5-4 2.9 0 5 1.5 5.4 4H16.1zm24.4 13.4V5h5.8v28h-5.8zm23.7-21.8c-6.7 0-11.8 4.8-11.8 11.2s5.1 11.2 11.8 11.2 11.8-4.8 11.8-11.2-5.1-11.2-11.8-11.2zm0 17.2c-3.4 0-6-2.5-6-6s2.6-6 6-6 6 2.5 6 6-2.6 6-6 6z" />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* Hipercard (Vetor puro sem fonte de sistema) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.05 }}
              transition={SPRING_ELASTIC}
              className="h-9 px-3 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center opacity-90 hover:opacity-100"
              title="Hipercard"
            >
              <svg viewBox="0 0 112 34" className="h-5 w-auto" aria-label="Hipercard">
                <rect width="112" height="34" rx="6" fill="#B3131B" />
                <path
                  fill="#FFFFFF"
                  d="M12 24l3.2-14h3.1l-1.3 5.5h5l1.3-5.5h3.1l-3.2 14h-3.1l1.4-5.9h-5l-1.4 5.9H12zm15.2 0l2.3-10h2.9l-2.3 10h-2.9zm3-11.5l.5-2.5h2.9l-.5 2.5h-2.9zm4.2 15.1l3.1-13.6h2.8l-.2 1.2c.9-.9 2-1.4 3.2-1.4 2.4 0 3.9 1.8 3.5 4.8-.5 3.4-2.8 5.6-5.6 5.6-1.2 0-2.1-.4-2.7-1.2l-.9 4.6h-3.2zm5.6-11.6c-1.3 0-2.4 1.2-2.7 3-.3 1.7.4 2.8 1.7 2.8 1.3 0 2.4-1.1 2.7-2.9.3-1.8-.4-2.9-1.7-2.9zm13.4 8.2c-2.9 0-4.6-2-4.1-5.1.5-3.1 2.9-5.3 5.8-5.3 2.7 0 4.3 1.8 3.8 4.9l-.2 1.1h-6.6c0 1.4.8 2.2 2.1 2.2.9 0 1.7-.4 2.4-1l1.3 1.8c-1.1.9-2.7 1.4-4.5 1.4zm-.3-6.4h3.8c.1-1.1-.6-1.9-1.6-1.9-1.1 0-1.9.8-2.2 1.9zm7.1 6.2l2.3-10h2.8l-.3 1.5c.8-1.1 1.8-1.7 3-1.7.5 0 .9.1 1.2.2l-.8 2.7c-.4-.1-.8-.2-1.2-.2-1.2 0-2.2.8-2.5 2.4l-1.2 5.1h-3.3zm12.8.2c-2.8 0-4.4-2-3.9-5.1.5-3.1 2.8-5.3 5.7-5.3 1.6 0 2.9.7 3.6 1.8l-2 1.6c-.4-.6-1-1-1.8-1-1.3 0-2.3 1.1-2.6 2.9-.3 1.7.4 2.8 1.7 2.8.9 0 1.6-.4 2.2-1.1l1.6 1.7c-1 1-2.5 1.6-4.5 1.6zm10-10.4c1.3 0 2.2.5 2.8 1.4l.3-1.2h2.8l-2.3 10h-2.8l.2-1.2c-.9.9-2 1.4-3.3 1.4-2.3 0-3.8-1.9-3.3-5 .5-3.3 2.7-5.4 5.4-5.4zm.1 2.4c-1.3 0-2.3 1.1-2.6 2.9-.3 1.7.4 2.8 1.7 2.8 1.3 0 2.3-1.1 2.6-2.9.3-1.7-.4-2.8-1.7-2.8zm7.2 7.8l2.3-10h2.8l-.3 1.5c.8-1.1 1.8-1.7 3-1.7.5 0 .9.1 1.2.2l-.8 2.7c-.4-.1-.8-.2-1.2-.2-1.2 0-2.2.8-2.5 2.4l-1.2 5.1h-3.3zm11.9.2c-2.4 0-3.9-1.9-3.4-5 .5-3.3 2.7-5.4 5.4-5.4 1.3 0 2.2.5 2.8 1.3l.9-4.3h2.9l-3.1 13.4h-2.8l.2-1.2c-.9.8-1.8 1.2-2.9 1.2zm.7-2.4c1.3 0 2.3-1.1 2.6-2.9.3-1.7-.4-2.8-1.7-2.8-1.3 0-2.3 1.1-2.6 2.9-.3 1.7.4 2.8 1.7 2.8z"
                />
              </svg>
            </motion.div>
          </StaggerItem>

          {/* PIX (Vetor puro Oficial) */}
          <StaggerItem>
            <motion.div
              whileHover={{ y: -2, scale: 1.05 }}
              transition={SPRING_ELASTIC}
              className="h-9 px-3.5 rounded-lg bg-white/[0.05] border border-white/10 flex items-center gap-2 opacity-90 hover:opacity-100"
              title="Pix"
            >
              <svg viewBox="0 0 32 32" className="h-5 w-5 shrink-0" aria-label="Pix">
                <path
                  fill="#32BCAD"
                  d="M23.6 18.6l-4.2-4.2a1.75 1.75 0 0 0-2.47 0l-4.22 4.22a2.7 2.7 0 0 1-1.91.79H9.32l5.3 5.3a3.7 3.7 0 0 0 5.23 0l5.32-5.32h-.66c-.72 0-1.41-.29-1.91-.79zm-12.8-5.2c.72 0 1.41.29 1.91.79l4.22 4.22c.68.68 1.79.68 2.47 0l4.2-4.2c.5-.5 1.19-.79 1.91-.79h.66L20.85 8.1a3.7 3.7 0 0 0-5.23 0l-5.3 5.3h.48z"
                />
                <path
                  fill="#32BCAD"
                  d="M27.3 13.4l-1.98-1.98h-1.45c-.4 0-.78.16-1.06.44l-4.2 4.2c-.43.43-1.01.66-1.61.66s-1.18-.23-1.61-.66l-4.22-4.22a1.5 1.5 0 0 0-1.06-.44H8.56L6.7 13.26a3.7 3.7 0 0 0 0 5.23l1.86 1.86h1.55c.4 0 .78-.16 1.06-.44l4.22-4.22c.86-.86 2.36-.86 3.22 0l4.2 4.2c.28.28.66.44 1.06.44h1.45l1.98-1.98a3.7 3.7 0 0 0 0-5.23z"
                />
              </svg>
              <span className="text-xs font-extrabold tracking-tight text-white">
                pix
              </span>
            </motion.div>
          </StaggerItem>
        </StaggerContainer>

        {/* BARRA LEGAL INFERIOR + SELETOR DE IDIOMA (/pt, /us, /es) */}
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
