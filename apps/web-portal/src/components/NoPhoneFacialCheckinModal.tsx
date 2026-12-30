"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Smartphone,
  ScanFace,
  ShieldCheck,
  CheckCircle2,
  IdCard,
  Search,
} from "lucide-react";
import type { WalletTicketDTO } from "@/lib/wallet-squad-data";
import type { TicketForensicLog } from "./MoovaTicketStubModal";

interface NoPhoneFacialCheckinModalProps {
  open: boolean;
  ticket: WalletTicketDTO | null;
  onClose: () => void;
  onValidated: (ticketId: string, log: TicketForensicLog) => void;
}

export function NoPhoneFacialCheckinModal({
  open,
  ticket,
  onClose,
  onValidated,
}: NoPhoneFacialCheckinModalProps) {
  const [cpfInput, setCpfInput] = useState(ticket?.holderCpf || "");
  const [docChecked, setDocChecked] = useState(false);
  const [faceScanning, setFaceScanning] = useState(false);
  const [faceApproved, setFaceApproved] = useState(false);

  function handleRunInspectorFacial() {
    if (!ticket) return;
    setFaceScanning(true);
    setTimeout(() => {
      setFaceScanning(false);
      setFaceApproved(true);
      const log: TicketForensicLog = {
        validatedAt: new Date().toLocaleString("pt-BR"),
        originIp: "OFFLINE_NO_PHONE (Titular sem bateria)",
        originMac: "N/A (Validação presencial)",
        readerIp: "10.24.0.22 (App Fiscal TLS)",
        readerMac: "A4:83:E7:9B:12:4C",
        readerDevice: "MOOVA Pro Fiscal • Check-in Emergencial CPF + Facial",
        method: "CPF_DOCUMENT_FACIAL_FISCAL",
      };
      onValidated(ticket.id, log);
    }, 900);
  }

  function handleClose() {
    setDocChecked(false);
    setFaceScanning(false);
    setFaceApproved(false);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && ticket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#141418] border border-[#b15edb]/40 p-6 space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#b15edb]/20 text-[#ebcb7f] text-[10px] font-black uppercase">
                  <Smartphone className="w-3 h-3" /> Sem Celular / Bateria Descarregada
                </span>
                <h3 className="font-black text-lg mt-1">
                  Check-in CPF + Documento + Facial
                </h3>
                <p className="text-xs text-zinc-400">
                  Fluxo oficial no aparelho do Fiscal da Portaria
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase text-zinc-400 flex items-center gap-1">
                  <Search className="w-3 h-3 text-[#ebcb7f]" /> 1. Informe o CPF do Titular
                </label>
                <input
                  type="text"
                  value={cpfInput}
                  onChange={(e) => setCpfInput(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 font-mono text-sm text-white outline-none focus:border-[#b15edb]"
                />
              </div>

              <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-3.5 text-xs space-y-1">
                <p className="font-black text-white">{ticket.eventTitle}</p>
                <p className="text-[#ebcb7f] font-semibold">
                  Titular: {ticket.holderName} • {ticket.tierName}
                </p>
              </div>

              <label className="flex items-start gap-2.5 rounded-2xl bg-white/5 border border-white/10 p-3 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={docChecked}
                  onChange={(e) => setDocChecked(e.target.checked)}
                  className="mt-0.5 accent-[#b15edb]"
                />
                <span className="leading-snug text-zinc-200">
                  <IdCard className="w-3.5 h-3.5 inline mr-1 text-[#ebcb7f]" />
                  <strong>2. Conferi documento oficial com foto</strong> (RG, CNH ou Passaporte) compatível com o CPF acima.
                </span>
              </label>

              {!faceApproved ? (
                <button
                  type="button"
                  disabled={!docChecked || !cpfInput.trim() || faceScanning}
                  onClick={handleRunInspectorFacial}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
                >
                  <ScanFace className="w-4 h-4" />
                  {faceScanning
                    ? "Validando Facial no aparelho do Fiscal..."
                    : "3. Fazer Facial no Aparelho do Fiscal"}
                </button>
              ) : (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-center space-y-2">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                  <p className="text-sm font-black text-emerald-300">
                    Entrada Liberada &amp; Ingresso Validado!
                  </p>
                  <p className="text-[11px] text-zinc-300 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Registrado como check-in presencial (CPF + Documento + Facial).
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
