"use client";

import { useState, useMemo, useCallback } from "react";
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
} from "lucide-react";
import type { EventDetailDTO } from "@/lib/detail-data";
import { getEventExperienceData } from "@/lib/event-merch-data";
import {
  EventMetaStrip,
  EventPastGalleryAndReviews,
  EventMerchStoreSection,
} from "./EventMerchAndGallery";
import { SeatMapSvg } from "./SeatMapSvg";
import { CheckoutDrawer } from "./CheckoutDrawer";
import { CompanionWidget } from "./CompanionWidget";
import { LocationMapSection } from "./LocationMapSection";

export function EventDetailClient({ event }: { event: EventDetailDTO }) {
  const [quantities, setQuantities] = useState<Record<string, number>>(() => ({
    [event.tiers[0]?.id ?? ""]: 1,
  }));
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [merchSummary, setMerchSummary] = useState<{
    totalCents: number;
    itemCount: number;
  }>({ totalCents: 0, itemCount: 0 });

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
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const startDate = new Date(event.startAt).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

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
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-28">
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
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-6 pb-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white">
              {event.category}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-400 text-zinc-950">
              <Coins className="w-3.5 h-3.5" />
              Ganhe {event.cashbackPercent}% de volta em Moovs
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
              Ver no Mapa <ExternalLink className="w-3 h-3" />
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
                <p className="font-bold text-sm">Quem vai do seu Moova Squad</p>
                <p className="text-xs text-zinc-400">
                  {event.goingFriends.map((f) => f.name.split(" ")[0]).join(", ")} e +68 pessoas confirmadas
                </p>
              </div>
            </div>
          </div>

          {/* Descrição */}
          <div className="space-y-2">
            <h2 className="text-xl font-black">Sobre o Evento</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {event.description}
            </p>
          </div>

          {/* Line-up */}
          <div className="space-y-3">
            <h2 className="text-xl font-black flex items-center gap-2">
              <Music className="w-5 h-5 text-violet-400" /> Line-up & Programação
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
            subtitle="Como chegar ao evento."
          />

          {/* Mapa de Assentos SVG (Teatro / Stand-up) */}
          {event.hasSeatedMap && (
            <SeatMapSvg
              selectedSeats={selectedSeats}
              onToggleSeat={toggleSeat}
            />
          )}

          {/* Nota Legal de Pagamento e Meia-Entrada */}
          <p className="text-xs text-zinc-400 leading-relaxed pt-2">
            Pagamento em até 10x no cartão ou Pix com aprovação na hora.
            Meia-entrada conforme Lei nº 12.933/2013 — apresente documento na
            entrada.
          </p>

          {/* Card "Precisa de ajuda?" (WhatsApp + Dúvidas comuns) */}
          <section className="space-y-3 pt-2">
            <h2 className="text-xl font-black text-white">Precisa de ajuda?</h2>
            <div className="rounded-3xl bg-[#220B35] border border-white/10 p-6 sm:p-7 space-y-5 text-white shadow-xl">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-base">Fale com a gente</p>
                  <p className="text-xs text-purple-200/80">
                    Atendimento pelo WhatsApp, todos os dias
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
                <span>Chamar no WhatsApp</span>
              </a>

              <div className="border-t border-white/15 pt-4 space-y-3">
                <p className="text-xs font-semibold text-purple-200/80">
                  Dúvidas mais comuns
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/wallet"
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium transition-colors"
                  >
                    Onde estão meus ingressos
                  </Link>
                  <Link
                    href="/wallet"
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium transition-colors"
                  >
                    Transferir ingresso
                  </Link>
                  <Link
                    href="/wallet"
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium transition-colors"
                  >
                    Cancelamento
                  </Link>
                </div>
              </div>

              <Link
                href="/"
                className="pt-1 flex items-center justify-between text-xs font-bold text-white hover:text-purple-200 transition-colors"
              >
                <span>Ver central de ajuda</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        </div>

        {/* Coluna Direita: Seletor de Lotes + Loja Oficial de Produtos */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#141418] border border-white/10 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black flex items-center gap-2">
                <Ticket className="w-5 h-5 text-violet-400" /> Ingressos & Lotes
              </h2>
              <span className="text-xs text-zinc-400">
                Split seguro • QR TOTP
              </span>
            </div>

            <div className="space-y-3">
              {event.tiers.map((tier) => {
                const qty = quantities[tier.id] ?? 0;
                const isSoldOut = tier.remaining <= 0;
                const isLow = tier.remaining > 0 && tier.remaining <= 15;

                return (
                  <div
                    key={tier.id}
                    className={`rounded-2xl p-4 border transition-colors ${
                      isSoldOut
                        ? "bg-white/[0.02] border-white/5 opacity-55"
                        : qty > 0
                          ? "bg-violet-600/10 border-violet-500/60"
                          : "bg-[#0A0A0C] border-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-bold text-sm">{tier.name}</p>
                        <p className="text-xs mt-0.5">
                          {isSoldOut ? (
                            <span className="text-red-400 font-bold">
                              Esgotado
                            </span>
                          ) : isLow ? (
                            <span className="text-amber-300 font-bold">
                              Últimas {tier.remaining} unidades
                            </span>
                          ) : (
                            <span className="text-emerald-400">
                              Disponível ({tier.remaining} restantes)
                            </span>
                          )}
                        </p>
                      </div>
                      <p className="font-black text-base text-violet-300">
                        {formatBRL(tier.priceCents)}
                      </p>
                    </div>

                    {!isSoldOut && (
                      <div className="mt-3 flex items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => updateQty(tier.id, -1, tier.remaining)}
                          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                          aria-label="Diminuir quantidade"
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
                          aria-label="Aumentar quantidade"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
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
                Tem um cupom de desconto?
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Digite o cupom (ex: MOOVA10)"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#141418] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (couponInput.trim()) setCouponApplied(true);
                  }}
                  className="px-4 py-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {couponApplied ? "Aplicado ✓" : "Aplicar"}
                </button>
              </div>
            </div>

            {/* Checkbox Termos & Privacidade */}
            <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer leading-relaxed">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-violet-500 cursor-pointer shrink-0"
              />
              <span>
                Concordo em compartilhar meus dados com o produtor do evento e
                com a <strong className="text-zinc-200">Moova</strong> para
                emissão e validação do ingresso.{" "}
                <Link href="/" className="text-violet-400 underline">
                  Termos de uso
                </Link>{" "}
                ·{" "}
                <Link href="/" className="text-violet-400 underline">
                  Privacidade
                </Link>
              </span>
            </label>

            <button
              type="button"
              disabled={selectedItems.length === 0 || !termsAccepted}
              onClick={() => setCheckoutOpen(true)}
              className="w-full py-4 rounded-full font-black text-sm bg-white hover:bg-zinc-200 text-[#0A0A0C] disabled:bg-white/10 disabled:text-zinc-500 cursor-pointer disabled:cursor-not-allowed transition-all"
            >
              {selectedItems.length === 0
                ? "Selecione ao menos 1 ingresso"
                : !termsAccepted
                  ? "Adicionar ao carrinho"
                  : `Adicionar ao carrinho (${selectedItems.length}x) • ${formatBRL(subtotalCents)}`}
            </button>

            {/* Selos de Confiança */}
            <div className="flex items-center justify-center gap-5 pt-1 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-300" />
                Ingresso nominal e antifraude
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-300" />
                Transferência grátis
              </span>
            </div>

            {merchSummary.itemCount > 0 && (
              <div className="rounded-2xl bg-lime-400/10 border border-lime-400/30 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-lime-300 font-semibold">
                  + {merchSummary.itemCount}{" "}
                  {merchSummary.itemCount === 1
                    ? "item na Loja Oficial"
                    : "itens na Loja Oficial"}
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

      <CheckoutDrawer
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        event={event}
        items={selectedItems}
      />
    </div>
  );
}
