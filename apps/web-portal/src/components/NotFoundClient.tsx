"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Compass,
  MapPin,
  Sparkles,
  Ticket,
} from "lucide-react";
import { GENRE_CATEGORIES } from "@/lib/genres-data";

export function NotFoundClient() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      setIsDark(saved !== "light");
    } catch {
      setIsDark(true);
    }
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<"light" | "dark">).detail;
      setIsDark(detail === "dark");
    };
    window.addEventListener("moova-theme-change", onTheme);
    return () => window.removeEventListener("moova-theme-change", onTheme);
  }, []);

  return (
    <div
      className={`relative min-h-[82vh] overflow-hidden flex items-center justify-center px-4 py-20 transition-colors duration-300 ${
        isDark
          ? "bg-[#09090C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* Aurora ambiente animada */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[300px] rounded-full bg-gradient-to-r from-violet-600/25 via-fuchsia-500/20 to-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-[380px] h-[240px] rounded-full bg-violet-700/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-2xl w-full text-center space-y-6"
      >
        <div className="flex justify-center">
          <img
            src={isDark ? "/brand/White.svg" : "/brand/Color.svg"}
            alt="MOOVA"
            className="h-9 w-auto"
          />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-400 text-[11px] font-black uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> Erro 404 • Página não encontrada
          </span>

          <h1 className="text-7xl sm:text-9xl font-black tracking-tighter bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 bg-clip-text text-transparent leading-none select-none">
            404
          </h1>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight pt-1">
            Ops! Esse palco ainda não foi montado
          </h2>

          <p
            className={`text-sm sm:text-base max-w-lg mx-auto leading-relaxed ${
              isDark ? "text-zinc-400" : "text-zinc-600"
            }`}
          >
            O link que você tentou acessar não existe, foi movido ou o evento já
            saiu de cartaz. Mas tem muita coisa boa rolando agora na MOOVA.
          </p>
        </div>

        {/* Botões principais */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg shadow-violet-600/25 transition-transform hover:scale-[1.02]"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para a Home
          </Link>

          <Link
            href="/locais"
            className={`px-5 py-3 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
              isDark
                ? "bg-white/5 border-white/15 text-white hover:border-violet-400"
                : "bg-white border-zinc-200 text-zinc-800 hover:border-violet-500"
            }`}
          >
            <Ticket className="w-4 h-4 text-fuchsia-500" />
            Casas &amp; Palcos
          </Link>

          <Link
            href="/cidades/brasilia"
            className={`px-5 py-3 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
              isDark
                ? "bg-white/5 border-white/15 text-white hover:border-violet-400"
                : "bg-white border-zinc-200 text-zinc-800 hover:border-violet-500"
            }`}
          >
            <MapPin className="w-4 h-4 text-amber-400" />
            Guias das Cidades
          </Link>
        </div>

        {/* Atalhos de temas populares */}
        <div
          className={`pt-6 border-t space-y-3 ${
            isDark ? "border-white/10" : "border-zinc-200"
          }`}
        >
          <p
            className={`text-[11px] font-bold uppercase tracking-widest inline-flex items-center gap-1.5 ${
              isDark ? "text-zinc-400" : "text-zinc-500"
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-violet-500" />
            Ou explore por tema
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {GENRE_CATEGORIES.slice(0, 8).map((g) => (
              <Link
                key={g.slug}
                href={`/temas/${g.slug}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all hover:-translate-y-0.5 ${
                  isDark
                    ? "bg-white/5 border-white/10 text-zinc-200 hover:border-violet-400 hover:text-white"
                    : "bg-white border-zinc-200 text-zinc-700 hover:border-violet-500 hover:text-violet-700"
                }`}
              >
                {g.label}
              </Link>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
