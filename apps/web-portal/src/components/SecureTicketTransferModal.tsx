"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mail,
  ScanFace,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Lock,
} from "lucide-react";
import type { WalletTicketDTO } from "@/lib/wallet-squad-data";

interface SecureTicketTransferModalProps {
  ticket: WalletTicketDTO | null;
  squadFriends: { name: string; email: string }[];
  onClose: () => void;
  onTransferComplete: (payload: {
    oldTicketId: string;
    newTicketId: string;
    newTotpSecret: string;
    recipientEmail: string;
    recipientName: string;
  }) => void;
}

export function SecureTicketTransferModal({
  ticket,
  squadFriends,
  onClose,
  onTransferComplete,
}: SecureTicketTransferModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [sentCode, setSentCode] = useState("");
  const [senderFaceDone, setSenderFaceDone] = useState(false);
  const [receiverFaceDone, setReceiverFaceDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    oldQrRevoked: string;
    newTicketId: string;
    newQrPrefix: string;
  } | null>(null);

  function resetAndClose() {
    setStep(1);
    setEmailCode("");
    setSentCode("");
    setSenderFaceDone(false);
    setReceiverFaceDone(false);
    setError(null);
    setResult(null);
    onClose();
  }

  function handleSendEmailConfirmation() {
    if (!recipientEmail.includes("@")) {
      setError("Informe um e-mail válido para enviar a confirmação.");
      return;
    }
    const generated = String(Math.floor(100000 + Math.random() * 899999));
    setSentCode(generated);
    setEmailCode(generated);
    setError(null);
    setStep(2);
  }

  function handleConfirmTransfer() {
    if (!ticket) return;
    if (emailCode.trim().length < 6) {
      setError("Informe o código de 6 dígitos enviado por e-mail.");
      return;
    }
    if (!senderFaceDone || !receiverFaceDone) {
      setError(
        "A transferência só é liberada após confirmação FACIAL dos 2 envolvidos (remetente e destinatário)."
      );
      return;
    }

    const newTicketId = `tkt-${Date.now().toString(36).toUpperCase()}`;
    const newTotpSecret = `REV-${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    const friendMatch = squadFriends.find(
      (f) => f.email.toLowerCase() === recipientEmail.toLowerCase()
    );

    setResult({
      oldQrRevoked: ticket.totpSecret.slice(0, 8).toUpperCase(),
      newTicketId,
      newQrPrefix: newTotpSecret.slice(0, 8),
    });
    setStep(3);

    onTransferComplete({
      oldTicketId: ticket.id,
      newTicketId,
      newTotpSecret,
      recipientEmail: recipientEmail.trim(),
      recipientName: friendMatch?.name || recipientEmail.split("@")[0],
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
            className="w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-5 shadow-2xl text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#b15edb]/20 text-[#ebcb7f] text-[10px] font-black uppercase">
                  <Lock className="w-3 h-3" /> Transferência Segura (2 Envolvidos)
                </span>
                <h3 className="font-black text-lg mt-1">Transferir Ingresso</h3>
                <p className="text-xs text-zinc-400">
                  {ticket.eventTitle} • {ticket.tierName}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Indicador de Passos */}
            <div className="grid grid-cols-3 gap-1.5 text-[10px] font-black uppercase">
              {[
                { n: 1, label: "1. Destino" },
                { n: 2, label: "2. E-mail + Facial" },
                { n: 3, label: "3. Novo QR" },
              ].map((s) => (
                <div
                  key={s.n}
                  className={`py-1.5 rounded-xl text-center border ${
                    step >= s.n
                      ? "bg-[#b15edb]/20 border-[#b15edb]/50 text-[#ebcb7f]"
                      : "bg-white/5 border-white/10 text-zinc-500"
                  }`}
                >
                  {s.label}
                </div>
              ))}
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-2 text-xs text-rose-300 font-semibold">
                {error}
              </div>
            )}

            {/* PASSO 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Ao confirmar, o <strong>ID do ingresso muda</strong>, o{" "}
                  <strong>QR Code anterior é invalidado na hora</strong> e um novo QR
                  TOTP é gerado para o destinatário.
                </p>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="E-mail do destinatário (ex: bruno.costa@moova.app)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 text-sm text-white outline-none focus:border-[#b15edb]"
                />
                <div className="flex flex-wrap gap-2">
                  {squadFriends.map((f) => (
                    <button
                      key={f.email}
                      type="button"
                      onClick={() => setRecipientEmail(f.email)}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#b15edb]/25 border border-white/10 cursor-pointer"
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleSendEmailConfirmation}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Mail className="w-4 h-4" /> Enviar Confirmação por E-mail
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* PASSO 2: E-MAIL + FACIAL DOS 2 ENVOLVIDOS */}
            {step === 2 && (
              <div className="space-y-3.5">
                <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#ebcb7f]" />
                      Código enviado para {recipientEmail}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      Demo: {sentCode}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-3 py-2 rounded-xl bg-[#141418] border border-white/15 font-mono text-center text-base font-black tracking-[0.35em] text-[#ebcb7f] outline-none focus:border-[#b15edb]"
                  />
                </div>

                {/* Biometria Facial dos 2 Envolvidos */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSenderFaceDone(true)}
                    className={`rounded-2xl p-3 border text-center space-y-1.5 cursor-pointer transition-all ${
                      senderFaceDone
                        ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                        : "bg-[#0A0A0C] border-white/15 hover:border-[#b15edb] text-zinc-200"
                    }`}
                  >
                    <ScanFace className="w-6 h-6 mx-auto" />
                    <p className="text-[11px] font-black leading-tight">
                      {senderFaceDone ? "Sua Facial" : "Confirmar Minha Facial"}
                    </p>
                    <p className="text-[9.5px] opacity-70">Remetente</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReceiverFaceDone(true)}
                    className={`rounded-2xl p-3 border text-center space-y-1.5 cursor-pointer transition-all ${
                      receiverFaceDone
                        ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                        : "bg-[#0A0A0C] border-white/15 hover:border-[#b15edb] text-zinc-200"
                    }`}
                  >
                    <ScanFace className="w-6 h-6 mx-auto" />
                    <p className="text-[11px] font-black leading-tight">
                      {receiverFaceDone ? "Destinatário" : "Facial do Destinatário"}
                    </p>
                    <p className="text-[9.5px] opacity-70">Aceite no link/e-mail</p>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmTransfer}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" /> Transferir ID &amp; Invalidar QR Antigo
                </button>
              </div>
            )}

            {/* PASSO 3: CONCLUÍDO */}
            {step === 3 && result && (
              <div className="space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-black text-base text-white">
                    Transferência Concluída com Sucesso!
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Ingresso transferido para <strong className="text-white">{recipientEmail}</strong>
                  </p>
                </div>

                <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-3.5 text-left font-mono text-[11px] space-y-1.5">
                  <p className="text-rose-400">
                    QR Anterior Invalidado: <strong>{result.oldQrRevoked}••••</strong>
                  </p>
                  <p className="text-emerald-400">
                    Novo ID Gerado: <strong>{result.newTicketId}</strong>
                  </p>
                  <p className="text-[#ebcb7f]">
                    Novo QR TOTP Ativo: <strong>{result.newQrPrefix}••••</strong>
                  </p>
                  <p className="text-zinc-500 font-sans text-[10px] pt-1 border-t border-white/10 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Dupla biometria facial + confirmação de e-mail registradas em log.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full py-2.5 rounded-xl bg-white text-[#0A0A0C] font-black text-xs cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
