"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import NumberFlow from "@number-flow/react";
import {
  X,
  Coins,
  CreditCard,
  QrCode,
  CheckCircle2,
  UserCheck,
  Users,
  Copy,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Car,
  Wallet,
  Zap,
  Beer,
  MessageCircle,
} from "lucide-react";
import {
  calculateOrderSplit,
  MOOVS_MIN_ORDER_CENTS,
  CASHLESS_PRELOAD_OPTIONS_CENTS,
  CASHLESS_PRELOAD_BONUS_PERCENT,
  PARKING_ADDON_PRICE_CENTS,
  REFUNDABLE_TICKET_FEE_PERCENT,
  PAYMENT_GATEWAYS,
  type PaymentGatewayProvider,
  type MultiCardAllocation,
} from "@moova/shared-types";
import type { EventDetailDTO } from "@/lib/detail-data";
import {
  saveWalletBarVoucher,
  type BarPresaleCartItem,
} from "@/lib/bar-digital-data";
import {
  saveWalletParkingPass,
  type SelectedParkingItem,
} from "@/lib/parking-data";
import {
  createOrderAction,
  type CreateOrderResult,
} from "@/app/actions/create-order";

interface SelectedTicketItem {
  tierId: string;
  tierName: string;
  unitPriceCents: number;
}

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  event: EventDetailDTO;
  items: SelectedTicketItem[];
  initialCoupon?: string;
  selectedBarItems?: BarPresaleCartItem[];
  selectedParking?: SelectedParkingItem | null;
  gpsFeeExempt?: boolean;
}

const ORDER_BUMP_BAR_COMBO: BarPresaleCartItem = {
  menuItemId: "bar-combo-balde-heineken",
  name: "Balde 6x Heineken Long Neck (Retirada parcial)",
  category: "Combos",
  pickupStation: "Bar Pista Central",
  photoUrl:
    "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?w=500&auto=format&fit=crop&q=80",
  qty: 1,
  onSitePriceCents: 10800,
  presalePriceCents: 8400,
  discountPercent: 22,
};

