"use client";

import { useState, useEffect, useTransition } from "react";
import QRCode from "qrcode";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,Coins,
  QrCode,
  Send,
  RefreshCw,
  Calendar,
  MapPin,
  ShieldCheck,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Utensils,
  Plus,
  ReceiptText,
  ArrowDownToLine,
  Smartphone,
  Nfc,
  Download,
  Beer,
  Armchair,
} from "lucide-react";
import type { WalletPageData, WalletTicketDTO } from "@/lib/wallet-squad-data";
import { USER_AREA_I18N, useMoovaLang } from "@/lib/i18n";
import {
  transferTicketAction,
  listTicketResaleAction,
  requestTicketRefundAction,
  type TicketCancellationResolution,
} from "@/app/actions/wallet-actions";
import {
  CANCELLATION_MOOVS_BONUS_PERCENT,
  evaluateTicketCancellation,
} from "@moova/shared-types";
import { WalletDayOfEventPanels } from "./WalletDayOfEventPanels";
import {
  MoovaTicketStubModal,
  type TicketForensicLog,
} from "./MoovaTicketStubModal";
import { SecureTicketTransferModal } from "./SecureTicketTransferModal";
import { NoPhoneFacialCheckinModal } from "./NoPhoneFacialCheckinModal";
import {
  OfficialResaleModal,
  type ResaleListingInfo,
} from "./OfficialResaleModal";
import { MarkedSeatModal } from "./MarkedSeatModal";
import { MoovaCard3D } from "./MoovaCard3D";

/**
 * Gera um código TOTP determinístico de 6 dígitos renovado a cada 15 segundos
 * a partir do totpSecret do ingresso + bucket de tempo.
 */
function computeTotp15s(secret: string, nowMs: number) {
  const bucket = Math.floor(nowMs / 15000);
  const secondsLeft = 15 - Math.floor((nowMs % 15000) / 1000);
  let hash = 2166136261;
  const input = `${secret}:${bucket}`;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = String(Math.abs(hash) % 1000000).padStart(6, "0");
  return { code, secondsLeft, bucket };
}

/**
 * Renderiza uma matriz QR vetorial determinística baseada no payload TOTP atual.
 */
