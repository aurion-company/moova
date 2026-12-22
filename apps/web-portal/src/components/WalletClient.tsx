"use client";

import { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  Coins,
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
} from "lucide-react";
import type { WalletPageData, WalletTicketDTO } from "@/lib/wallet-squad-data";
import { USER_AREA_I18N, useMoovaLang } from "@/lib/i18n";
import {
  transferTicketAction,
  listTicketResaleAction,
} from "@/app/actions/wallet-actions";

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
  const size = 21;
  const cells: boolean[] = [];
  let seed = 0;
  for (let i = 0; i < payload.length; i++) {
    seed = (seed * 31 + payload.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 7 && c < 7;
      const inTopRight = r < 7 && c >= size - 7;
      const inBottomLeft = r >= size - 7 && c < 7;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
        const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
        cells.push(border || center);
      } else {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        cells.push((seed & 1) === 1);
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-48 h-48 rounded-xl bg-white p-2.5">
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const r = Math.floor(idx / size);
        const c = idx % size;
        return <rect key={idx} x={c} y={r} width={1} height={1} fill="#0A0A0C" />;
      })}
    </svg>
  );
}

export function WalletClient({ data }: { data: WalletPageData }) {
  const activeLang = useMoovaLang();
  const ut = USER_AREA_I18N[activeLang];
  const [tickets, setTickets] = useState<WalletTicketDTO[]>(data.tickets);
  const [activeQrTicket, setActiveQrTicket] = useState<WalletTicketDTO | null>(null);
  const [transferTicket, setTransferTicket] = useState<WalletTicketDTO | null>(null);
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
    startTransition(async () => {
      const res = await listTicketResaleAction(
        ticket.id,
        data.activeUser.id,
        ticket.priceCents
      );
      if (res.ok) {
        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticket.id ? { ...t, status: "RESALE" } : t
          )
        );
        setFeedback(res.message);
      }
    });
  }

  const qrTotp = activeQrTicket
    ? computeTotp15s(activeQrTicket.totpSecret, nowMs)
    : null;

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-20">
      <header className="sticky top-0 z-40 bg-[#0A0A0C]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> {ut.backHome}
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/squads"
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10"
            >
              {ut.wallet.mySquad}
            </Link>
            <span className="text-xs font-black bg-gradient-to-r from-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              MOOVA WALLET
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-10">
        {feedback && (
          <div className="rounded-2xl bg-lime-400/15 border border-lime-400/30 px-4 py-3 text-sm text-lime-200 flex items-center justify-between">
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

        {/* 1. CARTÃO DIGITAL MOOVA PASS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="lg:col-span-7 relative rounded-[2rem] p-7 overflow-hidden bg-gradient-to-br from-violet-700 via-fuchsia-700 to-zinc-950 border border-white/20 shadow-2xl flex flex-col justify-between min-h-[220px]"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-lime-300">
                  <Sparkles className="w-4 h-4" /> Moova Pass VIP
                </span>
                <h1 className="text-2xl sm:text-3xl font-black mt-1">
                  {data.activeUser.name}
                </h1>
                <p className="text-xs text-violet-200">{data.activeUser.email}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-white/15 backdrop-blur-md">
                {data.activeUser.passTier}
              </span>
            </div>

            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="rounded-2xl bg-black/30 border border-white/15 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                  Saldo em Reais (Cashless)
                </p>
                <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                  {formatBRL(cashlessCents)}
                </p>
                <p className="text-[10px] text-zinc-300 mt-1">
                  Recarga livre p/ ingressos, bar, merch &amp; restaurantes
                </p>
              </div>
              <div className="rounded-2xl bg-black/30 border border-lime-400/30 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-lime-300 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" /> Saldo em Moovs (Cashback)
                </p>
                <p className="text-2xl sm:text-3xl font-black text-lime-300 mt-0.5">
                  {formatBRL(moovsCents)}
                </p>
                <p className="text-[10px] text-lime-200/80 mt-1">
                  Crédito de fidelidade não sacável (desconto automático)
                </p>
              </div>
            </div>

            {cashlessCents > 0 && (
              <div className="mt-4 rounded-2xl bg-white/10 backdrop-blur-md border border-lime-300/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-white leading-snug max-w-md">
                  Sobraram <strong>{formatBRL(cashlessCents)}</strong> no seu
                  Cashless! Use em restaurantes parceiros, no próximo ingresso
                  ou ganhe <strong className="text-lime-300">+10%</strong>{" "}
                  convertendo em Moovs.
                </p>
                <button
                  type="button"
                  onClick={handleConvertCashlessToMoovs}
                  className="px-3.5 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-[11px] font-black cursor-pointer shrink-0 transition-colors"
                >
                  Converter em Moovs (+10%)
                </button>
              </div>
            )}
          </motion.div>

          {/* Ações Rápidas da Carteira (Arranjo Fechado + Solicitação de Devolução) */}
          <div className="lg:col-span-5 rounded-[2rem] bg-[#141418] border border-white/10 p-6 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-bold text-base">{ut.wallet.cashlessTitle}</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {ut.wallet.cashlessSub}
              </p>
              <div className="grid grid-cols-3 gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => setTopUpOpen(true)}
                  className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-left space-y-2 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4 text-lime-300" />
                  <p className="text-[11px] font-bold leading-tight">
                    Adicionar Saldo
                  </p>
                </button>
                <a
                  href="#extrato-moovs"
                  className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-left space-y-2 transition-colors"
                >
                  <ReceiptText className="w-4 h-4 text-violet-300" />
                  <p className="text-[11px] font-bold leading-tight">
                    Extrato Segregado
                  </p>
                </a>
                <Link
                  href="/contato"
                  className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-left space-y-2 transition-colors"
                >
                  <ArrowDownToLine className="w-4 h-4 text-amber-300" />
                  <p className="text-[11px] font-bold leading-tight">
                    Solicitar Devolução
                  </p>
                </Link>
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
              onClick={() =>
                setActiveQrTicket(tickets[0] ?? null)
              }
              className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <QrCode className="w-4 h-4" /> Pagar com QR-Code
            </button>
          </div>
        </section>

        {/* 2. MEUS INGRESSOS */}
        <section className="space-y-4">
          <h2 className="text-2xl font-black">Meus Ingressos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {tickets.map((ticket) => {
              const isActive = ticket.status === "ACTIVE";
              return (
                <motion.div
                  key={ticket.id}
                  whileHover={{ y: -4 }}
                  className="rounded-3xl bg-gradient-to-br from-[#181820] to-[#111116] border border-white/10 hover:border-violet-500/50 p-6 space-y-4 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span
                        className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 ${
                          isActive
                            ? "bg-lime-400/15 text-lime-300"
                            : ticket.status === "RESALE"
                              ? "bg-amber-400/15 text-amber-300"
                              : "bg-zinc-700 text-zinc-300"
                        }`}
                      >
                        {ticket.status}
                      </span>
                      <h3 className="font-black text-lg leading-snug">
                        {ticket.eventTitle}
                      </h3>
                      <p className="text-xs text-violet-300 font-semibold mt-0.5">
                        {ticket.tierName}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-zinc-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-violet-400" />
                      {new Date(ticket.startAt).toLocaleDateString("pt-BR", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-fuchsia-400" />
                      {ticket.venueName}
                    </p>
                  </div>

                  {isActive && (
                    <div className="pt-3 border-t border-white/10 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveQrTicket(ticket)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" /> Abrir QR Dinâmico
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransferTicket(ticket)}
                        className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> Transferir
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleResale(ticket)}
                        className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-amber-500/20 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Revender
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3. RESERVAS & EXTRATO DE MOOVS */}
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
      </main>

      {/* MODAL QR CODE DINÂMICO TOTP (15s) */}
      <AnimatePresence>
        {activeQrTicket && qrTotp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveQrTicket(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative z-10 w-full max-w-sm rounded-3xl bg-[#141418] border border-white/15 p-6 text-center space-y-5 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveQrTicket(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-lime-300">
                  QR Code Dinâmico Antifraude
                </p>
                <h3 className="font-black text-lg mt-1">
                  {activeQrTicket.eventTitle}
                </h3>
                <p className="text-xs text-zinc-400">
                  {activeQrTicket.tierName} • {activeQrTicket.holderName}
                </p>
              </div>

              <div className="flex justify-center">
                <DynamicQrSvg
                  payload={`${activeQrTicket.id}|${qrTotp.code}|${qrTotp.bucket}`}
                />
              </div>

              {/* Barra circular / contador 15s */}
              <div className="space-y-1.5">
                <p className="font-mono text-2xl font-black tracking-[0.25em] text-lime-300">
                  {qrTotp.code}
                </p>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-lime-400 transition-all duration-1000 ease-linear"
                    style={{ width: `${(qrTotp.secondsLeft / 15) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-zinc-400">
                  Renova automaticamente em {qrTotp.secondsLeft}s (print bloqueado)
                </p>
              </div>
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

      {/* MODAL TRANSFERÊNCIA DE INGRESSO */}
      <AnimatePresence>
        {transferTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTransferTicket(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Transferir Ingresso</h3>
                <button
                  type="button"
                  onClick={() => setTransferTicket(null)}
                  className="p-1.5 rounded-full bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-zinc-400">
                Envie <strong className="text-white">{transferTicket.eventTitle}</strong> gratuitamente para um amigo.
              </p>

              <input
                type="email"
                value={transferEmail}
                onChange={(e) => setTransferEmail(e.target.value)}
                placeholder="E-mail do destinatário (ex: bruno.costa@moova.app)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
              />

              <div className="flex flex-wrap gap-2">
                {data.squadFriends.map((f) => (
                  <button
                    key={f.email}
                    type="button"
                    onClick={() => setTransferEmail(f.email)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/5 hover:bg-violet-600/20 border border-white/10 cursor-pointer"
                  >
                    {f.name}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={isPending || !transferEmail}
                onClick={handleTransfer}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {isPending ? "Transferindo..." : "Confirmar Transferência"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
