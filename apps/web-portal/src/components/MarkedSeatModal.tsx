"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Armchair, DoorOpen, } from "lucide-react";
import type { WalletTicketDTO } from "@/lib/wallet-squad-data";

interface MarkedSeatModalProps {
  ticket: WalletTicketDTO | null;
  onClose: () => void;
}

function deriveSeatDetails(ticket: WalletTicketDTO) {
  const lower = ticket.tierName.toLowerCase();
  const isLounge = lower.includes("lounge") || lower.includes("camarote");
  const isTable = lower.includes("mesa");
  const isBox = lower.includes("frisa") || lower.includes("área") || lower.includes("area");

  if (isLounge) {
    return {
      spaceType: "Camarote / Lounge Exclusivo",
      zone: ticket.tierName,
      rowLabel: "Setor Superior",
      spotLabel: "Lounge #04",
      gate: "Portão VIP • Elevador Sul",
      gridRows: ["L1", "L2"],
      gridCols: [1, 2, 3, 4, 5],
      selectedRow: "L1",
      selectedCol: 4,
    };
  }
  if (isTable) {
    return {
      spaceType: "Mesa Reservada",
      zone: ticket.tierName,
      rowLabel: "Setor Central",
      spotLabel: "Mesa 07 (4 lugares)",
      gate: "Portão B • Recepção Mesas",
      gridRows: ["A", "B", "C"],
      gridCols: [1, 2, 3, 4],
      selectedRow: "B",
      selectedCol: 3,
    };
  }
  if (isBox) {
    return {
      spaceType: "Área / Espaço Reservado",
      zone: ticket.tierName,
      rowLabel: "Nível 1",
      spotLabel: "Espaço 03",
      gate: "Portão VIP",
      gridRows: ["E1", "E2"],
      gridCols: [1, 2, 3, 4],
      selectedRow: "E1",
      selectedCol: 3,
    };
  }

  // Padrão Teatro / Plateia / Cadeira numerada
  return {
    spaceType: "Assento / Cadeira Marcada",
    zone: ticket.tierName,
    rowLabel: "Fileira D",
    spotLabel: "Poltrona 12",
    gate: "Portão Teatro • Entrada Par",
    gridRows: ["A", "B", "C", "D", "E"],
    gridCols: [9, 10, 11, 12, 13, 14, 15],
    selectedRow: "D",
    selectedCol: 12,
  };
}

export function MarkedSeatModal({ ticket, onClose }: MarkedSeatModalProps) {
  const details = ticket ? deriveSeatDetails(ticket) : null;

  return (
    <AnimatePresence>
      {ticket && details && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-5 shadow-2xl text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#b15edb]/20 text-[#ebcb7f] text-[10px] font-black uppercase">
                  <Armchair className="w-3 h-3" /> {details.spaceType}
                </span>
                <h3 className="font-black text-lg mt-1">{ticket.eventTitle}</h3>
                <p className="text-xs text-zinc-400">{ticket.venueName}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Resumo do Lugar Marcado */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-3">
                <p className="text-[9.5px] uppercase font-bold text-zinc-400">Setor</p>
                <p className="text-xs font-black text-white mt-0.5">{details.rowLabel}</p>
              </div>
              <div className="rounded-2xl bg-[#b15edb]/15 border border-[#b15edb]/40 p-3">
                <p className="text-[9.5px] uppercase font-bold text-[#ebcb7f]">Seu Lugar</p>
                <p className="text-xs font-black text-white mt-0.5">{details.spotLabel}</p>
              </div>
              <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-3">
                <p className="text-[9.5px] uppercase font-bold text-zinc-400">Acesso</p>
                <p className="text-[10.5px] font-bold text-emerald-300 mt-0.5 leading-tight">
                  {details.gate.split("•")[0].trim()}
                </p>
              </div>
            </div>

            {/* Mapa Visual Esquemático do Palco + Lugar */}
            <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
              <div className="mx-auto w-3/4 py-1.5 rounded-full bg-gradient-to-r from-[#b15edb]/40 via-[#ebcb7f]/40 to-[#b15edb]/40 border border-white/15 text-center text-[10px] font-black uppercase tracking-widest text-white">
                Palco / Frente do Evento
              </div>

              <div className="space-y-2 pt-1">
                {details.gridRows.map((row) => (
                  <div key={row} className="flex items-center justify-center gap-1.5">
                    <span className="w-5 text-[10px] font-mono font-bold text-zinc-500">
                      {row}
                    </span>
                    {details.gridCols.map((col) => {
                      const isMine =
                        row === details.selectedRow && col === details.selectedCol;
                      return (
                        <div
                          key={`${row}-${col}`}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black transition-transform ${
                            isMine
                              ? "bg-gradient-to-br from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] scale-110 shadow-lg shadow-[#b15edb]/40"
                              : "bg-white/10 text-zinc-400"
                          }`}
                          title={isMine ? "Seu lugar reservado" : `${row}-${col}`}
                        >
                          {col}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-4 pt-2 border-t border-white/10 text-[10px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-gradient-to-br from-[#b15edb] to-[#ebcb7f]" />
                  Seu lugar
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-white/10" />
                  Outros assentos/espaços
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <DoorOpen className="w-3.5 h-3.5 text-[#ebcb7f]" />
                {details.gate}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#b15edb]" />
                Confirmado
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Entendi
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
