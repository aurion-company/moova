"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Coins,
  Music,
  Plus,
  Minus,
  Ticket,
  ExternalLink,
  Tag,
  ShieldCheck,
  ArrowLeftRight,
  MessageCircle,
  ChevronRight,
  Eye,
  Beer,
  Car,
} from "lucide-react";
import type { EventDetailDTO } from "@/lib/detail-data";
import { getEventExperienceData } from "@/lib/event-merch-data";
import type { BarPresaleCartItem } from "@/lib/bar-digital-data";
import type { SelectedParkingItem } from "@/lib/parking-data";
import {
  EventMetaStrip,
  EventPastGalleryAndReviews,
  EventMerchStoreSection,
} from "./EventMerchAndGallery";
import { SeatMapSvg } from "./SeatMapSvg";
import { CheckoutDrawer } from "./CheckoutDrawer";
import { CompanionWidget } from "./CompanionWidget";
import { LocationMapSection } from "./LocationMapSection";
import { EventBarPresaleSection } from "./EventBarPresaleSection";
import { EventParkingSelector } from "./EventParkingSelector";
import {
  Sector360Viewer,
  type Sector360Item,
} from "@/components/Sector360Viewer";
import { EventPhotosGallerySection } from "@/components/EventPhotosGallerySection";
import {
  EVENT_DETAIL_I18N,
  resolveEntityTranslation,
  toIntlLocale,
  translateDynamicText,
  useMoovaLang,
} from "@/lib/i18n";

