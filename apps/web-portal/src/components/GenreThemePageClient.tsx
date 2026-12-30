"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Compass,
  Music,
  Sparkles,
  Ticket,
} from "lucide-react";
import type { HomeEventDTO } from "@/lib/home-data";
import { type GenreCategoryItem } from "@/lib/genres-data";
import {
  ALL_HOME_AND_GENRE_CATEGORIES,
  addThemeAlertSubscriber,
} from "@/lib/theme-alert-store";
import { EventCard } from "@/components/EventCard";
import {
  GENRE_COPY_I18N,
  GENRE_PAGE_I18N,
  THEME_LABELS_I18N,
  useMoovaLang,
} from "@/lib/i18n";

export function GenreThemePageClient({
  genre,
  events,
}: {
  genre: GenreCategoryItem;
  events: HomeEventDTO[];
}) {
  const lang = useMoovaLang();
  const t = GENRE_PAGE_I18N[lang];
  const themeLabels = THEME_LABELS_I18N[lang];
  const localizedLabel = themeLabels[genre.slug] ?? genre.label;
  const localizedCopy =
    lang === "pt-BR" ? undefined : GENRE_COPY_I18N[lang][genre.slug];
  const subtitle = localizedCopy?.subtitle ?? genre.subtitle;
  const emptyHeadline = localizedCopy?.emptyHeadline ?? genre.emptyHeadline;
  const emptySubtitle = localizedCopy?.emptySubtitle ?? genre.emptySubtitle;

  const [isDark, setIsDark] = useState(false);
  const [alertEmail, setAlertEmail] = useState("");
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      setIsDark(
        saved === "dark" ||
          document.documentElement.classList.contains("dark")
      );
    } catch {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<"light" | "dark">).detail;
      setIsDark(detail === "dark");
    };
    window.addEventListener("moova-theme-change", onTheme);
    return () => window.removeEventListener("moova-theme-change", onTheme);
  }, []);

  function handleSubscribeAlert(e: React.FormEvent) {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    const { subscriber, alreadyExists } = addThemeAlertSubscriber(
      alertEmail,
      genre.slug,
      genre.label
    );
    if (alreadyExists) {
      setAlertFeedback(t.alertAlreadyExists(subscriber.email, localizedLabel));
    } else if (subscriber.autoFixed) {
      setAlertFeedback(t.alertAutoFixed(subscriber.email, localizedLabel));
    } else {
      setAlertFeedback(t.alertActivated(subscriber.email, localizedLabel));
    }
    setAlertEmail("");
  }

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${
        isDark
          ? "bg-transparent text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* HERO DO TEMA */}
      <section className="relative h-[240px] sm:h-[300px] flex items-end overflow-hidden bg-zinc-950">
        <motion.img
          initial={{ scale: 1.07, opacity: 0.55 }}
          animate={{ scale: 1, opacity: 0.72 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          src={genre.image}
          alt={localizedLabel}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-7 space-y-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {t.backHome}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md">
              {t.themeBadge} • {localizedLabel}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold">
              {events.length === 0
                ? t.noEvents
                : events.length === 1
                  ? t.oneEvent
                  : t.manyEvents(events.length)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-lg">
            {localizedLabel}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-200 font-medium max-w-xl">
            {subtitle}
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 space-y-10">
        {/* NAVEGAÇÃO RÁPIDA COM TODAS AS CATEGORIAS DA HOME */}
        <div className="flex flex-wrap items-center gap-2">
          {ALL_HOME_AND_GENRE_CATEGORIES.map((item) => {
            const active = item.slug === genre.slug;
            return (
              <Link
                key={item.slug}
                href={`/temas/${item.slug}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all hover:-translate-y-0.5 ${
                  active
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-md"
                    : isDark
                      ? "bg-white/5 text-zinc-200 border-white/10 hover:border-violet-400"
                      : "bg-white text-zinc-700 border-zinc-200 hover:border-violet-500 hover:text-violet-700"
                }`}
              >
                {themeLabels[item.slug] ?? item.label}
              </Link>
            );
          })}
        </div>

        {/* LISTA DE EVENTOS OU TELA VAZIA ESTILIZADA */}
        {events.length > 0 ? (
          <section className="space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-500">
                  {t.officialLineup}
                </p>
                <h2 className="text-2xl font-black tracking-tight mt-0.5">
                  {t.availableEventsTitle(localizedLabel)}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isEditorial={!isDark}
                />
              ))}
            </div>
          </section>
        ) : (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className={`relative overflow-hidden rounded-3xl border p-8 sm:p-12 text-center ${
              isDark
                ? "bg-[#131318] border-white/10"
                : "bg-white border-zinc-200 shadow-sm"
            }`}
          >
            {/* Brilho ambiente decorativo */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[220px] rounded-full bg-gradient-to-r from-violet-600/20 via-fuchsia-500/20 to-amber-400/15 blur-3xl" />

            <div className="relative z-10 max-w-xl mx-auto space-y-5">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-violet-600/25">
                <Music className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 text-violet-500 dark:text-violet-300 text-[11px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> {t.comingSoonBadge}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {emptyHeadline}
                </h2>
                <p
                  className={`text-sm leading-relaxed ${
                    isDark ? "text-zinc-400" : "text-zinc-600"
                  }`}
                >
                  {emptySubtitle}
                </p>
              </div>

              {/* Formulário de Alerta de Pré-venda */}
              {alertFeedback ? (
                <div
                  className={`inline-flex items-center gap-2 px-4 py-3 rounded-2xl border text-xs font-bold ${
                    isDark
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                      : "bg-emerald-50 border-emerald-200 text-emerald-700"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {alertFeedback}
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribeAlert}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 max-w-md mx-auto pt-1"
                >
                  <input
                    type="email"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder={t.emailPlaceholder(localizedLabel)}
                    className={`flex-1 px-4 py-3 rounded-full border text-xs outline-none focus:border-violet-500 ${
                      isDark
                        ? "bg-[#0A0A0C] border-white/15 text-white placeholder:text-zinc-500"
                        : "bg-[#FAF9F6] border-zinc-300 text-zinc-900"
                    }`}
                  />
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shadow-md cursor-pointer shrink-0"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    {t.notifyBtn}
                  </button>
                </form>
              )}

              {/* Ações de retorno e produtor */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <Link
                  href="/"
                  className={`px-5 py-2.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition-colors ${
                    isDark
                      ? "bg-white text-zinc-950 hover:bg-zinc-200"
                      : "bg-zinc-900 text-white hover:bg-zinc-800"
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  {t.exploreAllBtn}
                </Link>
                <Link
                  href="/parceiro"
                  className={`px-5 py-2.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-colors ${
                    isDark
                      ? "border-white/15 text-zinc-200 hover:border-violet-400"
                      : "border-zinc-300 text-zinc-700 hover:border-violet-500 hover:text-violet-700"
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5" />
                  {t.publishEventBtn(localizedLabel)}
                </Link>
              </div>
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
}