export function CheckoutDrawer({
  open,
  onClose,
  event,
  items,
  initialCoupon = "",
  selectedBarItems = [],
  selectedParking = null,
  gpsFeeExempt = false,
}: CheckoutDrawerProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [currency, setCurrency] = useState<"BRL" | "USD" | "EUR">("BRL");
  const [useMoovs, setUseMoovs] = useState(true);
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [isRefundable, setIsRefundable] = useState(false);
  const [cashlessPreloadCents, setCashlessPreloadCents] = useState(0);
  const [includeBarOrderBump, setIncludeBarOrderBump] = useState(false);
  const [parkingQty, setParkingQty] = useState(0);
  const [guestMode, setGuestMode] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CREDIT_CARD">("PIX");
  const [gatewayProvider, setGatewayProvider] =
    useState<PaymentGatewayProvider>("MERCADO_PAGO");
  const [cardCount, setCardCount] = useState<1 | 2 | 3>(1);
  const [webhookConfirmed, setWebhookConfirmed] = useState(false);
  const [holders, setHolders] = useState(() =>
    items.map((item) => ({
      ...item,
      holderName: event.activeUser.name,
      holderCpf: "",
    }))
  );
  const [orderResult, setOrderResult] = useState<CreateOrderResult | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [whatsappStatus, setWhatsappStatus] = useState<string | null>(null);
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);
  const [sendingWhatsapp, setSendingWhatsapp] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleSendTicketWhatsapp() {
    if (!orderResult) return;
    const targetPhone = (whatsappPhone || guestPhone).trim();
    if (!targetPhone) {
      setWhatsappStatus("Informe seu número de WhatsApp com DDD.");
      return;
    }
    setSendingWhatsapp(true);
    setWhatsappStatus(null);
    try {
      const res = await fetch("/api/whatsapp/send-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: targetPhone,
          holderName:
            normalizedHolders[0]?.holderName || event.activeUser.name,
          eventTitle: event.title,
          tierName: normalizedHolders[0]?.tierName || "Ingresso MOOVA",
          orderId: orderResult.orderId,
        }),
      });
      const json = await res.json();
      setWhatsappStatus(json.message ?? json.error ?? "Processado.");
      if (json.waDeepLink) setWhatsappLink(json.waDeepLink);
    } catch {
      setWhatsappStatus("Erro ao acionar o conector de WhatsApp.");
    } finally {
      setSendingWhatsapp(false);
    }
  }

  useEffect(() => {
    if (initialCoupon && !couponCode) {
      setCouponCode(initialCoupon);
    }
  }, [initialCoupon, couponCode]);

  const effectiveBarItems =
    selectedBarItems.length > 0
      ? selectedBarItems
      : includeBarOrderBump
        ? [ORDER_BUMP_BAR_COMBO]
        : [];

  const barPresaleCents = effectiveBarItems.reduce(
    (acc, b) => acc + b.presalePriceCents * b.qty,
    0
  );
  const barOnSiteCents = effectiveBarItems.reduce(
    (acc, b) => acc + b.onSitePriceCents * b.qty,
    0
  );
  const barSavingsCents = Math.max(0, barOnSiteCents - barPresaleCents);

  const effectiveParkingCents = selectedParking
    ? selectedParking.presalePriceCents
    : parkingQty * PARKING_ADDON_PRICE_CENTS;
  const parkingSavingsCents = selectedParking
    ? Math.max(0, selectedParking.onSitePriceCents - selectedParking.presalePriceCents)
    : 0;

  // Sincroniza titulares quando quantidade de itens muda
  const normalizedHolders =
    holders.length === items.length
      ? holders
      : items.map((item, idx) => ({
          ...item,
          holderName: holders[idx]?.holderName ?? event.activeUser.name,
          holderCpf: holders[idx]?.holderCpf ?? "",
        }));

  const subtotalCents = items.reduce((acc, i) => acc + i.unitPriceCents, 0);
  const isMoovaPassMember = event.activeUser.passTier !== "FREE" || gpsFeeExempt;
  const couponDiscountCents =
    couponCode.trim().toUpperCase() === "MOOVA10"
      ? Math.round(subtotalCents * 0.1)
      : 0;

  const canUseMoovs =
    subtotalCents >= MOOVS_MIN_ORDER_CENTS &&
    event.activeUser.moovsBalanceCents > 0;

  const split = calculateOrderSplit({
    ticketNetAmountCents: subtotalCents,
    ticketCount: items.length,
    platformFeePercent: event.orgFeePercent,
    cashbackUsedCents: useMoovs && canUseMoovs ? event.activeUser.moovsBalanceCents : 0,
    couponDiscountCents,
    isMoovaPassMember,
    cashbackPercent: event.cashbackPercent,
    isRefundable,
    cashlessPreloadCents,
    barPresaleCents,
    parkingAddonCents: effectiveParkingCents,
  });

  const CURRENCY_CONFIG: Record<
    "BRL" | "USD" | "EUR",
    { rate: number; locale: string; label: string }
  > = {
    BRL: { rate: 1, locale: "pt-BR", label: "R$ BRL" },
    USD: { rate: 0.18, locale: "en-US", label: "US$ USD" },
    EUR: { rate: 0.17, locale: "pt-PT", label: "€ EUR" },
  };

  const formatBRL = (cents: number) => {
    const cfg = CURRENCY_CONFIG[currency];
    return ((cents / 100) * cfg.rate).toLocaleString(cfg.locale, {
      style: "currency",
      currency,
    });
  };

  function handleClose() {
    if (!orderResult && items.length > 0) {
      const payload = JSON.stringify({
        eventId: event.id,
        userId: event.activeUser.id,
        customerName: event.activeUser.name,
        email:
          (event.activeUser as { email?: string }).email ||
          `${event.activeUser.id}@moova.local`,
        itemsJson: items,
        totalCents: split.totalGrossCents,
        currency,
      });
      try {
        fetch("/api/abandoned-carts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      } catch {
        // non-blocking
      }
    }
    onClose();
  }

  function buildMultiCards(): MultiCardAllocation[] {
    const base = Math.floor(split.totalGrossCents / cardCount);
    const remainder = split.totalGrossCents - base * cardCount;
    return Array.from({ length: cardCount }, (_, idx) => ({
      cardIndex: (idx + 1) as 1 | 2 | 3,
      holderName: event.activeUser.name,
      last4: idx === 0 ? "4242" : idx === 1 ? "8819" : "3091",
      brand: idx === 0 ? "VISA" : idx === 1 ? "MASTERCARD" : "ELO",
      installments: 1,
      amountCents: idx === 0 ? base + remainder : base,
    }));
  }

  function handleConfirmOrder() {
    setCheckoutError(null);
    if (guestMode && (!guestEmail.trim() || !guestEmail.includes("@"))) {
      setCheckoutError("Informe um e-mail válido para a Compra Rápida sem conta.");
      return;
    }
    startTransition(async () => {
      const res = await createOrderAction({
        userId: event.activeUser.id,
        eventSlug: event.slug,
        isMoovaPassMember,
        orgFeePercent: event.orgFeePercent,
        orgGatewayRecipientId: event.orgGatewayRecipientId,
        cashbackPercent: event.cashbackPercent,
        useMoovsCents:
          useMoovs && canUseMoovs ? event.activeUser.moovsBalanceCents : 0,
        couponCode,
        paymentMethod,
        currency,
        gatewayProvider,
        cards: paymentMethod === "CREDIT_CARD" ? buildMultiCards() : undefined,
        holders: normalizedHolders,
        isRefundable,
        cashlessPreloadCents,
        barPresaleItems: effectiveBarItems.map((b) => ({
          menuItemId: b.menuItemId,
          name: b.name,
          pickupStation: b.pickupStation,
          qty: b.qty,
          presalePriceCents: b.presalePriceCents,
          onSitePriceCents: b.onSitePriceCents,
        })),
        parkingQty: selectedParking ? 1 : parkingQty,
        selectedParking: selectedParking
          ? {
              lotId: selectedParking.lotId,
              lotName: selectedParking.lotName,
              selectionMode: selectedParking.selectionMode,
              spotCode: selectedParking.spotCode,
              zoneId: selectedParking.zoneId,
              spotType: selectedParking.spotType,
              label: selectedParking.label,
              onSitePriceCents: selectedParking.onSitePriceCents,
              presalePriceCents: selectedParking.presalePriceCents,
              vehiclePlate: selectedParking.vehiclePlate,
            }
          : null,
        guestCheckout: guestMode
          ? {
              name: guestName.trim() || normalizedHolders[0]?.holderName || "Convidado Moova",
              email: guestEmail.trim(),
              phone: guestPhone.trim() || undefined,
              cpf: normalizedHolders[0]?.holderCpf || undefined,
            }
          : undefined,
      });
      if (!res.ok) {
        setCheckoutError(res.error ?? "Não foi possível finalizar o pedido.");
        return;
      }

      // Sincroniza fichas de bar antecipado e passe de estacionamento na Wallet local
      if (effectiveBarItems.length > 0 && res.barPickupCode) {
        saveWalletBarVoucher({
          id: `bar-${res.orderId}`,
          eventSlug: event.slug,
          eventTitle: event.title,
          pickupCode: res.barPickupCode,
          isPresale: true,
          totalCents: barPresaleCents,
          subtotalOnSiteCents: barOnSiteCents,
          savingsCents: barSavingsCents,
          unusedPolicy: "CONVERT_MOOVS",
          status: "PAID",
          createdAt: new Date().toISOString(),
          items: effectiveBarItems.map((b, idx) => ({
            id: `bi-${res.orderId}-${idx}`,
            menuItemId: b.menuItemId,
            itemName: b.name,
            pickupStation: b.pickupStation,
            photoUrl: b.photoUrl,
            unitPriceCents: b.presalePriceCents,
            onSitePriceCents: b.onSitePriceCents,
            qtyPurchased: b.qty,
            qtyRedeemed: 0,
          })),
        });
      }

      if (res.parkingQrToken) {
        saveWalletParkingPass({
          id: `pkg-${res.orderId}`,
          eventSlug: event.slug,
          eventTitle: event.title,
          lotName: selectedParking?.lotName ?? `Estacionamento Oficial — ${event.venueName}`,
          spotLabel: res.parkingLabel ?? "Estacionamento Oficial",
          spotType: selectedParking?.spotType ?? "STANDARD",
          qrCodeToken: res.parkingQrToken,
          vehiclePlate: selectedParking?.vehiclePlate ?? "",
          onSitePriceCents: selectedParking?.onSitePriceCents ?? 5000,
          paidPriceCents: res.parkingAddonCents,
          gateAddress: selectedParking?.gateAddress ?? event.address,
          gateLat: selectedParking?.gateLat ?? -15.8152,
          gateLng: selectedParking?.gateLng ?? -47.8529,
          walkingMinutes: selectedParking?.walkingMinutes ?? 2,
          status: "ACTIVE",
          createdAt: new Date().toISOString(),
        });
      }

      setOrderResult(res);
      toast.success("Ingressos garantidos! QR Code TOTP liberado na Wallet.", {
        description: `Pedido ${res.orderId} • +${formatBRL(res.moovsEarnedCents)} em Moovs`,
      });
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.65 },
          colors: ["#7C3AED", "#A3E635", "#D946EF", "#FFFFFF"],
        });
      } catch {
        // non-blocking
      }
    });
  }

  async function handleSimulatePixWebhook() {
    if (!orderResult) return;
    await fetch(orderResult.webhookEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "PAYMENT_CONFIRMED",
        orderId: orderResult.orderId,
        gatewayTxId: orderResult.gatewayTxId,
        paidAmountCents: orderResult.totalGrossCents,
      }),
    });
    setWebhookConfirmed(true);
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative z-10 w-full max-w-lg bg-[#0F0F13] border-l border-white/10 text-white h-full flex flex-col shadow-2xl"
          >
            {/* Header do Drawer */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-violet-400 font-bold">
                  Garanta seu ingresso
                </p>
                <h2 className="font-black text-lg truncate max-w-[300px]">
                  {event.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer"
                aria-label="Fechar checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Seletor Multi-moeda (BRL / USD / EUR) */}
            {!orderResult && (
              <div className="px-5 pt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-zinc-400">
                  Moeda de pagamento
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white/5 border border-white/10">
                  {(["BRL", "USD", "EUR"] as const).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        currency === cur
                          ? "bg-violet-600 text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {CURRENCY_CONFIG[cur].label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Indicador de Passos */}
            {!orderResult && (
              <div className="px-5 pt-4 grid grid-cols-3 gap-2 text-[11px] font-bold">
                {[
                  { n: 1, label: "1. Resumo & Moovs" },
                  { n: 2, label: "2. Titulares" },
                  { n: 3, label: "3. Pagamento" },
                ].map((s) => (
                  <div
                    key={s.n}
                    className={`py-1.5 px-2.5 rounded-xl text-center border ${
                      step === s.n
                        ? "bg-violet-600/20 border-violet-500 text-violet-200"
                        : step > s.n
                          ? "bg-lime-400/10 border-lime-400/30 text-lime-300"
                          : "bg-white/5 border-white/10 text-zinc-500"
                    }`}
                  >
                    {s.label}
                  </div>
                ))}
              </div>
            )}

            {/* Corpo do Drawer */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto moova-scroll-thin p-5 space-y-5"
            >
              {orderResult ? (
                /* TELA DE SUCESSO */
                <div className="space-y-5 py-4 text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-lime-400/15 border border-lime-400/40 flex items-center justify-center text-lime-400">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black">
                      Ingressos Garantidos!
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      Pedido <span className="font-mono text-white">{orderResult.orderId}</span> confirmado com QR Code TOTP ativo.
                    </p>
                  </div>

                  {/* Breakdown do Split Financeiro */}
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-left text-xs space-y-2">
                    <p className="font-bold text-violet-300 uppercase tracking-wider text-[10px]">
                      Motor Financeiro (Split Automático)
                    </p>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Repasse Líquido Produtor:</span>
                      <span className="font-bold">{formatBRL(orderResult.producerSplitCents)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Receita Líquida Moova (NF-e):</span>
                      <span className="font-bold">{formatBRL(orderResult.platformSplitCents)}</span>
                    </div>
                    <div className="flex justify-between text-lime-300 pt-1 border-t border-white/10">
                      <span>Cashback gerado (+Moovs):</span>
                      <span className="font-bold">+{formatBRL(orderResult.moovsEarnedCents)}</span>
                    </div>
                    {orderResult.refundableFeeCents > 0 && (
                      <div className="flex justify-between text-emerald-300">
                        <span>Proteção Ingresso Reembolsável:</span>
                        <span className="font-bold">Ativa ({formatBRL(orderResult.refundableFeeCents)})</span>
                      </div>
                    )}
                    {orderResult.cashlessPreloadCents > 0 && (
                      <div className="flex justify-between text-violet-300">
                        <span>Saldo Cashless Pré-carregado:</span>
                        <span className="font-bold">{formatBRL(orderResult.cashlessPreloadCents)}</span>
                      </div>
                    )}
                    {orderResult.barPresaleCents > 0 && (
                      <div className="flex justify-between text-lime-300">
                        <span>Bar Antecipado ({orderResult.barPickupCode}):</span>
                        <span className="font-bold">{formatBRL(orderResult.barPresaleCents)}</span>
                      </div>
                    )}
                    {orderResult.parkingAddonCents > 0 && (
                      <div className="flex justify-between text-amber-300">
                        <span>{orderResult.parkingLabel ?? "Estacionamento"} ({orderResult.parkingQrToken}):</span>
                        <span className="font-bold">{formatBRL(orderResult.parkingAddonCents)}</span>
                      </div>
                    )}
                    {orderResult.isGuestCheckout && orderResult.guestEmail && (
                      <div className="flex justify-between text-sky-300">
                        <span>Compra Rápida (sem senha):</span>
                        <span className="font-bold truncate max-w-[200px]">{orderResult.guestEmail}</span>
                      </div>
                    )}
                  </div>

                  {orderResult.pixCopyPaste && (
                    <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-2.5 text-left">
                      <p className="text-xs font-bold flex items-center gap-1.5 text-lime-300">
                        <QrCode className="w-4 h-4" /> Pix Copia e Cola ({orderResult.gatewayProvider})
                      </p>
                      <p className="text-[11px] font-mono text-zinc-400 break-all line-clamp-2">
                        {orderResult.pixCopyPaste}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(orderResult.pixCopyPaste!);
                            setCopiedPix(true);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400 hover:text-violet-300 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copiedPix ? "Código copiado!" : "Copiar código Pix"}
                        </button>

                        {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
                          <button
                            type="button"
                            onClick={handleSimulatePixWebhook}
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                              webhookConfirmed
                                ? "bg-lime-400/20 text-lime-300"
                                : "bg-white/10 hover:bg-white/20 text-white"
                            }`}
                          >
                            {webhookConfirmed
                              ? "Webhook PIX Confirmado"
                              : "Simular Webhook PIX"}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Envio de Ingresso via WhatsApp */}
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 space-y-2.5 text-left">
                    <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4" /> Receber Ingresso no WhatsApp
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value={whatsappPhone || guestPhone}
                        onChange={(e) => setWhatsappPhone(e.target.value)}
                        placeholder="(61) 99999-0000"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-emerald-400"
                      />
                      <button
                        type="button"
                        disabled={sendingWhatsapp}
                        onClick={handleSendTicketWhatsapp}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {sendingWhatsapp ? "Enviando..." : "Enviar"}
                      </button>
                    </div>
                    {whatsappStatus && (
                      <p className="text-[11px] text-emerald-200 leading-snug">
                        {whatsappStatus}{" "}
                        {whatsappLink && (
                          <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noreferrer"
                            className="underline font-bold text-white"
                          >
                            Abrir no WhatsApp →
                          </a>
                        )}
                      </p>
                    )}
                  </div>

                  <Link
                    href="/wallet"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                  >
                    Abrir meus ingressos na Wallet
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : step === 1 ? (
                /* PASSO 1: RESUMO & MOOVS */
                <div className="space-y-4">
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5">
                    {items.map((item, idx) => (
                      <div
                        key={`${item.tierId}-${idx}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-zinc-200">{item.tierName}</span>
                        <span className="font-bold">
                          {formatBRL(item.unitPriceCents)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Cupom Promocional */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Cupom promocional (teste: <span className="text-violet-300 font-mono">MOOVA10</span>)
                    </label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Digite seu cupom"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                  </div>

                  {/* Toggle Moovs */}
                  <div className="rounded-2xl bg-lime-400/10 border border-lime-400/25 p-4 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-lime-300 flex items-center gap-1.5">
                        <Coins className="w-4 h-4" />
                        Usar saldo de Moovs ({formatBRL(event.activeUser.moovsBalanceCents)})
                      </p>
                      <p className="text-xs text-zinc-300">
                        {canUseMoovs
                          ? "Abate diretamente da taxa de conveniência."
                          : "Disponível para pedidos a partir de R$ 50,00."}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={useMoovs && canUseMoovs}
                      disabled={!canUseMoovs}
                      onChange={(e) => setUseMoovs(e.target.checked)}
                      className="w-5 h-5 accent-lime-400 cursor-pointer"
                    />
                  </div>

                  {/* Ingresso Reembolsável (+12% opcional) */}
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-emerald-300 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        Ingresso Reembolsável (+{REFUNDABLE_TICKET_FEE_PERCENT}%)
                      </p>
                      <p className="text-xs text-zinc-300">
                        Cancele até 24h antes do evento pela Wallet e receba 100% do valor nominal do ingresso de volta.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={isRefundable}
                      onChange={(e) => setIsRefundable(e.target.checked)}
                      className="w-5 h-5 mt-0.5 accent-emerald-400 cursor-pointer shrink-0"
                    />
                  </div>

                  {/* Pré-carga Cashless (antecipação de bar sem filas) */}
                  <div className="rounded-2xl bg-violet-500/10 border border-violet-500/25 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-violet-200 flex items-center gap-1.5">
                          <Wallet className="w-4 h-4 text-violet-400" />
                          Saldo de Bar Antecipado (Cashless)
                        </p>
                        <p className="text-[11px] text-zinc-300 mt-0.5">
                          Chegue bebendo, sem fila no caixa — e ganhe +{CASHLESS_PRELOAD_BONUS_PERCENT}% em Moovs na hora.
                        </p>
                      </div>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-300 shrink-0">
                        +{CASHLESS_PRELOAD_BONUS_PERCENT}% Moovs
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[0, ...CASHLESS_PRELOAD_OPTIONS_CENTS].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setCashlessPreloadCents(amt)}
                          className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            cashlessPreloadCents === amt
                              ? "bg-violet-600 border-violet-400 text-white"
                              : "bg-white/5 border-white/10 text-zinc-300 hover:border-violet-400/50"
                          }`}
                        >
                          {amt === 0 ? "Agora não" : formatBRL(amt)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bar Antecipado Selecionado OU Order Bump com Desconto */}
                  {selectedBarItems.length > 0 ? (
                    <div className="rounded-2xl bg-lime-400/10 border border-lime-400/35 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-lime-300 flex items-center gap-1.5">
                          <Beer className="w-4 h-4" />
                          Bar Antecipado ({effectiveBarItems.reduce((a, b) => a + b.qty, 0)}x)
                        </p>
                        {barSavingsCents > 0 && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300">
                            Economize {formatBRL(barSavingsCents)}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 text-xs text-zinc-300">
                        {effectiveBarItems.map((b) => (
                          <div key={b.menuItemId} className="flex justify-between">
                            <span className="truncate pr-2">
                              {b.qty}x {b.name}
                            </span>
                            <span className="font-bold text-white shrink-0">
                              {formatBRL(b.presalePriceCents * b.qty)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-lime-400/10 border border-lime-400/30 p-4 flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-lime-300 flex items-center gap-1.5">
                          <Beer className="w-4 h-4" />
                          Balde 6x Heineken Antecipado (-22% OFF)
                        </p>
                        <p className="text-xs text-zinc-300">
                          De <span className="line-through text-zinc-500">R$ 108</span> por{" "}
                          <strong className="text-white">R$ 84</strong> • Retire de 1 em 1 gelada sem fila!
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={includeBarOrderBump}
                        onChange={(e) => setIncludeBarOrderBump(e.target.checked)}
                        className="w-5 h-5 mt-0.5 accent-lime-400 cursor-pointer shrink-0"
                      />
                    </div>
                  )}

                  {/* Add-on Estacionamento Oficial (Mapa selecionado OU reserva rápida) */}
                  {selectedParking ? (
                    <div className="rounded-2xl bg-amber-400/10 border border-amber-400/35 p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                          <Car className="w-4 h-4" />
                          {selectedParking.label}
                        </p>
                        <span className="text-sm font-black text-white">
                          {formatBRL(selectedParking.presalePriceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300">
                        {selectedParking.vehiclePlate
                          ? `Placa: ${selectedParking.vehiclePlate} • `
                          : ""}
                        QR da Cancela + Waze do portão na Wallet
                        {parkingSavingsCents > 0
                          ? ` • Economize ${formatBRL(parkingSavingsCents)}`
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Car className="w-4 h-4 text-amber-400" />
                          Estacionamento Oficial (-30% OFF)
                        </p>
                        <p className="text-xs text-zinc-400">
                          {formatBRL(PARKING_ADDON_PRICE_CENTS)} antecipado (Portaria R$ 50) • QR na cancela
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setParkingQty((q) => Math.max(0, q - 1))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-black cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-sm font-black">
                          {parkingQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setParkingQty((q) => Math.min(5, q + 1))}
                          className="w-7 h-7 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-black cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Totais */}
                  <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-zinc-400">
                      <span>Ingressos (Produtor)</span>
                      <span>{formatBRL(split.ticketNetAmountCents)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>
                        Taxa de Conveniência{" "}
                        {isMoovaPassMember && (
                          <span className="text-violet-400 text-xs font-bold">
                            ({gpsFeeExempt ? "Isento GPS 300m" : "Isento Moova Pass"})
                          </span>
                        )}
                      </span>
                      <span>{formatBRL(split.platformFeeAmountCents)}</span>
                    </div>
                    {!isMoovaPassMember && split.platformFeeAmountCents > 0 && (
                      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-amber-200">
                          Com <strong>Moova Pass Black</strong> você economizaria{" "}
                          <strong>{formatBRL(split.platformFeeAmountCents)}</strong> nesta compra.
                        </span>
                        <Link
                          href="/moova-pass"
                          className="text-amber-300 font-bold underline shrink-0 hover:text-amber-200"
                        >
                          Ver plano
                        </Link>
                      </div>
                    )}
                    {split.refundableFeeCents > 0 && (
                      <div className="flex justify-between text-emerald-300">
                        <span>Ingresso Reembolsável (+{REFUNDABLE_TICKET_FEE_PERCENT}%)</span>
                        <span>+{formatBRL(split.refundableFeeCents)}</span>
                      </div>
                    )}
                    {split.cashlessPreloadCents > 0 && (
                      <div className="flex justify-between text-violet-300">
                        <span>Pré-carga Cashless (Bar)</span>
                        <span>+{formatBRL(split.cashlessPreloadCents)}</span>
                      </div>
                    )}
                    {split.barPresaleCents > 0 && (
                      <div className="flex justify-between text-lime-300">
                        <span>Bar Antecipado com Desconto</span>
                        <span>+{formatBRL(split.barPresaleCents)}</span>
                      </div>
                    )}
                    {split.parkingAddonCents > 0 && (
                      <div className="flex justify-between text-amber-300">
                        <span>
                          {selectedParking
                            ? selectedParking.label
                            : `Estacionamento (${parkingQty}x)`}
                        </span>
                        <span>+{formatBRL(split.parkingAddonCents)}</span>
                      </div>
                    )}
                    {split.cashbackUsedCents > 0 && (
                      <div className="flex justify-between text-lime-300">
                        <span>Desconto Moovs</span>
                        <span>-{formatBRL(split.cashbackUsedCents)}</span>
                      </div>
                    )}
                    {split.couponDiscountCents > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Cupom MOOVA10</span>
                        <span>-{formatBRL(split.couponDiscountCents)}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-white/10 flex justify-between text-base font-black">
                      <span>Total no Checkout</span>
                      <span className="text-white">
                        <NumberFlow
                          value={(split.totalGrossCents / 100) * CURRENCY_CONFIG[currency].rate}
                          format={{ style: "currency", currency }}
                          locales={CURRENCY_CONFIG[currency].locale}
                        />
                      </span>
                    </div>
                    <p className="text-[11px] text-lime-300 flex items-center gap-1 pt-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Você vai ganhar +{formatBRL(split.moovsEarnedCents)} em Moovs nesta compra!
                    </p>
                  </div>
                </div>
              ) : step === 2 ? (
                /* PASSO 2: TITULARES & GUEST CHECKOUT */
                <div className="space-y-4">
                  {/* Guest Checkout (Compra sem senha / estilo EasyTick) */}
                  <div className="rounded-2xl bg-sky-500/10 border border-sky-500/25 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-black text-sky-300 flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5" />
                          Compra Rápida sem criar senha (Guest Checkout)
                        </p>
                        <p className="text-[11px] text-zinc-300 mt-0.5">
                          Receba seus ingressos direto no e-mail e WhatsApp sem cadastro longo.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={guestMode}
                        onChange={(e) => setGuestMode(e.target.checked)}
                        className="w-5 h-5 accent-sky-400 cursor-pointer shrink-0"
                      />
                    </div>
                    {guestMode && (
                      <div className="grid grid-cols-1 gap-2 pt-1">
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Seu nome completo"
                          className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-sky-400"
                        />
                        <input
                          type="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="E-mail para receber o ingresso (obrigatório)"
                          className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-sky-400"
                        />
                        <input
                          type="tel"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          placeholder="WhatsApp (opcional) — Ex: (61) 99999-0000"
                          className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-sky-400"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setHolders(
                          normalizedHolders.map((h) => ({
                            ...h,
                            holderName: event.activeUser.name,
                            holderCpf: "111.222.333-01",
                          }))
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-200 cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Preencher com meus dados
                    </button>

                    {event.goingFriends.slice(1, 3).map((friend) => (
                      <button
                        key={friend.name}
                        type="button"
                        onClick={() => {
                          const next = [...normalizedHolders];
                          if (next[next.length - 1]) {
                            next[next.length - 1] = {
                              ...next[next.length - 1],
                              holderName: friend.name,
                              holderCpf: friend.cpf,
                            };
                            setHolders(next);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 hover:border-violet-400 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-fuchsia-400" />+ {friend.name.split(" ")[0]} (Squad)
                      </button>
                    ))}
                  </div>

                  {normalizedHolders.map((h, idx) => (
                    <div
                      key={`${h.tierId}-${idx}`}
                      className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3"
                    >
                      <p className="text-xs font-bold text-violet-300">
                        Ingresso #{idx + 1} — {h.tierName}
                      </p>
                      <input
                        type="text"
                        value={h.holderName}
                        onChange={(e) => {
                          const next = [...normalizedHolders];
                          next[idx] = { ...next[idx], holderName: e.target.value };
                          setHolders(next);
                        }}
                        placeholder="Nome completo do titular"
                        className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                      />
                      <input
                        type="text"
                        value={h.holderCpf}
                        onChange={(e) => {
                          const next = [...normalizedHolders];
                          next[idx] = { ...next[idx], holderCpf: e.target.value };
                          setHolders(next);
                        }}
                        placeholder="CPF (000.000.000-00)"
                        className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                /* PASSO 3: PAGAMENTO MULTI-GATEWAY, PIX WEBHOOK & ATÉ 3 CARTÕES */
                <div className="space-y-4">
                  {/* Seletor de API / Gateway */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-zinc-400">
                      Gateway de Pagamento (API com Split)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_GATEWAYS.map((gw) => (
                        <button
                          key={gw.id}
                          type="button"
                          onClick={() => setGatewayProvider(gw.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            gatewayProvider === gw.id
                              ? "bg-violet-600/20 border-violet-500 text-white"
                              : "bg-white/5 border-white/10 text-zinc-400"
                          }`}
                        >
                          <p className="text-xs font-bold">{gw.name}</p>
                          <p className="text-[10px] opacity-70 truncate">
                            {gw.badge}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PIX ou Até 3 Cartões */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("PIX")}
                      className={`p-4 rounded-2xl border text-left space-y-1.5 cursor-pointer transition-all ${
                        paymentMethod === "PIX"
                          ? "bg-lime-400/15 border-lime-400 text-lime-200"
                          : "bg-white/5 border-white/10 text-zinc-400"
                      }`}
                    >
                      <QrCode className="w-5 h-5" />
                      <p className="font-bold text-sm">Pix + Webhook</p>
                      <p className="text-[11px] opacity-75">Confirmação instantânea</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("CREDIT_CARD")}
                      className={`p-4 rounded-2xl border text-left space-y-1.5 cursor-pointer transition-all ${
                        paymentMethod === "CREDIT_CARD"
                          ? "bg-violet-600/20 border-violet-500 text-violet-200"
                          : "bg-white/5 border-white/10 text-zinc-400"
                      }`}
                    >
                      <CreditCard className="w-5 h-5" />
                      <p className="font-bold text-sm">Até 3 Cartões</p>
                      <p className="text-[11px] opacity-75">Divida o valor como quiser</p>
                    </button>
                  </div>

                  {/* Seletor de 1, 2 ou 3 cartões */}
                  {paymentMethod === "CREDIT_CARD" && (
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-300">
                          Quantos cartões deseja usar?
                        </span>
                        <div className="flex gap-1.5">
                          {([1, 2, 3] as const).map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setCardCount(n)}
                              className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                                cardCount === n
                                  ? "bg-violet-600 text-white"
                                  : "bg-white/10 text-zinc-400"
                              }`}
                            >
                              {n} {n === 1 ? "cartão" : "cartões"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {buildMultiCards().map((c) => (
                          <div
                            key={c.cardIndex}
                            className="flex items-center justify-between rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2 text-xs"
                          >
                            <span className="text-zinc-300 font-semibold">
                              Cartão {c.cardIndex} • {c.brand} •••• {c.last4}
                            </span>
                            <span className="font-black text-lime-300">
                              {formatBRL(c.amountCents)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-2 text-xs">
                    <p className="font-bold text-zinc-300">
                      Resumo do Split Automático ({gatewayProvider})
                    </p>
                    <div className="flex justify-between text-zinc-400">
                      <span>Produtor ({event.orgGatewayRecipientId})</span>
                      <span className="font-bold text-white">
                        {formatBRL(split.producerSplitCents)}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Moova (Intermediação)</span>
                      <span className="font-bold text-white">
                        {formatBRL(split.platformSplitCents)}
                      </span>
                    </div>
                  </div>
                  {checkoutError && (
                    <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 font-semibold">
                      {checkoutError}
                    </div>
                  )}

                  <p className="text-[11px] text-zinc-400 leading-relaxed text-center">
                    Ao finalizar, você concorda com os{" "}
                    <Link href="/legal/termos-de-uso" className="text-violet-400 underline">
                      Termos de Uso
                    </Link>{" "}
                    e a{" "}
                    <Link href="/legal/politica-de-privacidade" className="text-violet-400 underline">
                      Política de Privacidade
                    </Link>{" "}
                    da MOOVA.
                  </p>
                </div>
              )}
            </div>

            {/* Footer com Ações */}
            {!orderResult && (
              <div className="p-5 border-t border-white/10 flex items-center gap-3">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                    className="px-4 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Voltar
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                    className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Continuar ({formatBRL(split.totalGrossCents)})
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex-1 space-y-1.5">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleConfirmOrder}
                      className="w-full py-3.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isPending
                        ? "Confirmando pedido..."
                        : `Finalizar ${paymentMethod === "PIX" ? "via Pix" : "no Cartão"} • ${formatBRL(split.totalGrossCents)}`}
                    </button>
                    <p className="text-[10px] text-center text-zinc-400">
                      QR Code antifraude liberado na hora • Pagamento criptografado
                    </p>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
