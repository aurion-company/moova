"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  RefreshCw,
  ShieldCheck,
  Coins,
  Landmark,
  AlertTriangle,} from "lucide-react";
import type { WalletTicketDTO } from "@/lib/wallet-squad-data";

export interface ResaleListingInfo {
  priceCents: number;
  payoutMode: "MOOVS_BONUS" | "PIX";
  netReceiveCents: number;
  queuePosition: number;
  listedAt: string;
}

interface OfficialResaleModalProps {
  ticket: WalletTicketDTO | null;
  initialListing?: ResaleListingInfo | null;
  onClose: () => void;
  onConfirm: (ticket: WalletTicketDTO, listing: ResaleListingInfo) => void;
}

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function OfficialResaleModal({
  ticket,
  initialListing,
  onClose,
  onConfirm,
}: OfficialResaleModalProps) {
  const maxCents = ticket?.priceCents ?? 0;
  const minCents = Math.max(1000, Math.round(maxCents * 0.5));

  const [priceCents, setPriceCents] = useState(maxCents);
  const [payoutMode, setPayoutMode] = useState<"MOOVS_BONUS" | "PIX">(
    "MOOVS_BONUS"
  );

  useEffect(() => {
    if (!ticket) return;
    setPriceCents(initialListing?.priceCents ?? ticket.priceCents);
    setPayoutMode(initialListing?.payoutMode ?? "MOOVS_BONUS");
  }, [ticket?.id, initialListing]);

  const pixFeeCents = Math.round(priceCents * 0.05);
  const moovsBonusCents = Math.round(priceCents * 0.05);
  const netReceiveCents =
    payoutMode === "MOOVS_BONUS"
      ? priceCents + moovsBonusCents
      : priceCents - pixFeeCents;
  const discountPct =
    maxCents > 0 ? Math.round(((maxCents - priceCents) / maxCents) * 100) : 0;

  function handleSubmit() {
    if (!ticket) return;
    onConfirm(ticket, {
      priceCents,
      payoutMode,
      netReceiveCents,
      queuePosition: initialListing?.queuePosition ?? 3,
      listedAt: new Date().toISOString(),
    });
  }

  return (
    <AnimatePresence>
      {ticket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black uppercase">
                  <ShieldCheck className="w-3 h-3" /> Revenda Oficial Anti-Cambismo
                </span>
                <h3 className="font-black text-lg mt-1">
                  {initialListing ? "Ajustar Revenda" : "Listar Ingresso na Revenda"}
                </h3>
                <p className="text-xs text-zinc-400">
                  {ticket.eventTitle} • {ticket.tierName}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Controle de Preço com Teto 100% */}
            <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-zinc-400">
                  Valor de revenda (teto 100%)
                </span>
                {discountPct > 0 && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    -{discountPct}% p/ vender rápido
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between">
                <p className="text-2xl font-black text-[#ebcb7f]">
                  {fmtBRL(priceCents)}
                </p>
                <p className="text-[11px] text-zinc-500">
                  Pago originalmente: {fmtBRL(maxCents)}
                </p>
              </div>

              <input
                type="range"
                min={minCents}
                max={maxCents}
                step={100}
                value={priceCents}
                onChange={(e) => setPriceCents(Number(e.target.value))}
                className="w-full accent-[#b15edb] cursor-pointer"
              />
              <div className="flex justify-between gap-2 text-[10px]">
                {[0, 10, 20].map((pct) => {
                  const v = Math.max(minCents, Math.round(maxCents * (1 - pct / 100)));
                  return (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setPriceCents(v)}
                      className={`flex-1 py-1 rounded-lg border font-bold cursor-pointer ${
                        priceCents === v
                          ? "bg-[#b15edb]/25 border-[#b15edb] text-white"
                          : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {pct === 0 ? "Valor cheio (100%)" : `-${pct}%`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Opção de Recebimento: Moovs +5% vs Pix */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPayoutMode("MOOVS_BONUS")}
                className={`rounded-2xl p-3 text-left border cursor-pointer transition-all space-y-1 ${
                  payoutMode === "MOOVS_BONUS"
                    ? "bg-[#b15edb]/20 border-[#ebcb7f] text-white"
                    : "bg-[#0A0A0C] border-white/10 text-zinc-400 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Coins className="w-4 h-4 text-[#ebcb7f]" />
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-[#ebcb7f] text-[#0A0A0C]">
                    +5% BÔNUS
                  </span>
                </div>
                <p className="text-xs font-black">Receber em Moovs</p>
                <p className="text-[11px] font-bold text-[#ebcb7f]">
                  {fmtBRL(priceCents + moovsBonusCents)}
                </p>
                <p className="text-[9.5px] opacity-70">Taxa 0% • Crédito imediato</p>
              </button>

              <button
                type="button"
                onClick={() => setPayoutMode("PIX")}
                className={`rounded-2xl p-3 text-left border cursor-pointer transition-all space-y-1 ${
                  payoutMode === "PIX"
                    ? "bg-emerald-500/15 border-emerald-400 text-white"
                    : "bg-[#0A0A0C] border-white/10 text-zinc-400 hover:border-white/25"
                }`}
              >
                <Landmark className="w-4 h-4 text-emerald-400" />
                <p className="text-xs font-black">Receber via Pix</p>
                <p className="text-[11px] font-bold text-emerald-300">
                  {fmtBRL(priceCents - pixFeeCents)}
                </p>
                <p className="text-[9.5px] opacity-70">Taxa 5% • Mesmo CPF</p>
              </button>
            </div>

            <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p className="leading-snug">
                Enquanto estiver na fila, seu QR Code fica <strong>pausado</strong>.
                Ao vender, o QR antigo é invalidado e um novo ID/QR é emitido ao comprador.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {initialListing ? (
                <>
                  <RefreshCw className="w-4 h-4" /> Salvar Novo Preço ({fmtBRL(priceCents)})
                </>
              ) : (
                <>
                  Confirmar Revenda Oficial
                </>
              )}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