export function EventDetailClient({ event: rawEvent }: { event: EventDetailDTO }) {
  const lang = useMoovaLang();
  const et = EVENT_DETAIL_I18N[lang];
  const intlLocale = toIntlLocale(lang);

  const event = useMemo(() => {
    const base = resolveEntityTranslation(rawEvent, lang);
    const tierTranslations = rawEvent.translationsJson?.[lang === "pt-BR" ? "en" : lang]?.tiers;
    return {
      ...base,
      lineup: rawEvent.lineup.map((item) => ({
        ...item,
        stage: translateDynamicText(item.stage, lang),
      })),
      tiers: rawEvent.tiers.map((tier) => ({
        ...tier,
        name:
          (lang !== "pt-BR" && tierTranslations?.[tier.id]) ||
          translateDynamicText(tier.name, lang),
      })),
    };
  }, [rawEvent, lang]);

  const [quantities, setQuantities] = useState<Record<string, number>>(() => ({
    [rawEvent.tiers[0]?.id ?? ""]: 1,
  }));
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [selectedBarItems, setSelectedBarItems] = useState<BarPresaleCartItem[]>([]);
  const [selectedParking, setSelectedParking] = useState<SelectedParkingItem | null>(
    null
  );
  const [gpsFeeExempt, setGpsFeeExempt] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState("Sessão Principal");
  const [merchSummary, setMerchSummary] = useState<{
    totalCents: number;
    itemCount: number;
  }>({ totalCents: 0, itemCount: 0 });
  const [viewer360SectorId, setViewer360SectorId] = useState<string | null>(
    null
  );
  const [isDark, setIsDark] = useState(true);
  const [waitlistTier, setWaitlistTier] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [wlName, setWlName] = useState("");
  const [wlEmail, setWlEmail] = useState("");
  const [wlPhone, setWlPhone] = useState("");
  const [wlQty, setWlQty] = useState(1);
  const [wlSubmitting, setWlSubmitting] = useState(false);
  const [wlSuccess, setWlSuccess] = useState<string | null>(null);

  async function handleSubmitWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!waitlistTier || !wlName.trim() || !wlEmail.trim()) return;
    setWlSubmitting(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          tierId: waitlistTier.id,
          name: wlName.trim(),
          email: wlEmail.trim(),
          phone: wlPhone.trim() || undefined,
          quantity: wlQty,
        }),
      });
      if (res.ok) {
        setWlSuccess(
          et.waitlistSuccessMsg(wlName.trim().split(" ")[0], waitlistTier.name)
        );
        setWlName("");
        setWlEmail("");
        setWlPhone("");
        setWlQty(1);
      }
    } finally {
      setWlSubmitting(false);
    }
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "light") setIsDark(false);
    } catch {
      // mantém dark padrão de eventos
    }
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<"light" | "dark">).detail;
      setIsDark(detail === "dark");
    };
    window.addEventListener("moova-theme-change", onTheme);
    return () => window.removeEventListener("moova-theme-change", onTheme);
  }, []);

  const sector360Items: Sector360Item[] = useMemo(() => {
    const panoramas = [
      {
        url: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=2000&auto=format&fit=crop&q=85",
        caption: "Visão frontal direta para o palco principal — sem obstrução",
        color: "#7C3AED",
      },
      {
        url: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=2000&auto=format&fit=crop&q=85",
        caption: "Visão panorâmica central com ótima acústica e telões",
        color: "#EC4899",
      },
      {
        url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=2000&auto=format&fit=crop&q=85",
        caption: "Visão elevada VIP com bar exclusivo e acesso facilitado",
        color: "#FBBF24",
      },
    ];

    const fromTiers: Sector360Item[] = event.tiers.map((tier, idx) => {
      const p = panoramas[idx % panoramas.length];
      return {
        id: tier.id,
        tierId: tier.id,
        name: tier.name,
        color: p.color,
        batchLabel:
          tier.remaining > 0
            ? `Disponível (${tier.remaining} restantes)`
            : "Lote esgotado",
        priceLabel: (tier.priceCents / 100).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        }),
        preview360Url: p.url,
        previewCaption: p.caption,
      };
    });

    if (event.hasSeatedMap) {
      const defaultTierId = event.tiers[0]?.id;
      const seatedExtras: Sector360Item[] = [
        {
          id: "plateia-a",
          tierId: event.tiers[0]?.id ?? defaultTierId,
          name: "Plateia A (Frente ao Palco)",
          color: "#7C3AED",
          batchLabel: "Assentos marcados • Fileiras A e B",
          priceLabel: ((event.tiers[0]?.priceCents ?? 9000) / 100).toLocaleString(
            "pt-BR",
            { style: "currency", currency: "BRL" }
          ),
          preview360Url: panoramas[0].url,
          previewCaption:
            "Visão frontal privilegiada da Plateia A (~10m do palco) — sem obstrução",
        },
        {
          id: "plateia-b",
          tierId: event.tiers[1]?.id ?? defaultTierId,
          name: "Plateia B (Central)",
          color: "#EC4899",
          batchLabel: "Assentos marcados • Fileiras C e D",
          priceLabel: (
            (event.tiers[1]?.priceCents ?? event.tiers[0]?.priceCents ?? 7000) /
            100
          ).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
          preview360Url: panoramas[1].url,
          previewCaption:
            "Visão central equilibrada da Plateia B — excelente conforto acústico",
        },
        {
          id: "camarote-vip",
          tierId: event.tiers[event.tiers.length - 1]?.id ?? defaultTierId,
          name: "Camarotes VIP",
          color: "#FBBF24",
          batchLabel: "Camarotes numerados • CAM-1 a CAM-4",
          priceLabel: (
            (event.tiers[event.tiers.length - 1]?.priceCents ?? 18000) / 100
          ).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
          preview360Url: panoramas[2].url,
          previewCaption:
            "Visão panorâmica elevada dos Camarotes VIP com serviço exclusivo",
        },
      ];
      return seatedExtras;
    }

    return fromTiers;
  }, [event.tiers, event.hasSeatedMap]);

  function handleSelectSectorFrom360(sector: Sector360Item) {
    const targetTierId = sector.tierId || event.tiers[0]?.id;
    if (!targetTierId) return;
    const tier = event.tiers.find((t) => t.id === targetTierId);
    if (!tier || tier.remaining <= 0) return;
    setQuantities((prev) => ({
      ...prev,
      [targetTierId]: Math.max(1, prev[targetTierId] ?? 0),
    }));
    const checkoutBox = document.getElementById("moova-tiers-checkout");
    checkoutBox?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const experienceData = useMemo(
    () => getEventExperienceData(event.slug, event.category, event.title),
    [event.slug, event.category, event.title]
  );

  const handleMerchTotalChange = useCallback(
    (summary: { totalCents: number; itemCount: number }) => {
      setMerchSummary(summary);
    },
    []
  );

  const handleBarCartChange = useCallback((items: BarPresaleCartItem[]) => {
    setSelectedBarItems(items);
  }, []);

  const barSummary = useMemo(() => {
    const count = selectedBarItems.reduce((a, b) => a + b.qty, 0);
    const totalCents = selectedBarItems.reduce(
      (a, b) => a + b.presalePriceCents * b.qty,
      0
    );
    const savingsCents = selectedBarItems.reduce(
      (a, b) => a + Math.max(0, b.onSitePriceCents - b.presalePriceCents) * b.qty,
      0
    );
    return { count, totalCents, savingsCents };
  }, [selectedBarItems]);

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const selectedItems = useMemo(() => {
    const list: { tierId: string; tierName: string; unitPriceCents: number }[] =
      [];
    for (const tier of event.tiers) {
      const qty = quantities[tier.id] ?? 0;
      for (let i = 0; i < qty; i++) {
        list.push({
          tierId: tier.id,
          tierName: tier.name,
          unitPriceCents: tier.priceCents,
        });
      }
    }
    return list;
  }, [event.tiers, quantities]);

  const subtotalCents = selectedItems.reduce(
    (acc, item) => acc + item.unitPriceCents,
    0
  );

  const formatBRL = (cents: number) =>
    (cents / 100).toLocaleString(intlLocale, {
      style: "currency",
      currency: "BRL",
    });

  const startDate = new Date(event.startAt).toLocaleDateString(intlLocale, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  function handleCheckGpsBoxOffice() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus(et.gpsUnavailable);
      return;
    }
    setGpsStatus(et.gpsChecking);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const R = 6371000;
        const venueLat = -15.8152;
        const venueLng = -47.8529;
        const dLat = ((venueLat - pos.coords.latitude) * Math.PI) / 180;
        const dLon = ((venueLng - pos.coords.longitude) * Math.PI) / 180;
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos((pos.coords.latitude * Math.PI) / 180) *
            Math.cos((venueLat * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const distMeters = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
        if (distMeters <= 300) {
          setGpsFeeExempt(true);
          setGpsStatus(et.gpsZeroActive(distMeters));
        } else {
          setGpsFeeExempt(false);
          setGpsStatus(et.gpsDistanceInfo((distMeters / 1000).toFixed(1)));
        }
      },
      () => {
        setGpsStatus(et.gpsDenied);
      },
      { timeout: 6000 }
    );
  }

  function updateQty(tierId: string, delta: number, maxRemaining: number) {
    setQuantities((prev) => {
      const current = prev[tierId] ?? 0;
      const next = Math.max(0, Math.min(Math.min(6, maxRemaining), current + delta));
      return { ...prev, [tierId]: next };
    });
  }

  function toggleSeat(seatId: string) {
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-[#FAFAFC] pb-28">
      {/* Header Imersivo Fullscreen */}
      <section className="relative h-[420px] sm:h-[480px] flex items-end overflow-hidden">
        <img
          src={event.coverImageUrl}
          alt={event.title}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/65 to-black/30" />

        <div className="absolute top-6 left-4 sm:left-8 z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-bold hover:bg-black/80"
          >
            <ArrowLeft className="w-4 h-4" /> {et.backHome}
          </Link>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 pb-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white">
              {event.category}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-400 text-zinc-950">
              <Coins className="w-3.5 h-3.5" />
              {et.cashbackBadge(event.cashbackPercent)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight max-w-3xl">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-200">
            <span className="inline-flex items-center gap-2 capitalize">
              <Calendar className="w-4 h-4 text-violet-400" />
              {startDate}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-fuchsia-400" />
              {event.address}
            </span>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(event.address)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-violet-300 hover:underline"
            >
              {et.viewOnMap} <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>

      {/* Faixa de Metadados estilo Fever + Links Oficiais */}
      <EventMetaStrip
        meta={experienceData.meta}
        links={experienceData.links}
        onScrollToGallery={() => scrollToSection("galeria-edicoes")}
        onScrollToReviews={() => scrollToSection("avaliacoes-visitantes")}
      />

      {/* Quick-Jump Pills (Acesso 1 toque para Ingressos, Bar com Desconto e Estacionamento) */}
      <div className="sticky top-14 sm:top-16 z-30 bg-[#0A0A0C]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => scrollToSection("moova-tiers-checkout")}
            className="px-3.5 py-1.5 rounded-full bg-violet-600/20 hover:bg-violet-600/35 border border-violet-500/40 text-violet-200 text-xs font-bold shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Ticket className="w-3.5 h-3.5" /> {et.pillTickets}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("bar-antecipado")}
            className="px-3.5 py-1.5 rounded-full bg-lime-400/15 hover:bg-lime-400/25 border border-lime-400/40 text-lime-300 text-xs font-black shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Beer className="w-3.5 h-3.5" /> {et.pillBar}
          </button>
          <button
            type="button"
            onClick={() => scrollToSection("estacionamento-oficial")}
            className="px-3.5 py-1.5 rounded-full bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-black shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Car className="w-3.5 h-3.5" /> {et.pillParking}
          </button>
          {sector360Items.length > 0 && (
            <button
              type="button"
              onClick={() => setViewer360SectorId(sector360Items[0].id)}
              className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-200 text-xs font-bold shrink-0 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-fuchsia-400" /> {et.pill360}
            </button>
          )}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Coluna Esquerda: Sobre, Quem Vai, Line-up, Mapa SVG */}
        <div className="lg:col-span-7 space-y-8">
          {/* Prova Social ("Quem Vai") */}
          <div className="rounded-3xl bg-[#141418] border border-white/10 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {event.goingFriends.map((f) => (
                  <div
                    key={f.name}
                    title={f.name}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-black ring-2 ring-[#141418]"
                  >
                    {f.initials}
                  </div>
                ))}
              </div>
              <div>
                <p className="font-bold text-sm">{et.squadWhoIsGoing}</p>
                <p className="text-xs text-zinc-400">
                  {et.squadConfirmedSuffix(
                    event.goingFriends.map((f) => f.name.split(" ")[0]).join(", ")
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <h2 className="text-xl font-black">{et.aboutEvent}</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {event.description}
            </p>
          </div>

          {/* Line-up */}
          <div className="space-y-3">
            <h2 className="text-xl font-black flex items-center gap-2">
              <Music className="w-5 h-5 text-violet-400" /> {et.lineupTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {event.lineup.map((item) => (
                <motion.div
                  key={item.artist}
                  whileHover={{ y: -2 }}
                  className="rounded-2xl bg-[#141418] border border-white/10 p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-sm">{item.artist}</p>
                    <p className="text-xs text-zinc-400">{item.stage}</p>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300">
                    {item.time}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Cardápio Oficial do Bar & Pré-venda com Desconto Antecipado */}
          <EventBarPresaleSection
            eventSlug={event.slug}
            eventTitle={event.title}
            onBarCartChange={handleBarCartChange}
            onOpenUnifiedCheckout={() => setCheckoutOpen(true)}
          />

          {/* Mapa Interativo de Estacionamento Oficial (Vagas Numeradas + Bolsões) */}
          <EventParkingSelector
            eventSlug={event.slug}
            venueName={event.venueName}
            selectedParking={selectedParking}
            onSelectParking={setSelectedParking}
          />

          {/* Companhia de Rolê (Match de Amizade) */}
          <CompanionWidget targetTitle={event.title} />

          {/* Galeria de Edições Anteriores + Avaliações de Visitantes */}
          <EventPastGalleryAndReviews
            gallery={experienceData.pastGallery}
            reviews={experienceData.reviews}
            meta={experienceData.meta}
            links={experienceData.links}
            eventTitle={event.title}
          />

          {/* Local. Como chegar ao evento. */}
          <LocationMapSection
            placeName={event.venueName}
            address={event.address}
            subtitle={et.howToGetThere}
          />

          {/* Mapa de Assentos SVG (Teatro / Stand-up) */}
          {event.hasSeatedMap && (
            <SeatMapSvg
              selectedSeats={selectedSeats}
              onToggleSeat={toggleSeat}
              isDark={isDark}
              onInspectSector360={(sectorKey) =>
                setViewer360SectorId(sectorKey)
              }
            />
          )}

          {/* Fotos Oficiais (MOOVA Fotos — Match Facial IA + Preview Protegido + Download R2 15min) */}
          <EventPhotosGallerySection
            eventSlug={event.slug}
            eventTitle={event.title}
            isDark={isDark}
            moovsBalanceCents={event.activeUser.moovsBalanceCents}
          />

          {/* Nota Legal de Pagamento e Meia-Entrada */}
          <p className="text-xs text-zinc-400 leading-relaxed pt-2">
            {et.legalPaymentNote}
          </p>

          {/* Card "Precisa de ajuda?" (WhatsApp + Dúvidas comuns) */}
          <section className="space-y-3 pt-2">
            <h2 className="text-xl font-black text-white">{et.needHelpTitle}</h2>
            <div className="rounded-3xl bg-[#220B35] border border-white/10 p-6 sm:p-7 space-y-5 text-white shadow-xl">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-base">{et.talkToUs}</p>
                  <p className="text-xs text-purple-200/80">
                    {et.whatsappDailySub}
                  </p>
                </div>
              </div>

              <a
                href="https://wa.me/5561999990000?text=Ol%C3%A1!%20Preciso%20de%20ajuda%20com%20meu%20ingresso%20na%20Moova."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-zinc-100 text-[#220B35] text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{et.chatOnWhatsapp}</span>
              </a>

              <div className="border-t border-white/15 pt-4 space-y-3">
                <p className="text-xs font-semibold text-purple-200/80">
                  {et.commonQuestions}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/wallet"
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium transition-colors"
                  >
                    {et.whereAreMyTickets}
                  </Link>
                  <Link
                    href="/wallet"
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium transition-colors"
                  >
                    {et.transferTicket}
                  </Link>
                  <Link
                    href="/wallet"
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium transition-colors"
                  >
                    {et.cancellation}
                  </Link>
                </div>
              </div>

              <Link
                href="/ajuda"
                className="pt-1 flex items-center justify-between text-xs font-bold text-white hover:text-purple-200 transition-colors"
              >
                <span>{et.viewHelpCenter}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        </div>

        {/* Coluna Direita: Seletor de Lotes + Loja Oficial de Produtos */}
        <div id="moova-tiers-checkout" className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#141418] border border-white/10 p-6 space-y-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-black flex items-center gap-2">
                <Ticket className="w-5 h-5 text-violet-400" /> {et.ticketsAndTiers}
              </h2>
              {sector360Items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewer360SectorId(sector360Items[0].id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-600/20 hover:bg-violet-600/35 border border-violet-500/40 text-violet-200 text-[11px] font-black cursor-pointer transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-fuchsia-400" />
                  {et.stage360Btn}
                </button>
              )}
            </div>

            {/* Bilheteria Virtual por GPS (Taxa Zero a até 300m do Evento) */}
            <div className="rounded-2xl bg-sky-500/10 border border-sky-400/30 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-sky-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {et.gpsTitle}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {gpsStatus ?? et.gpsDefaultHint}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCheckGpsBoxOffice}
                className={`px-3 py-1.5 rounded-full text-[11px] font-black cursor-pointer shrink-0 ${
                  gpsFeeExempt
                    ? "bg-lime-400 text-zinc-950"
                    : "bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/40"
                }`}
              >
                {gpsFeeExempt ? et.gpsZeroBtnActive : et.gpsVerifyBtn}
              </button>
            </div>

            {/* Seletor de Sessão (Múltiplas Datas / Horários) */}
            {event.hasSeatedMap && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  {et.chooseSession}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { key: "Sessão Principal", label: et.mainSession },
                    { key: "Sessão Extra • 22h", label: et.extraSession },
                  ].map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setSelectedSession(s.key)}
                      className={`py-2 px-3 rounded-xl border font-bold cursor-pointer transition-colors ${
                        selectedSession === s.key
                          ? "bg-violet-600/20 border-violet-500 text-white"
                          : "bg-[#0A0A0C] border-white/10 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {event.tiers.map((tier) => {
                const qty = quantities[tier.id] ?? 0;
                const isSoldOut = tier.remaining <= 0;
                const isLow = tier.remaining > 0 && tier.remaining <= 15;
                const isPassport =
                  Boolean((tier as { isMultiDayPassport?: boolean }).isMultiDayPassport) ||
                  tier.name.toLowerCase().includes("passaporte");

                return (
                  <div
                    key={tier.id}
                    className={`rounded-2xl p-4 border transition-colors ${
                      isSoldOut
                        ? "bg-white/[0.03] border-white/10"
                        : qty > 0
                          ? "bg-violet-600/10 border-violet-500/60"
                          : "bg-[#0A0A0C] border-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-sm">{tier.name}</p>
                          {isPassport && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/15 text-amber-300 border border-amber-400/30">
                              {et.multiDayPassport}
                            </span>
                          )}
                        </div>
                        <p className="text-xs mt-0.5">
                          {isSoldOut ? (
                            <span className="text-red-400 font-bold">
                              {et.soldOut}
                            </span>
                          ) : isLow ? (
                            <span className="text-amber-300 font-bold">
                              {et.lastUnits(tier.remaining)}
                            </span>
                          ) : (
                            <span className="text-emerald-400">
                              {et.availableRemaining(tier.remaining)}
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="font-black text-base text-violet-300">
                        {formatBRL(tier.priceCents)}
                      </p>
                    </div>

                    {isSoldOut && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => {
                            setWlSuccess(null);
                            setWaitlistTier({ id: tier.id, name: tier.name });
                          }}
                          className="w-full py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-bold cursor-pointer transition-colors"
                        >
                          {et.joinWaitlist}
                        </button>
                      </div>
                    )}

                    {!isSoldOut && (
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setViewer360SectorId(
                              sector360Items.find((s) => s.tierId === tier.id)
                                ?.id ??
                                sector360Items[0]?.id ??
                                null
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-violet-600/25 border border-white/10 text-[11px] font-bold text-violet-300 cursor-pointer transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {et.view360Short}
                        </button>
                        <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => updateQty(tier.id, -1, tier.remaining)}
                          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                          aria-label={et.decreaseQty}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-6 text-center font-bold text-sm">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(tier.id, 1, tier.remaining)}
                          className="w-8 h-8 rounded-full bg-violet-600 hover:bg-violet-500 flex items-center justify-center cursor-pointer"
                          aria-label={et.increaseQty}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bloco Cupom de Desconto */}
            <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
              <p className="text-xs font-bold text-violet-400 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-violet-500/15 flex items-center justify-center">
                  <Tag className="w-3.5 h-3.5" />
                </span>
                {et.haveCoupon}
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={et.couponPlaceholder}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#141418] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (couponInput.trim()) setCouponApplied(true);
                  }}
                  className="px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {couponApplied ? et.couponApplied : et.couponApply}
                </button>
              </div>
            </div>

            {/* Resumo dos Add-ons de Bar Antecipado e Estacionamento selecionados */}
            {(barSummary.count > 0 || selectedParking) && (
              <div className="rounded-2xl bg-[#0A0A0C] border border-lime-400/30 p-3.5 space-y-2 text-xs">
                {barSummary.count > 0 && (
                  <div className="flex items-center justify-between text-lime-300">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <Beer className="w-3.5 h-3.5" />
                      {et.barPresaleSummary(barSummary.count)}
                    </span>
                    <span className="font-black">
                      +{formatBRL(barSummary.totalCents)}
                    </span>
                  </div>
                )}
                {selectedParking && (
                  <div className="flex items-center justify-between text-amber-300">
                    <span className="inline-flex items-center gap-1.5 font-bold truncate pr-2">
                      <Car className="w-3.5 h-3.5 shrink-0" />
                      {selectedParking.label}
                    </span>
                    <span className="font-black shrink-0">
                      +{formatBRL(selectedParking.presalePriceCents)}
                    </span>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={() => setCheckoutOpen(true)}
              className="w-full py-4 rounded-full font-black text-sm bg-lime-400 hover:bg-lime-300 text-[#0A0A0C] disabled:bg-white/10 disabled:text-zinc-500 cursor-pointer disabled:cursor-not-allowed transition-all shadow-lg shadow-lime-400/15"
            >
              {selectedItems.length === 0
                ? et.selectAtLeastOne
                : et.buyNowCta(
                    selectedItems.length,
                    formatBRL(
                      subtotalCents +
                        barSummary.totalCents +
                        (selectedParking?.presalePriceCents ?? 0)
                    )
                  )}
            </button>

            <p className="text-[11px] text-zinc-400 text-center leading-relaxed">
              {et.termsPrefix}
              <Link
                href="/legal/termos-de-uso"
                className="text-violet-400 underline"
              >
                {et.termsLink}
              </Link>
              {et.termsMiddle}
              <Link
                href="/legal/politica-de-privacidade"
                className="text-violet-400 underline"
              >
                {et.privacyLink}
              </Link>
              .
            </p>

            {/* Selos de Confiança */}
            <div className="flex items-center justify-center gap-5 pt-1 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-300" />
                {et.antiFraudBadge}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-300" />
                {et.freeTransferBadge}
              </span>
            </div>

            {merchSummary.itemCount > 0 && (
              <div className="rounded-2xl bg-lime-400/10 border border-lime-400/30 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-lime-300 font-semibold">
                  {et.merchItemsAdded(merchSummary.itemCount)}
                </span>
                <span className="font-black text-lime-300">
                  {formatBRL(merchSummary.totalCents)}
                </span>
              </div>
            )}
          </div>

          {/* Loja Oficial do Evento (Merch + Order Bump + Retirada/Entrega) */}
          <EventMerchStoreSection
            products={experienceData.merchProducts}
            deliveryConfig={experienceData.deliveryConfig}
            eventTitle={event.title}
            onMerchTotalChange={handleMerchTotalChange}
          />
        </div>
      </main>

      {/* Barra Fixa Mobile (Sticky Bottom CTA) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0F0F14]/95 backdrop-blur-xl border-t border-white/15 px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold truncate">
            {et.mobileStickySummary(
              selectedItems.length,
              barSummary.count,
              Boolean(selectedParking)
            )}
          </p>
          <p className="text-base font-black text-white leading-tight">
            {formatBRL(
              subtotalCents +
                barSummary.totalCents +
                (selectedParking?.presalePriceCents ?? 0)
            )}
          </p>
        </div>
        <button
          type="button"
          disabled={selectedItems.length === 0}
          onClick={() => setCheckoutOpen(true)}
          className="px-5 py-3 rounded-full bg-lime-400 hover:bg-lime-300 disabled:bg-white/10 disabled:text-zinc-500 text-zinc-950 font-black text-xs shrink-0 cursor-pointer"
        >
          {et.checkoutBtn}
        </button>
      </div>

      <CheckoutDrawer
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        event={event}
        items={selectedItems}
        initialCoupon={couponApplied ? couponInput : ""}
        selectedBarItems={selectedBarItems}
        selectedParking={selectedParking}
        gpsFeeExempt={gpsFeeExempt}
      />

      <Sector360Viewer
        open={Boolean(viewer360SectorId)}
        onClose={() => setViewer360SectorId(null)}
        sectors={sector360Items}
        initialSectorId={viewer360SectorId ?? sector360Items[0]?.id ?? ""}
        isDark={isDark}
        onSelectSector={handleSelectSectorFrom360}
      />

      {/* Modal de Lista de Espera (Waitlist) */}
      {waitlistTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-amber-300 font-bold">
                  {et.waitlistEyebrow}
                </p>
                <h3 className="text-lg font-black">{waitlistTier.name}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {et.waitlistSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWaitlistTier(null)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
              >
                {et.closeBtn}
              </button>
            </div>

            {wlSuccess ? (
              <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-xs text-emerald-300 space-y-3">
                <p className="font-semibold">{wlSuccess}</p>
                <button
                  type="button"
                  onClick={() => setWaitlistTier(null)}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-black cursor-pointer"
                >
                  {et.gotItBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitWaitlist} className="space-y-3 text-xs">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">
                    {et.yourNameLabel}
                  </label>
                  <input
                    required
                    value={wlName}
                    onChange={(e) => setWlName(e.target.value)}
                    placeholder="Ex: Ana Clara"
                    className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">
                    {et.emailLabel}
                  </label>
                  <input
                    required
                    type="email"
                    value={wlEmail}
                    onChange={(e) => setWlEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-zinc-300 font-semibold mb-1">
                      WhatsApp
                    </label>
                    <input
                      value={wlPhone}
                      onChange={(e) => setWlPhone(e.target.value)}
                      placeholder="(61) 99999-9999"
                      className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-300 font-semibold mb-1">
                      {et.qtyLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={wlQty}
                      onChange={(e) => setWlQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={wlSubmitting}
                  className="w-full py-3 rounded-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-black cursor-pointer transition-colors"
                >
                  {wlSubmitting ? et.savingBtn : et.joinWaitlistSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
