"use client";

import { useEffect, useState, useTransition } from "react";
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
  QrCode,
  CreditCard,
  AlertTriangle,
  FileCode2,
  Upload,
} from "lucide-react";
import type { VenueDetailDTO } from "@/lib/detail-data";
import {
  createReservationAction,
  type CreateReservationResult,
} from "@/app/actions/create-reservation";
import { CompanionWidget } from "./CompanionWidget";
import { LocationMapSection } from "./LocationMapSection";
import {
  PlaceReviewsModal,
  type ModalReviewItem,
} from "@/components/PlaceReviewsModal";
import {
  getRestaurantHtmlMenu,
  saveRestaurantHtmlMenu,
} from "@/lib/restaurant-menu-store";
import {
  EXTERNAL_PROVIDER_META,
  getRestaurantSchedule,
  type RestaurantScheduleConfig,
} from "@/lib/restaurant-schedule-store";

const TIME_SLOTS = ["18:30", "19:30", "20:30", "21:30", "22:00"];
const DEPOSIT_PER_PERSON_CENTS = 2500; // R$ 25,00 por pessoa

function formatCurrencyBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function VenueDetailClient({ venue }: { venue: VenueDetailDTO }) {
  const [partySize, setPartySize] = useState(2);
  const [dateIso, setDateIso] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState("20:30");
  const [depositMethod, setDepositMethod] = useState<"PIX" | "CARD_PREAUTH">(
    "PIX"
  );
  const [reservationResult, setReservationResult] =
    useState<CreateReservationResult | null>(null);
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [htmlMenu, setHtmlMenu] = useState<string>("");
  const [editingHtmlMenu, setEditingHtmlMenu] = useState(false);
  const [menuSavedMsg, setMenuSavedMsg] = useState<string | null>(null);
  const [extraReviews, setExtraReviews] = useState<ModalReviewItem[]>([]);
  const [scheduleConfig, setScheduleConfig] =
    useState<RestaurantScheduleConfig>(() => getRestaurantSchedule(venue.slug));

  const activeTimeSlots =
    scheduleConfig.timeSlots.length > 0 ? scheduleConfig.timeSlots : TIME_SLOTS;
  const activeDepositPerPersonCents =
    scheduleConfig.depositPerPersonCents ?? DEPOSIT_PER_PERSON_CENTS;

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

    const syncSchedule = () => {
      const cfg = getRestaurantSchedule(venue.slug);
      setScheduleConfig(cfg);
      if (cfg.timeSlots.length > 0 && !cfg.timeSlots.includes(timeSlot)) {
        setTimeSlot(cfg.timeSlots[0]);
      }
    };
    syncSchedule();
    window.addEventListener("moova-restaurant-schedule-change", syncSchedule);

    const storedMenu = getRestaurantHtmlMenu(venue.slug);
    setHtmlMenu(
      storedMenu ||
        `<!doctype html><html lang="pt-BR"><body style="font-family:system-ui;padding:24px;color:#18181b;"><h2>${venue.name} — Cardápio Digital</h2><p>Restaurante parceiro pode subir seu arquivo .html ou editar este cardápio.</p></body></html>`
    );

    return () => {
      window.removeEventListener("moova-theme-change", onTheme);
      window.removeEventListener("moova-restaurant-schedule-change", syncSchedule);
    };
  }, [venue.slug, venue.name]);

  function handleHtmlMenuFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setHtmlMenu(reader.result);
        setMenuSavedMsg(`Arquivo "${file.name}" carregado! Clique em Salvar para publicar.`);
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function handleSaveHtmlMenu() {
    saveRestaurantHtmlMenu(venue.slug, htmlMenu);
    setEditingHtmlMenu(false);
    setMenuSavedMsg("Cardápio HTML salvo e publicado!");
    setTimeout(() => setMenuSavedMsg(null), 3000);
  }

  const totalDepositCents = activeDepositPerPersonCents * partySize;
  const totalDepositBRL = formatCurrencyBRL(totalDepositCents);
  const depositPerPersonBRL = formatCurrencyBRL(activeDepositPerPersonCents);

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
    <div
      className={`min-h-screen pb-20 transition-colors duration-300 ${
        isDark
          ? "bg-[#0A0A0C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* Top Bar Editorial */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b ${
          isDark
            ? "bg-[#0A0A0C]/90 border-white/10"
            : "bg-[#FAF9F6]/90 border-[#E7E5E0]"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link
            href="/gastronomia"
            className={`inline-flex items-center gap-2 text-xs font-bold hover:text-violet-500 ${
              isDark ? "text-zinc-300" : "text-zinc-700"
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Guia Gastronômico
          </Link>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
            Modo Editorial • Guia Gastronômico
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
                {venue.benefitTitle && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-black shadow-xs">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Parceiro Cadastrado MOOVA
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setReviewsModalOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black shadow-xs cursor-pointer transition-transform hover:scale-105"
                  title="Abrir avaliações, fotos enviadas e links Google/TripAdvisor"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {venue.avgRating.toFixed(1)} ({venue.verifiedReviewsCount + extraReviews.length})
                </button>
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

            {/* Cardápio Digital Oficial (HTML) */}
            <section
              className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${
                isDark
                  ? "bg-[#141418] border-white/10"
                  : "bg-white border-[#E7E5E0]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-5 h-5 text-violet-500" />
                  <div>
                    <h2 className="text-lg font-black">
                      Cardápio Digital (HTML)
                    </h2>
                    <p className="text-[11px] text-zinc-500">
                      Visualização oficial — o restaurante pode subir seu próprio
                      arquivo .HTML
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingHtmlMenu((e) => !e)}
                  className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {editingHtmlMenu ? "Ver Cardápio" : "Subir Cardápio HTML"}
                </button>
              </div>

              {menuSavedMsg && (
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {menuSavedMsg}
                </p>
              )}

              {editingHtmlMenu ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="px-3.5 py-2 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-600 dark:text-violet-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Escolher arquivo .HTML
                      <input
                        type="file"
                        accept=".html,.htm,text/html"
                        onChange={handleHtmlMenuFile}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleSaveHtmlMenu}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
                    >
                      Salvar &amp; Publicar
                    </button>
                  </div>
                  <textarea
                    rows={10}
                    value={htmlMenu}
                    onChange={(e) => setHtmlMenu(e.target.value)}
                    className={`w-full rounded-2xl border p-3 font-mono text-xs outline-none focus:border-violet-500 ${
                      isDark
                        ? "bg-[#0A0A0C] border-white/15 text-zinc-200"
                        : "bg-zinc-50 border-zinc-300 text-zinc-800"
                    }`}
                  />
                </div>
              ) : (
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/15 bg-white h-[360px]">
                  <iframe
                    title={`Cardápio HTML ${venue.name}`}
                    srcDoc={htmlMenu}
                    sandbox="allow-same-origin"
                    className="w-full h-full border-0"
                  />
                </div>
              )}
            </section>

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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-black">Avaliações Verificadas</h2>
                <button
                  type="button"
                  onClick={() => setReviewsModalOpen(true)}
                  className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  Abrir todas, filtrar por estrelas &amp; Google/TripAdvisor →
                </button>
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
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-4">
                  <div className="text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-black tracking-wider">
                      STATUS: CONFIRMED
                    </div>
                    <h3 className="font-black text-lg text-emerald-950">
                      Mesa Confirmada!
                    </h3>
                  </div>

                  <div className="rounded-xl bg-white border border-emerald-200 p-3.5 text-center space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      Código de Check-in da Mesa
                    </p>
                    <p className="font-mono font-black text-xl tracking-widest text-emerald-900">
                      {reservationResult.confirmationCode}
                    </p>
                    <p className="text-xs text-zinc-600">
                      {partySize} {partySize === 1 ? "pessoa" : "pessoas"} •{" "}
                      {dateIso} às {timeSlot}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/80 border border-emerald-200/80 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-600 font-medium">
                        {depositMethod === "PIX"
                          ? "Sinal pago via Pix Instantâneo"
                          : "Sinal pré-autorizado no Cartão"}
                      </span>
                      <span className="font-black text-emerald-800">
                        {totalDepositBRL}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>Crédito integral na mesa</span>
                      <span className="font-semibold text-emerald-700">
                        100% em consumação
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1">
                      Política Anti No-Show: cancelamento gratuito até 3h antes
                      do horário reservado.
                    </p>
                  </div>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setReservationResult(null)}
                      className="text-xs font-bold text-violet-700 hover:underline cursor-pointer"
                    >
                      Fazer outra reserva
                    </button>
                  </div>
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-zinc-600 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" /> Horário (Turnos)
                        </span>
                        {scheduleConfig.externalProvider !== "NONE" && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black">
                            Sync {EXTERNAL_PROVIDER_META[scheduleConfig.externalProvider].label.split(" ")[0]}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {activeTimeSlots.map((slot) => (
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

                    {/* Cobrança de Sinal Antecipado (100% Consumação) */}
                    <div className="rounded-2xl bg-[#FAF9F6] border border-[#E7E5E0] p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-black text-zinc-900">
                            Sinal Antecipado ({depositPerPersonBRL} por pessoa)
                          </p>
                          <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                            100% convertido em consumação na mesa
                          </p>
                        </div>
                        <span className="text-base font-black text-zinc-900">
                          {totalDepositBRL}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDepositMethod("PIX")}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            depositMethod === "PIX"
                              ? "bg-zinc-900 text-white border-zinc-900"
                              : "bg-white text-zinc-700 border-[#E7E5E0] hover:border-zinc-400"
                          }`}
                        >
                          <QrCode className="w-3.5 h-3.5 shrink-0" />
                          <span>Pix Instantâneo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDepositMethod("CARD_PREAUTH")}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            depositMethod === "CARD_PREAUTH"
                              ? "bg-zinc-900 text-white border-zinc-900"
                              : "bg-white text-zinc-700 border-[#E7E5E0] hover:border-zinc-400"
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5 shrink-0" />
                          <span>Cartão (Pré-aut.)</span>
                        </button>
                      </div>

                      {/* Política Anti No-Show */}
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-black text-amber-900 uppercase tracking-wide">
                            Política Anti No-Show
                          </p>
                          <p className="text-[11px] text-amber-800 leading-relaxed">
                            Cancelamento gratuito até 3h antes; em caso de não
                            comparecimento (No-Show), o sinal é retido pelo
                            estabelecimento.
                          </p>
                        </div>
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
                      ? "Confirmando reserva e sinal..."
                      : depositMethod === "PIX"
                        ? `Confirmar Reserva & Sinal Pix (${totalDepositBRL})`
                        : `Pré-autorizar ${totalDepositBRL} e Confirmar`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <PlaceReviewsModal
        open={reviewsModalOpen}
        onClose={() => setReviewsModalOpen(false)}
        placeName={venue.name}
        cityLabel={venue.address}
        ratingAvg={venue.avgRating}
        ratingCount={venue.verifiedReviewsCount + extraReviews.length}
        isDark={isDark}
        reviews={[
          ...extraReviews,
          ...venue.reviews.map((r, idx) => ({
            id: r.id,
            userName: r.userName,
            rating: Number(
              ((r.ratingFood + r.ratingService + r.ratingVibe) / 3).toFixed(1)
            ),
            comment: r.comment ?? "Excelente experiência gastronômica!",
            createdAt: r.createdAt,
            verified: r.isVerified,
            source: "MOOVA" as const,
            photos: idx === 0 && venue.gallery[0] ? [venue.gallery[0]] : [],
          })),
        ]}
        onAddReview={({ rating, comment, photos }) => {
          setExtraReviews((prev) => [
            {
              id: `vrev-${Date.now()}`,
              userName: "Ana Clara Silva",
              rating,
              comment,
              createdAt: new Date().toISOString().slice(0, 10),
              verified: true,
              source: "MOOVA",
              photos,
            },
            ...prev,
          ]);
        }}
      />
    </div>
  );
}