function DynamicQrSvg({ payload }: { payload: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 360,
      color: { dark: "#0A0A0C", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [payload]);

  if (!dataUrl) {
    return (
      <div className="w-48 h-48 rounded-xl bg-white p-2.5 flex items-center justify-center text-xs font-bold text-zinc-400">
        Gerando QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code ${payload}`}
      className="w-48 h-48 rounded-xl bg-white p-1.5 object-contain"
    />
  );
}

export function WalletClient({
  data,
  mode = "WALLET",
}: {
  data: WalletPageData;
  mode?: "WALLET" | "TICKETS";
}) {
  const isTicketsPage = mode === "TICKETS";
  const [globalTheme, setGlobalTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "dark" || saved === "light") {
        setGlobalTheme(saved);
      }
    } catch {
      // WebView restrito
    }
    function onThemeChange(e: Event) {
      const next = (e as CustomEvent<"light" | "dark">).detail;
      if (next === "light" || next === "dark") {
        setGlobalTheme(next);
      }
    }
    window.addEventListener("moova-theme-change", onThemeChange);
    return () => window.removeEventListener("moova-theme-change", onThemeChange);
  }, []);

  const isLight = globalTheme === "light";
  const activeLang = useMoovaLang();
  const ut = USER_AREA_I18N[activeLang];
  const [tickets, setTickets] = useState<WalletTicketDTO[]>(data.tickets);
  const [ticketFilter, setTicketFilter] = useState<"ALL" | "ACTIVE" | "RESALE" | "REFUNDED">("ALL");
  const [ticketSearch, setTicketSearch] = useState("");
  const [activeQrTicket, setActiveQrTicket] = useState<WalletTicketDTO | null>(null);
  const [transferTicket, setTransferTicket] = useState<WalletTicketDTO | null>(null);
  const [cancelTicket, setCancelTicket] = useState<WalletTicketDTO | null>(null);
  const [noPhoneTicket, setNoPhoneTicket] = useState<WalletTicketDTO | null>(null);
  const [resaleModalTicket, setResaleModalTicket] = useState<WalletTicketDTO | null>(null);
  const [markedSeatTicket, setMarkedSeatTicket] = useState<WalletTicketDTO | null>(null);
  const [resaleListings, setResaleListings] = useState<
    Record<string, ResaleListingInfo>
  >({});
  const [forensicLogsByTicket, setForensicLogsByTicket] = useState<
    Record<string, TicketForensicLog>
  >({});
  const [virtualCardOpen, setVirtualCardOpen] = useState(false);
  const [expressGateMode, setExpressGateMode] = useState(false);
  const [cashlessRefundOpen, setCashlessRefundOpen] = useState(false);
  const [refundPixKey, setRefundPixKey] = useState("");
  const [refundLoading, setRefundLoading] = useState(false);
  const [transferEmail, setTransferEmail] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isPending, startTransition] = useTransition();
  const [cashlessCents, setCashlessCents] = useState(3500); // R$ 35,00 recarga em Reais
  const [moovsCents, setMoovsCents] = useState(
    data.activeUser.moovsBalanceCents
  );
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpAmountCents, setTopUpAmountCents] = useState(5000);
  const [topUpMethod, setTopUpMethod] = useState<"PIX" | "APPLE_PAY" | "CARD">("PIX");
  const [nfcLoading, setNfcLoading] = useState(false);
  const [nfcPassModal, setNfcPassModal] = useState<{
    provider: "apple" | "google";
    nfcProtocol: string;
    nfcUid: string;
    serialNumber: string;
    signingMode: string;
    manifestFileName: string;
    setupHint: string;
    title: string;
    payload: Record<string, unknown>;
  } | null>(null);

  async function handleGenerateWalletPass(
    provider: "apple" | "google",
    ticket?: WalletTicketDTO
  ) {
    setNfcLoading(true);
    try {
      const res = await fetch("/api/wallet-pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          passType: ticket ? "EVENT_TICKET" : "MOOVA_PASS_CASHLESS",
          userId: data.activeUser.id,
          holderName: ticket ? ticket.holderName : data.activeUser.name,
          holderEmail: data.activeUser.email,
          passTier: data.activeUser.passTier,
          cashlessBalanceCents: cashlessCents,
          moovsBalanceCents: moovsCents,
          ticketId: ticket?.id,
          eventTitle: ticket?.eventTitle,
          venueName: ticket?.venueName,
          tierName: ticket?.tierName,
          startAt: ticket?.startAt,
          totpSecret: ticket?.totpSecret,
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setNfcPassModal({
          provider: json.provider,
          nfcProtocol: json.nfcProtocol,
          nfcUid: json.nfcUid,
          serialNumber: json.serialNumber,
          signingMode: json.signingMode,
          manifestFileName: json.manifestFileName,
          setupHint: json.setupHint,
          title: ticket
            ? `Ingresso NFC — ${ticket.eventTitle}`
            : `Cartão MOOVA Pass & Cashless NFC`,
          payload: json.payload,
        });
      } else {
        setFeedback(json.error ?? "Erro ao gerar cartão Wallet NFC.");
      }
    } catch {
      setFeedback("Não foi possível gerar o passe NFC agora.");
    } finally {
      setNfcLoading(false);
    }
  }

  function handleDownloadNfcManifest() {
    if (!nfcPassModal) return;
    const blob = new Blob([JSON.stringify(nfcPassModal.payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nfcPassModal.manifestFileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleConfirmTopUp() {
    setCashlessCents((b) => b + topUpAmountCents);
    setFeedback(
      `Recarga Cashless de ${formatBRL(topUpAmountCents)} adicionada com sucesso via ${
        topUpMethod === "PIX"
          ? "PIX"
          : topUpMethod === "APPLE_PAY"
            ? "Apple Pay"
            : "Cartão"
      }! Disponível para ingressos, bar, merch, restaurantes e fotos.`
    );
    setTopUpOpen(false);
  }

  function handleConvertCashlessToMoovs() {
    if (cashlessCents <= 0) return;
    const bonusCents = Math.round(cashlessCents * 0.1);
    const totalAddedMoovs = cashlessCents + bonusCents;
    setMoovsCents((m) => m + totalAddedMoovs);
    setCashlessCents(0);
    setFeedback(
      `Conversão concluída! Você recebeu ${formatBRL(totalAddedMoovs)} em Moovs (+${formatBRL(bonusCents)} de bônus de 10%) para usar em descontos na plataforma.`
    );
  }

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Cache local 100% offline dos ingressos e totpSecret para abrir sem sinal 4G/5G na portaria
  useEffect(() => {
    try {
      if (tickets.length > 0) {
        window.localStorage.setItem(
          "moova_wallet_offline_tickets_v1",
          JSON.stringify(tickets)
        );
      } else {
        const cached = window.localStorage.getItem(
          "moova_wallet_offline_tickets_v1"
        );
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTickets(parsed);
          }
        }
      }
    } catch {
      // ignora erro de storage
    }
  }, [tickets]);

  async function handleCashlessRefund(mode: "PIX_REFUND" | "CONVERT_MOOVS_BONUS") {
    if (cashlessCents <= 0) return;
    setRefundLoading(true);
    try {
      const res = await fetch("/api/cashless-refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: data.activeUser.id,
          amountCents: cashlessCents,
          pixKey: refundPixKey.trim() || undefined,
          mode,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        if (mode === "CONVERT_MOOVS_BONUS") {
          setMoovsCents((m) => m + (json.creditedCents ?? cashlessCents));
          setFeedback(
            `Conversão concluída! +${formatBRL(json.creditedCents ?? cashlessCents)} em Moovs (+10% bônus) • Protocolo ${json.protocol}`
          );
        } else {
          setFeedback(
            `Estorno Pix de ${formatBRL(json.amountCents ?? cashlessCents)} solicitado! Protocolo ${json.protocol} • ${json.estimatedEta}.`
          );
        }
        setCashlessCents(0);
        setCashlessRefundOpen(false);
        setRefundPixKey("");
      } else {
        setFeedback(json.error || "Não foi possível concluir a devolução.");
      }
    } finally {
      setRefundLoading(false);
    }
  }

  const formatBRL = (cents: number) =>
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  function handleTransfer() {
    if (!transferTicket) return;
    startTransition(async () => {
      const res = await transferTicketAction(
        transferTicket.id,
        data.activeUser.id,
        transferEmail
      );
      if (res.ok) {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === transferTicket.id ? { ...t, status: "TRANSFERRED" } : t
          )
        );
        setFeedback(res.message);
        setTransferTicket(null);
        setTransferEmail("");
      }
    });
  }

  function handleResale(ticket: WalletTicketDTO) {
    setResaleModalTicket(ticket);
  }

  function handleConfirmResale(
    ticket: WalletTicketDTO,
    listing: ResaleListingInfo
  ) {
    setResaleListings((prev) => ({ ...prev, [ticket.id]: listing }));
    setTickets((prev) =>
      prev.map((t) => (t.id === ticket.id ? { ...t, status: "RESALE" } : t))
    );
    setResaleModalTicket(null);
    startTransition(async () => {
      await listTicketResaleAction(
        ticket.id,
        data.activeUser.id,
        listing.priceCents
      ).catch(() => null);
    });
    setFeedback(
      `Ingresso listado por ${formatBRL(listing.priceCents)} (${
        listing.payoutMode === "MOOVS_BONUS"
          ? `recebe ${formatBRL(listing.netReceiveCents)} em Moovs`
          : `recebe ${formatBRL(listing.netReceiveCents)} via Pix`
      }). QR Code pausado até venda ou cancelamento.`
    );
  }

  function handleRequestRefund(
    ticket: WalletTicketDTO,
    resolutionMode: TicketCancellationResolution
  ) {
    startTransition(async () => {
      const res = await requestTicketRefundAction(
        ticket.id,
        data.activeUser.id,
        resolutionMode,
        ticket.priceCents
      );
      if (res.ok) {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticket.id ? { ...t, status: "REFUNDED" } : t
          )
        );
        if (resolutionMode === "MOOVS_BONUS" && res.creditedMoovsCents > 0) {
          setMoovsCents((m) => m + res.creditedMoovsCents);
        }
        setCancelTicket(null);
      }
      setFeedback(res.message);
    });
  }

  const cancelEval = cancelTicket
    ? evaluateTicketCancellation({
        ticketPriceCents: cancelTicket.priceCents,
        eventStartAtIso: cancelTicket.startAt,
        isRefundableInsurance: cancelTicket.isRefundable,
        nowMs,
      })
    : null;

  const virtualPayTotp = computeTotp15s(
    `MOOVA-PAY-${data.activeUser.id}`,
    nowMs
  );

  const activeTicketsCount = tickets.filter((t) => t.status === "ACTIVE").length;
  const filteredTickets = tickets.filter((t) => {
    if (ticketFilter !== "ALL" && t.status !== ticketFilter) return false;
    if (ticketSearch.trim()) {
      const q = ticketSearch.toLowerCase();
      return (
        t.eventTitle.toLowerCase().includes(q) ||
        t.venueName.toLowerCase().includes(q) ||
        t.tierName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const qrTotp = activeQrTicket
    ? computeTotp15s(activeQrTicket.totpSecret, nowMs)
    : null;

  return (
    <div
      className={`min-h-screen pb-20 transition-colors duration-300 ${
        isLight ? "bg-[#FAF9F6] text-[#141416]" : "bg-[#0A0A0C] text-[#FAFAFC]"
      }`}
    >
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
          isLight
            ? "bg-[#FAF9F6]/90 border-[#E7E5E0]"
            : "bg-[#0A0A0C]/85 border-white/10"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 text-xs font-bold ${
              isLight ? "text-zinc-600 hover:text-zinc-950" : "text-zinc-300 hover:text-white"
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> {ut.backHome}
          </Link>

          {/* Navegação dedicada: Meus Ingressos vs Moova Wallet */}
          <div
            className={`flex items-center gap-1.5 rounded-full p-1 border ${
              isLight
                ? "bg-white border-[#E7E5E0]"
                : "bg-white/5 border-white/10"
            }`}
          >
            <Link
              href="/ingressos"
              className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-all ${
                isTicketsPage
                  ? "bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] shadow-sm"
                  : isLight
                    ? "text-zinc-600 hover:text-zinc-950"
                    : "text-zinc-300 hover:text-white"
              }`}
            >
              Meus Ingressos ({activeTicketsCount})
            </Link>
            <Link
              href="/wallet"
              className={`px-3.5 py-1.5 rounded-full text-xs font-black transition-all ${
                !isTicketsPage
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm"
                  : isLight
                    ? "text-zinc-600 hover:text-zinc-950"
                    : "text-zinc-300 hover:text-white"
              }`}
            >
              Carteira & Moova Pay
            </Link>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/squads"
              className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                isLight
                  ? "bg-white hover:bg-zinc-100 border-[#E7E5E0] text-zinc-800"
                  : "bg-white/5 hover:bg-white/10 border-white/10"
              }`}
            >
              {ut.wallet.mySquad}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
        {feedback && (
          <div
            className={`rounded-2xl border px-4 py-3 text-sm font-semibold flex items-center justify-between ${
              isLight
                ? "bg-[#b15edb]/12 border-[#b15edb]/40 text-[#5b2180]"
                : "bg-[#b15edb]/15 border-[#ebcb7f]/35 text-[#ebcb7f]"
            }`}
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 1. CARTÃO DIGITAL 3D PERSONALIZÁVEL (SOMENTE NA ROTA /wallet) */}
        {!isTicketsPage && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <MoovaCard3D
              userName={data.activeUser.name}
              userEmail={data.activeUser.email}
              passTier={data.activeUser.passTier}
              cashlessCents={cashlessCents}
              moovsCents={moovsCents}
              isLight={isLight}
            />

            {cashlessCents > 0 && (
              <div
                className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                  isLight
                    ? "bg-white border-[#b15edb]/35 text-[#141416] shadow-sm"
                    : "bg-[#141418] border-[#ebcb7f]/35 text-white"
                }`}
              >
                <p className="text-xs leading-snug max-w-md">
                  Sobraram <strong>{formatBRL(cashlessCents)}</strong> no seu
                  Cashless! Use em restaurantes parceiros, no próximo ingresso
                  ou ganhe{" "}
                  <strong className={isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"}>
                    +10%
                  </strong>{" "}
                  convertendo em Moovs.
                </p>
                <button
                  type="button"
                  onClick={handleConvertCashlessToMoovs}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] hover:opacity-90 text-[#0A0A0C] text-[11px] font-black cursor-pointer shrink-0 transition-opacity"
                >
                  Converter em Moovs (+10%)
                </button>
              </div>
            )}

            {/* Apple / Google Wallet NFC */}
            <div
              className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 ${
                isLight
                  ? "bg-white border-[#E7E5E0] text-[#141416]"
                  : "bg-[#141418] border-white/10 text-zinc-200"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Nfc className={`w-4 h-4 shrink-0 ${isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"}`} />
                <span>Aproxime na catraca, bar e estacionamento via NFC:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={nfcLoading}
                  onClick={() => handleGenerateWalletPass("apple")}
                  className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-white/15 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Smartphone className="w-3.5 h-3.5" /> Apple Wallet (NFC)
                </button>
                <button
                  type="button"
                  disabled={nfcLoading}
                  onClick={() => handleGenerateWalletPass("google")}
                  className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-white/15 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Nfc className="w-3.5 h-3.5 text-[#ebcb7f]" /> Google Wallet (NFC)
                </button>
              </div>
            </div>
          </div>

          {/* Ações Rápidas da Carteira (Arranjo Fechado + Solicitação de Devolução) */}
          <div
            className={`lg:col-span-5 rounded-[2rem] border p-6 flex flex-col justify-between gap-4 ${
              isLight
                ? "bg-white border-[#E7E5E0] text-[#141416] shadow-sm"
                : "bg-[#141418] border-white/10 text-white"
            }`}
          >
            <div>
              <h2 className="font-bold text-base">{ut.wallet.cashlessTitle}</h2>
              <p className={`text-xs mt-0.5 ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                {ut.wallet.cashlessSub}
              </p>
              <div className="grid grid-cols-3 gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => setTopUpOpen(true)}
                  className={`rounded-2xl border p-3 text-left space-y-2 cursor-pointer transition-colors ${
                    isLight
                      ? "bg-[#FAF9F6] hover:bg-zinc-100 border-[#E7E5E0] text-[#141416]"
                      : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                  }`}
                >
                  <Plus className={`w-4 h-4 ${isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"}`} />
                  <p className="text-[11px] font-bold leading-tight">
                    Adicionar Saldo
                  </p>
                </button>
                <a
                  href="#extrato-moovs"
                  className={`rounded-2xl border p-3 text-left space-y-2 transition-colors ${
                    isLight
                      ? "bg-[#FAF9F6] hover:bg-zinc-100 border-[#E7E5E0] text-[#141416]"
                      : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                  }`}
                >
                  <ReceiptText className={`w-4 h-4 ${isLight ? "text-[#7e2cb0]" : "text-violet-300"}`} />
                  <p className="text-[11px] font-bold leading-tight">
                    Extrato Segregado
                  </p>
                </a>
                <button
                  type="button"
                  onClick={() => setCashlessRefundOpen(true)}
                  className={`rounded-2xl border p-3 text-left space-y-2 cursor-pointer transition-colors ${
                    isLight
                      ? "bg-[#FAF9F6] hover:bg-zinc-100 border-[#E7E5E0] text-[#141416]"
                      : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                  }`}
                >
                  <ArrowDownToLine className={`w-4 h-4 ${isLight ? "text-amber-700" : "text-amber-300"}`} />
                  <p className="text-[11px] font-bold leading-tight">
                    Solicitar Devolução
                  </p>
                </button>
              </div>
              <p className="text-[10.5px] text-zinc-500 mt-3 leading-relaxed">
                Arranjo fechado MOOVA: Moovs não são sacáveis. Devolução de
                recarga Cashless não utilizada pode ser solicitada ao{" "}
                <Link href="/legal/termos" className="underline hover:text-zinc-300">
                  suporte (mesmo CPF)
                </Link>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVirtualCardOpen(true)}
              className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <QrCode className="w-4 h-4" /> Cartão Moova Virtual (QR 15s)
            </button>
          </div>
        </section>
        )}

        {/* ATALHO RÁPIDO NA /wallet PARA /ingressos */}
        {!isTicketsPage && (
          <section
            className={`rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
              isLight
                ? "bg-gradient-to-r from-[#b15edb]/10 via-white to-[#ebcb7f]/15 border-[#b15edb]/30 text-[#141416] shadow-sm"
                : "bg-gradient-to-r from-[#b15edb]/20 via-[#141418] to-[#ebcb7f]/15 border-[#b15edb]/35"
            }`}
          >
            <div className="space-y-1">
              <p
                className={`text-xs font-black uppercase tracking-wider ${
                  isLight ? "text-[#9239bd]" : "text-[#ebcb7f]"
                }`}
              >
                Acesso Rápido na Portaria
              </p>
              <h2 className="text-lg font-black">
                Você tem {activeTicketsCount}{" "}
                {activeTicketsCount === 1 ? "ingresso ativo" : "ingressos ativos"}
              </h2>
              <p className={`text-xs ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                QR Code TOTP 15s, Modo Catraca Expressa, fichas do bar pré-venda e estacionamento agora ficam organizados em uma tela exclusiva.
              </p>
            </div>
            <Link
              href="/ingressos"
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] hover:opacity-90 text-[#0A0A0C] font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-opacity"
            >
              <QrCode className="w-4 h-4" /> Abrir Meus Ingressos →
            </Link>
          </section>
        )}

        {/* 2. MEUS INGRESSOS (SOMENTE NA ROTA /ingressos) */}
        {isTicketsPage && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest ${
                  isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"
                }`}
              >
                <QrCode className={`w-3.5 h-3.5 ${isLight ? "text-[#7e2cb0]" : "text-[#b15edb]"}`} /> Portaria &amp; Dia do Evento
              </span>
              <h1 className="text-3xl font-black mt-1">Meus Eventos</h1>
              <p className={`text-xs mt-0.5 ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                Todos os seus ingressos, QR Codes TOTP offline, fichas do bar e passes de estacionamento em um só lugar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                placeholder="Buscar evento ou local..."
                className={`px-3.5 py-2 rounded-xl border text-xs outline-none focus:border-[#b15edb] w-52 ${
                  isLight
                    ? "bg-white border-[#E7E5E0] text-[#141416] placeholder:text-zinc-400"
                    : "bg-[#141418] border-white/15 text-white placeholder:text-zinc-500"
                }`}
              />
              <div
                className={`flex items-center gap-1 border rounded-xl p-1 ${
                  isLight
                    ? "bg-white border-[#E7E5E0]"
                    : "bg-[#141418] border-white/10"
                }`}
              >
                {(
                  [
                    { id: "ALL", label: "Todos" },
                    { id: "ACTIVE", label: "Ativos" },
                    { id: "RESALE", label: "Revenda" },
                    { id: "REFUNDED", label: "Cancelados" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTicketFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                      ticketFilter === f.id
                        ? isLight
                          ? "bg-[#141416] text-white"
                          : "bg-white text-zinc-950"
                        : isLight
                          ? "text-zinc-500 hover:text-zinc-950"
                          : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="rounded-3xl bg-[#141418] border border-white/10 p-10 text-center space-y-2">
              <p className="font-bold text-sm text-white">
                Nenhum ingresso encontrado para este filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTicketFilter("ALL");
                  setTicketSearch("");
                }}
                className="text-xs font-bold text-[#ebcb7f] underline cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTickets.map((ticket) => {
              const isActive = ticket.status === "ACTIVE";
              return (
                <motion.div
                  key={ticket.id}
                  whileHover={{ y: -4 }}
                  className={`rounded-3xl border hover:border-[#b15edb]/60 p-6 space-y-4 transition-colors ${
                    isLight
                      ? "bg-white border-[#E7E5E0] text-[#141416] shadow-md"
                      : "bg-gradient-to-br from-[#181820] to-[#111116] border-white/10 shadow-xl"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <span
                          className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                            isActive
                              ? isLight
                                ? "bg-[#b15edb]/15 text-[#7e2cb0] border-[#b15edb]/35"
                                : "bg-[#b15edb]/20 text-[#ebcb7f] border-[#b15edb]/40"
                              : ticket.status === "RESALE"
                                ? isLight
                                  ? "bg-amber-100 text-amber-800 border-amber-300"
                                  : "bg-amber-400/15 text-amber-300 border-amber-400/30"
                                : ticket.status === "REFUNDED"
                                  ? isLight
                                    ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                    : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                  : isLight
                                    ? "bg-zinc-200 text-zinc-700 border-zinc-300"
                                    : "bg-zinc-700 text-zinc-300 border-zinc-600"
                          }`}
                        >
                          {ticket.status === "ACTIVE"
                            ? "ATIVO"
                            : ticket.status === "RESALE"
                              ? "REVENDA"
                              : ticket.status === "REFUNDED"
                                ? "CANCELADO"
                                : ticket.status === "USED"
                                  ? "VALIDADO"
                                  : ticket.status === "TRANSFERRED"
                                    ? "TRANSFERIDO"
                                    : ticket.status}
                        </span>
                        {ticket.isRefundable && (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                              isLight
                                ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" /> Reembolsável
                          </span>
                        )}
                      </div>
                      <h3 className="font-black text-lg leading-snug">
                        {ticket.eventTitle}
                      </h3>
                      <p
                        className={`text-xs font-semibold mt-0.5 ${
                          isLight ? "text-[#7e2cb0]" : "text-violet-300"
                        }`}
                      >
                        {ticket.tierName}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      {isActive &&
                        !ticket.eventTitle.toLowerCase().includes("auto da compadecida") &&
                        !ticket.venueName.toLowerCase().includes("teatro") && (
                          <Link
                            href={`/bar/${ticket.eventSlug}`}
                            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-black whitespace-nowrap transition-colors ${
                              isLight
                                ? "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"
                                : "bg-amber-400/15 hover:bg-amber-400/25 border-amber-400/35 text-[#ebcb7f]"
                            }`}
                          >
                            <Beer className="w-3.5 h-3.5" /> Bar Antecipado
                          </Link>
                        )}
                      {isActive &&
                        /(plateia|cadeira|lounge|mesa|camarote|frisa|poltrona|vip|reservad|balc[aã]o|espa[cç]o)/i.test(
                          ticket.tierName
                        ) && (
                          <button
                            type="button"
                            onClick={() => setMarkedSeatTicket(ticket)}
                            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-black whitespace-nowrap transition-colors cursor-pointer ${
                              isLight
                                ? "bg-violet-50 hover:bg-violet-100 border-violet-300 text-[#6b21a8]"
                                : "bg-[#b15edb]/20 hover:bg-[#b15edb]/30 border-[#b15edb]/45 text-[#ebcb7f]"
                            }`}
                          >
                            <Armchair className="w-3.5 h-3.5" /> Ver Lugar Marcado
                          </button>
                        )}
                    </div>
                  </div>

                  <div className={`space-y-1 text-xs ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                    <p className="flex items-center gap-1.5">
                      <Calendar className={`w-3.5 h-3.5 ${isLight ? "text-[#7e2cb0]" : "text-violet-400"}`} />
                      {new Date(ticket.startAt).toLocaleDateString(
                        activeLang === "en"
                          ? "en-US"
                          : activeLang === "es"
                            ? "es-ES"
                            : "pt-BR",
                        {
                          weekday: "short",
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: activeLang === "en",
                        }
                      )}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-fuchsia-400" />
                      {ticket.venueName}
                    </p>
                  </div>

                  {!isActive && ticket.status === "USED" && (
                    <div className="pt-3 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveQrTicket(ticket)}
                        className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" /> Ingresso Validado • Ver Log Forense
                      </button>
                    </div>
                  )}

                  {!isActive && ticket.status === "RESALE" && (() => {
                    const listing = resaleListings[ticket.id];
                    const listedPrice = listing?.priceCents ?? ticket.priceCents;
                    const payoutLabel =
                      listing?.payoutMode === "PIX"
                        ? `Pix • recebe ${formatBRL(listing.netReceiveCents)}`
                        : `Moovs +5% • recebe ${formatBRL(
                            listing?.netReceiveCents ?? Math.round(listedPrice * 1.05)
                          )}`;
                    return (
                      <div
                        className={`pt-3 border-t space-y-2.5 ${
                          isLight ? "border-[#E7E5E0]" : "border-white/10"
                        }`}
                      >
                        <div
                          className={`rounded-xl px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 border ${
                            isLight
                              ? "bg-amber-50/80 border-amber-200 text-amber-900"
                              : "bg-amber-500/10 border-amber-400/25 text-amber-200"
                          }`}
                        >
                          <span className="font-black">
                            Na Fila Oficial • {formatBRL(listedPrice)} (pos. #{listing?.queuePosition ?? 3})
                          </span>
                          <span className="font-semibold opacity-85">
                            {payoutLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          <button
                            type="button"
                            onClick={() => {
                              setTickets((prev) =>
                                prev.map((t) =>
                                  t.id === ticket.id ? { ...t, status: "ACTIVE" } : t
                                )
                              );
                              setFeedback("Revenda cancelada! Seu ingresso e QR Code voltaram ao status ATIVO.");
                            }}
                            className={`shrink-0 flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer border ${
                              isLight
                                ? "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800"
                                : "bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/35 text-amber-300"
                            }`}
                          >
                            <RefreshCw className="w-3 h-3" /> Cancelar Revenda
                          </button>
                          <button
                            type="button"
                            onClick={() => setResaleModalTicket(ticket)}
                            className={`shrink-0 py-2 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer border ${
                              isLight
                                ? "bg-violet-50 hover:bg-violet-100 border-violet-300 text-violet-800"
                                : "bg-violet-600/20 hover:bg-violet-600/30 border-violet-500/35 text-violet-200"
                            }`}
                          >
                            Ajustar Preço
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(
                                `https://moovatickets.com.br/eventos/${ticket.eventSlug}?revenda=${ticket.id}`
                              );
                              setFeedback("Link seguro de revenda copiado!");
                            }}
                            className={`shrink-0 py-2 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer border ${
                              isLight
                                ? "bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-800"
                                : "bg-white/10 hover:bg-white/15 border-white/10 text-white"
                            }`}
                          >
                            <Send className="w-3 h-3" /> Copiar Link
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  {isActive && (
                    <div
                      className={`pt-3 border-t flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                        isLight ? "border-[#E7E5E0]" : "border-white/10"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveQrTicket(ticket)}
                        className="shrink-0 py-2 px-2.5 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] hover:opacity-90 text-[#0A0A0C] font-black text-[11px] whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer transition-opacity"
                      >
                        <QrCode className="w-3.5 h-3.5" /> Ver Ingresso
                      </button>
                      <button
                        type="button"
                        disabled={nfcLoading}
                        onClick={() => handleGenerateWalletPass("apple", ticket)}
                        className={`shrink-0 py-2 px-2.5 rounded-xl border text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          isLight
                            ? "bg-violet-50 hover:bg-violet-100 border-violet-300 text-violet-800"
                            : "bg-violet-600/25 hover:bg-violet-600/40 border-violet-500/40 text-violet-200"
                        }`}
                        title="Adicionar ingresso na Wallet do celular com NFC"
                      >
                        <Nfc className="w-3.5 h-3.5" /> Wallet NFC
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransferTicket(ticket)}
                        className={`shrink-0 py-2 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer border transition-colors ${
                          isLight
                            ? "bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-800"
                            : "bg-white/10 hover:bg-white/15 border-white/10 text-zinc-100"
                        }`}
                      >
                        <Send className="w-3 h-3" /> Transferir
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleResale(ticket)}
                        className={`shrink-0 py-2 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer border transition-colors ${
                          isLight
                            ? "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-800"
                            : "bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/25 text-amber-300"
                        }`}
                      >
                        <RefreshCw className="w-3 h-3" /> Revender
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setCancelTicket(ticket)}
                        className={`shrink-0 py-2 px-2.5 rounded-xl border text-[11px] font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          isLight
                            ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800"
                            : "bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30 text-emerald-300"
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" /> Cancelar
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
          )}
        </section>
        )}

        {/* 2B. BAR ANTECIPADO (RETIRADA PARCIAL) & ESTACIONAMENTO OFICIAL (NA ROTA /ingressos) */}
        {isTicketsPage && <WalletDayOfEventPanels isLight={isLight} />}

        {/* ATALHO RÁPIDO NA /ingressos PARA /wallet */}
        {isTicketsPage && (
          <section
            className={`rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
              isLight
                ? "bg-gradient-to-r from-[#b15edb]/12 via-white to-[#ebcb7f]/18 border-[#b15edb]/35 text-[#141416] shadow-sm"
                : "bg-gradient-to-r from-violet-700/20 via-[#141418] to-fuchsia-600/20 border-violet-500/30"
            }`}
          >
            <div className="space-y-1">
              <p
                className={`text-xs font-black uppercase tracking-wider ${
                  isLight ? "text-[#7e2cb0]" : "text-violet-300"
                }`}
              >
                Saldo &amp; Pagamentos
              </p>
              <h2 className={`text-base font-black ${isLight ? "text-[#141416]" : "text-white"}`}>
                Saldo Cashless {formatBRL(cashlessCents)} • Moovs {formatBRL(moovsCents)}
              </h2>
              <p className={`text-xs ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                Recarregue via Pix, abra o Cartão Moova Virtual (QR 15s / NFC) ou veja seu extrato completo.
              </p>
            </div>
            <Link
              href="/wallet"
              className="px-5 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
            >
              <Coins className="w-4 h-4" /> Ir para Carteira &amp; Moova Pay →
            </Link>
          </section>
        )}

        {/* 3. RESERVAS & EXTRATO DE MOOVS (SOMENTE NA ROTA /wallet) */}
        {!isTicketsPage && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Reservas */}
          <div className="space-y-4">
            <h2 className="text-xl font-black">Reservas em Restaurantes</h2>
            <div className="space-y-3">
              {data.reservations.map((res) => (
                <div
                  key={res.id}
                  className="rounded-2xl bg-[#141418] border border-white/10 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-sm">{res.venueName}</p>
                    <p className="text-xs text-zinc-400">
                      {res.partySize} pessoas • {res.neighborhood ?? "Brasília"}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300">
                    {res.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Extrato Moovs */}
          <div id="extrato-moovs" className="space-y-4">
            <h2 className="text-xl font-black">Extrato de Moovs & Gastos</h2>
            <div className="rounded-2xl bg-[#141418] border border-white/10 divide-y divide-white/5">
              {data.ledger.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        item.type === "CREDIT"
                          ? "bg-lime-400/15 text-lime-300"
                          : "bg-rose-500/15 text-rose-400"
                      }`}
                    >
                      {item.type === "CREDIT" ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-xs">{item.source}</p>
                      <p className="text-[11px] text-zinc-400">
                        {new Date(item.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-black text-sm ${
                      item.type === "CREDIT" ? "text-lime-300" : "text-rose-400"
                    }`}
                  >
                    {item.type === "CREDIT" ? "+" : "-"}
                    {formatBRL(item.amountMoovs)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}
      </main>

      {/* MODAL BILHETE FÍSICO (CORES DO FLYER + CANHOTO DESTACÁVEL + LOG FORENSE) */}
      <MoovaTicketStubModal
        ticket={activeQrTicket}
        totp={qrTotp}
        initialForensicLog={
          activeQrTicket ? forensicLogsByTicket[activeQrTicket.id] ?? null : null
        }
        onClose={() => {
          setActiveQrTicket(null);
          setExpressGateMode(false);
        }}
        onValidated={(ticketId, log) => {
          setForensicLogsByTicket((prev) => ({ ...prev, [ticketId]: log }));
          setTickets((prev) =>
            prev.map((t) => (t.id === ticketId ? { ...t, status: "USED" } : t))
          );
        }}
        onOpenNoPhone={(t) => setNoPhoneTicket(t)}
      />

      {/* MODAL DE LUGAR MARCADO (LOUNGE / MESA / CADEIRA / CAMAROTE / PLATEIA) */}
      <MarkedSeatModal
        ticket={markedSeatTicket}
        onClose={() => setMarkedSeatTicket(null)}
      />

      {/* MODAL DE REVENDA OFICIAL (ANTI-CAMBISMO TETO 100%) */}
      <OfficialResaleModal
        ticket={resaleModalTicket}
        initialListing={
          resaleModalTicket ? resaleListings[resaleModalTicket.id] ?? null : null
        }
        onClose={() => setResaleModalTicket(null)}
        onConfirm={handleConfirmResale}
      />

      {/* MODAL CHECK-IN SEM CELULAR / BATERIA (CPF + DOCUMENTO + FACIAL FISCAL) */}
      <NoPhoneFacialCheckinModal
        open={Boolean(noPhoneTicket)}
        ticket={noPhoneTicket}
        onClose={() => setNoPhoneTicket(null)}
        onValidated={(ticketId, log) => {
          setForensicLogsByTicket((prev) => ({ ...prev, [ticketId]: log }));
          setTickets((prev) =>
            prev.map((t) => (t.id === ticketId ? { ...t, status: "USED" } : t))
          );
          setFeedback(
            "Check-in emergencial aprovado via CPF + Documento + Facial no aparelho do Fiscal!"
          );
        }}
      />

      {/* MODAL REEMBOLSO PIX 1-CLIQUE DE SALDO RESIDUAL CASHLESS */}
      <AnimatePresence>
        {cashlessRefundOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                    Saldo Residual Cashless
                  </p>
                  <h3 className="text-lg font-black text-white mt-0.5">
                    Devolução 1-Clique ({formatBRL(cashlessCents)})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCashlessRefundOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cashlessCents <= 0 ? (
                <p className="text-xs text-zinc-400">
                  Você não possui saldo Cashless residual disponível para devolução no momento.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-lime-400/15 border border-lime-400/40 p-4 space-y-2">
                    <p className="text-xs font-black text-lime-300">
                      Opção 1 (Na Hora) • Converter em Moovs +10% Bônus
                    </p>
                    <p className="text-[11px] text-zinc-300">
                      Receba{" "}
                      <strong className="text-white">
                        {formatBRL(cashlessCents + Math.round(cashlessCents * 0.1))}
                      </strong>{" "}
                      imediatamente para usar em novos shows, bar ou restaurantes.
                    </p>
                    <button
                      type="button"
                      disabled={refundLoading}
                      onClick={() => handleCashlessRefund("CONVERT_MOOVS_BONUS")}
                      className="w-full py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs cursor-pointer"
                    >
                      Converter agora (+10% bônus)
                    </button>
                  </div>

                  <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-2.5">
                    <p className="text-xs font-bold text-white">
                      Opção 2 • Estorno via Pix (mesmo CPF)
                    </p>
                    <input
                      type="text"
                      value={refundPixKey}
                      onChange={(e) => setRefundPixKey(e.target.value)}
                      placeholder="Informe sua chave Pix (CPF)"
                      className="w-full px-3 py-2 rounded-xl bg-[#141418] border border-white/10 text-xs text-white outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      disabled={refundLoading}
                      onClick={() => handleCashlessRefund("PIX_REFUND")}
                      className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                    >
                      Solicitar Pix de {formatBRL(cashlessCents)}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL ADICIONAR SALDO (RECARGA CASHLESS) */}
      <AnimatePresence>
        {topUpOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTopUpOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-white text-[#141416] p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Adicionar Saldo</h3>
                <button
                  type="button"
                  onClick={() => setTopUpOpen(false)}
                  className="p-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-zinc-500">
                  Valores sugeridos
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {[2000, 5000, 8000, 10000, 15000, 20000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTopUpAmountCents(val)}
                      className={`py-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                        topUpAmountCents === val
                          ? "bg-blue-600 text-white border-blue-600 shadow-md"
                          : "bg-zinc-50 text-zinc-900 border-zinc-200 hover:border-blue-400"
                      }`}
                    >
                      {formatBRL(val)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-zinc-500">
                  Forma de pagamento
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "PIX", label: "PIX" },
                      { id: "APPLE_PAY", label: "Apple Pay" },
                      { id: "CARD", label: "Cartão" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setTopUpMethod(m.id)}
                      className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        topUpMethod === m.id
                          ? "bg-[#141416] text-white border-[#141416]"
                          : "bg-white text-zinc-700 border-zinc-200"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirmTopUp}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Fazer Recarga • {formatBRL(topUpAmountCents)}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL TRANSFERÊNCIA SEGURA (E-MAIL + FACIAL DOS 2 ENVOLVIDOS + INVALIDA QR ANTERIOR) */}
      <SecureTicketTransferModal
        ticket={transferTicket}
        squadFriends={data.squadFriends}
        onClose={() => setTransferTicket(null)}
        onTransferComplete={({
          oldTicketId,
          newTicketId,
          newTotpSecret,
          recipientEmail,
          recipientName,
        }) => {
          setTickets((prev) =>
            prev.map((t) =>
              t.id === oldTicketId
                ? {
                    ...t,
                    id: newTicketId,
                    totpSecret: newTotpSecret,
                    holderName: recipientName,
                    status: "TRANSFERRED",
                  }
                : t
            )
          );
          transferTicketAction(oldTicketId, data.activeUser.id, recipientEmail).catch(
            () => {}
          );
          setFeedback(
            `Ingresso transferido para ${recipientEmail}! QR anterior invalidado e novo ID ${newTicketId} gerado.`
          );
        }}
      />

      {/* MODAL WALLET DO TELEFONE (APPLE WALLET / GOOGLE WALLET NFC) */}
      {/* MODAL CANCELAMENTO INTELIGENTE (MOOVS +5% VS. ESTORNO LEGAL CDC 7 DIAS) */}
      <AnimatePresence>
        {cancelTicket && cancelEval && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-black uppercase">
                    <ShieldCheck className="w-3 h-3" /> Cancelamento Inteligente
                  </span>
                  <h3 className="font-black text-lg text-white mt-1">
                    {cancelTicket.eventTitle}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {cancelTicket.tierName} • Valor nominal{" "}
                    <strong className="text-white">
                      {formatBRL(cancelEval.nominalAmountCents)}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelTicket(null)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-xs space-y-1">
                <p className="font-bold text-zinc-100">
                  {cancelEval.policyHeadline}
                </p>
                <p className="text-zinc-400 leading-relaxed">
                  {cancelEval.legalReason}
                </p>
              </div>

              {cancelEval.canConvertToMoovsWithBonus && (
                <div className="rounded-2xl bg-gradient-to-br from-lime-400/15 to-emerald-500/10 border border-lime-400/45 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-lime-300 inline-flex items-center gap-1.5">
                      RECOMENDADO • CAI NA HORA
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-lime-400 text-zinc-950 text-[10px] font-black">
                      +{CANCELLATION_MOOVS_BONUS_PERCENT}% BÔNUS
                    </span>
                  </div>
                  <div>
                    <p className="text-base font-black text-white">
                      Receber {formatBRL(cancelEval.moovsTotalCreditCents)} em Moovs
                    </p>
                    <p className="text-[11px] text-zinc-300 mt-0.5">
                      {formatBRL(cancelEval.nominalAmountCents)} +{" "}
                      <strong className="text-lime-300">
                        {formatBRL(cancelEval.moovsBonusCents)} de bônus
                      </strong>{" "}
                      liberados instantaneamente na Wallet para usar em qualquer show, bar ou restaurante.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleRequestRefund(cancelTicket, "MOOVS_BONUS")
                    }
                    className="w-full py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer disabled:opacity-60"
                  >
                    {isPending
                      ? "Creditando Moovs..."
                      : `Converter agora e ganhar +${formatBRL(cancelEval.moovsBonusCents)}`}
                  </button>
                </div>
              )}

              {cancelEval.canReceiveCashRefund ? (
                <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-zinc-200">
                    Ou prefiro estorno no meio de pagamento original (CDC Art. 49)
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Devolução de{" "}
                    <strong className="text-white">
                      {formatBRL(cancelEval.cashRefundAmountCents)}
                    </strong>{" "}
                    via PIX (até 24h) ou estorno na fatura do cartão conforme operadora.
                  </p>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      handleRequestRefund(cancelTicket, "CDC_ORIGINAL_PAYMENT")
                    }
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-200 text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    Solicitar estorno em dinheiro ({formatBRL(cancelEval.cashRefundAmountCents)})
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = cancelTicket;
                      setCancelTicket(null);
                      setTransferTicket(target);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold cursor-pointer"
                  >
                    Transferir Grátis
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = cancelTicket;
                      setCancelTicket(null);
                      handleResale(target);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 text-xs font-bold cursor-pointer"
                  >
                    Anunciar na Revenda
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL CARTÃO MOOVA VIRTUAL — DÉBITO INSTANTÂNEO COM QR DINÂMICO 15s + WALLET NFC */}
      <AnimatePresence>
        {virtualCardOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl bg-[#141418] border border-violet-500/40 p-6 text-center space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-200">
                  <Nfc className="w-3.5 h-3.5 text-lime-300" /> Cartão Moova Virtual
                </span>
                <button
                  type="button"
                  onClick={() => setVirtualCardOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-violet-700 via-fuchsia-800 to-zinc-950 border border-white/20 p-4 text-left space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black tracking-wider">MOOVA PAY</span>
                  <span className="text-[10px] font-mono text-lime-300">
                    RENOVA EM {virtualPayTotp.secondsLeft}s
                  </span>
                </div>
                <p className="text-xl font-black text-white">
                  {formatBRL(cashlessCents + moovsCents)}
                </p>
                <p className="text-[10px] text-violet-200">
                  Cashless {formatBRL(cashlessCents)} • Moovs {formatBRL(moovsCents)}
                </p>
              </div>

              <div className="flex flex-col items-center gap-2">
                <DynamicQrSvg
                  payload={`MOOVA-PAY:${data.activeUser.id}:${virtualPayTotp.code}:${virtualPayTotp.bucket}`}
                />
                <div className="w-48 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-lime-400 transition-all duration-1000"
                    style={{ width: `${(virtualPayTotp.secondsLeft / 15) * 100}%` }}
                  />
                </div>
                <p className="font-mono text-sm font-black tracking-widest text-lime-300">
                  {virtualPayTotp.code.slice(0, 3)} {virtualPayTotp.code.slice(3)}
                </p>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Apresente este QR dinâmico no bar/PDV MOOVA Pro para débito instantâneo. Muda a cada 15s (prints não funcionam).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setVirtualCardOpen(false);
                    handleGenerateWalletPass("apple");
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  Apple Wallet NFC
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVirtualCardOpen(false);
                    handleGenerateWalletPass("google");
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  Google Wallet NFC
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {nfcPassModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNfcPassModal(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-lime-300">
                    <Nfc className="w-3.5 h-3.5" />{" "}
                    {nfcPassModal.provider === "apple"
                      ? "Apple Wallet • NFC VAS"
                      : "Google Wallet • Smart Tap NFC"}
                  </span>
                  <h3 className="font-black text-lg mt-0.5">
                    {nfcPassModal.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setNfcPassModal(null)}
                  className="p-1.5 rounded-full bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Cartão Preview */}
              <div className="rounded-2xl bg-gradient-to-br from-violet-700 via-fuchsia-800 to-zinc-950 border border-white/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black tracking-wider">
                    MOOVA NFC PASS
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/40 text-lime-300">
                    {nfcPassModal.signingMode === "PREVIEW_MANIFEST"
                      ? "PRONTO P/ ASSINATURA"
                      : "ASSINADO"}
                  </span>
                </div>
                <div className="text-xs space-y-1 text-violet-100">
                  <p>
                    <span className="opacity-70">UID NFC:</span>{" "}
                    <strong className="font-mono text-white">
                      {nfcPassModal.nfcUid}
                    </strong>
                  </p>
                  <p>
                    <span className="opacity-70">Protocolo:</span>{" "}
                    {nfcPassModal.nfcProtocol}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-[11px] text-zinc-300 leading-relaxed">
                {nfcPassModal.setupHint}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadNfcManifest}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Baixar Manifesto ({nfcPassModal.provider === "apple" ? "pass.json" : "JWT"})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleGenerateWalletPass(
                      nfcPassModal.provider === "apple" ? "google" : "apple"
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
                >
                  Ver versão {nfcPassModal.provider === "apple" ? "Google" : "Apple"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
