"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CheckCircle2,
  ShieldCheck,
  QrCode,
  ScanLine,
  Sun,
  Moon,
  Clock,
  Globe,
  Cpu,
  Smartphone,
  RotateCcw,
} from "lucide-react";
import type { WalletTicketDTO } from "@/lib/wallet-squad-data";

export interface TicketForensicLog {
  validatedAt: string;
  originIp: string;
  originMac: string;
  readerIp: string;
  readerMac: string;
  readerDevice: string;
  method: "QR_TOTP_15S" | "CPF_DOCUMENT_FACIAL_FISCAL";
}

interface MoovaTicketStubModalProps {
  ticket: WalletTicketDTO | null;
  totp: { code: string; secondsLeft: number; bucket: number } | null;
  flyerUrl?: string;
  initialForensicLog?: TicketForensicLog | null;
  onClose: () => void;
  onValidated?: (ticketId: string, log: TicketForensicLog) => void;
  onOpenNoPhone?: (ticket: WalletTicketDTO) => void;
}

const DEFAULT_PALETTE = {
  primary: "#b15edb",
  secondary: "#ebcb7f",
  softBg: "#17141f",
};

const EVENT_FLYER_FALLBACKS: Record<string, string> = {
  "eclipse-techno-setor-de-clubes":
    "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900&auto=format&fit=crop&q=80",
  "o-auto-da-compadecida-ccbb":
    "https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=900&auto=format&fit=crop&q=80",
};

function generateDeterministicHex(seed: string, length: number): string {
  let h = 2166136261;
  let out = "";
  for (let i = 0; i < length; i++) {
    const ch = seed.charCodeAt(i % seed.length);
    h ^= ch + i * 17;
    h = Math.imul(h, 16777619) >>> 0;
    out += (h % 16).toString(16).toUpperCase();
  }
  return out;
}

function formatMac(seed: string): string {
  const hex = generateDeterministicHex(seed, 12);
  return `${hex.slice(0, 2)}:${hex.slice(2, 4)}:${hex.slice(4, 6)}:${hex.slice(6, 8)}:${hex.slice(8, 10)}:${hex.slice(10, 12)}`;
}

function maskCpf(cpf: string): string {
  const d = cpf.replace(/\D/g, "");
  if (d.length !== 11) return cpf || "***.***.***-**";
  return `${d.slice(0, 3)}.***.***-${d.slice(9, 11)}`;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function extractDominantColors(
  imgUrl: string,
  onDone: (palette: typeof DEFAULT_PALETTE) => void
) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 48;
      canvas.height = 48;
      const ctx = canvas.getContext("2d");
      if (!ctx) return onDone(DEFAULT_PALETTE);
      ctx.drawImage(img, 0, 0, 48, 48);
      const data = ctx.getImageData(0, 0, 48, 48).data;

      let r1 = 0,
        g1 = 0,
        b1 = 0,
        c1 = 0;
      let r2 = 0,
        g2 = 0,
        b2 = 0,
        c2 = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum < 25 || lum > 240) continue;
        if (i < data.length / 2) {
          r1 += r;
          g1 += g;
          b1 += b;
          c1++;
        } else {
          r2 += r;
          g2 += g;
          b2 += b;
          c2++;
        }
      }

      if (c1 === 0 || c2 === 0) return onDone(DEFAULT_PALETTE);
      const p = rgbToHex(r1 / c1, g1 / c1, b1 / c1);
      const s = rgbToHex(r2 / c2, g2 / c2, b2 / c2);
      onDone({ primary: p, secondary: s, softBg: "#121018" });
    } catch {
      onDone(DEFAULT_PALETTE);
    }
  };
  img.onerror = () => onDone(DEFAULT_PALETTE);
  img.src = imgUrl;
}

function StubQrSvg({ payload, dark = "#0A0A0C" }: { payload: string; dark?: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: {
        dark,
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [payload, dark]);

  if (!dataUrl) {
    return (
      <div className="w-40 h-40 rounded-xl bg-white p-2 shadow-sm flex items-center justify-center text-[10px] font-bold text-zinc-400">
        Gerando QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code ${payload}`}
      className="w-40 h-40 rounded-xl bg-white p-1.5 shadow-sm object-contain"
    />
  );
}

export function MoovaTicketStubModal({
  ticket,
  totp,
  flyerUrl,
  initialForensicLog,
  onClose,
  onValidated,
  onOpenNoPhone,
}: MoovaTicketStubModalProps) {
  const [palette, setPalette] = useState(DEFAULT_PALETTE);
  const [expressLight, setExpressLight] = useState(false);
  const [forensicLog, setForensicLog] = useState<TicketForensicLog | null>(
    initialForensicLog ?? null
  );

  const resolvedFlyer =
    flyerUrl ||
    (ticket ? EVENT_FLYER_FALLBACKS[ticket.eventSlug] : undefined) ||
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&auto=format&fit=crop&q=80";

  useEffect(() => {
    setForensicLog(initialForensicLog ?? null);
  }, [ticket?.id, initialForensicLog]);

  useEffect(() => {
    if (!ticket) return;
    extractDominantColors(resolvedFlyer, setPalette);
  }, [ticket?.id, resolvedFlyer]);

  function handleSimulateGateScan() {
    if (!ticket) return;
    const now = new Date();
    const log: TicketForensicLog = {
      validatedAt: now.toLocaleString("pt-BR"),
      originIp: `189.6.${(ticket.id.charCodeAt(0) % 200) + 12}.${(ticket.id.length * 17) % 240}`,
      originMac: formatMac(`ORIGIN-${ticket.id}-${ticket.holderCpf}`),
      readerIp: "10.24.0.18 (Rede Portaria TLS)",
      readerMac: formatMac(`READER-GATE-A1-${ticket.eventSlug}`),
      readerDevice: "MOOVA Pro Handheld • Portão Principal #02",
      method: "QR_TOTP_15S",
    };
    setForensicLog(log);
    onValidated?.(ticket.id, log);
  }

  const isValidated = Boolean(forensicLog) || ticket?.status === "USED";
  const notchBg = expressLight ? "#e4e4e7" : "#07070B";

  return (
    <AnimatePresence>
      {ticket && totp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            className="relative z-10 w-full max-w-[390px] my-auto space-y-3"
          >
            {/* Controles Superiores */}
            <div className="flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => setExpressLight((v) => !v)}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {expressLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5 text-[#ebcb7f]" />}
                {expressLight ? "Modo Escuro" : "Brilho Alto Catraca"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white cursor-pointer"
                aria-label="Fechar ingresso"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* BILHETE FÍSICO VERTICAL (CANHOTO DESTACÁVEL) */}
            <div
              className="relative rounded-[28px] overflow-hidden shadow-2xl border"
              style={{
                background: expressLight ? "#FFFFFF" : palette.softBg,
                color: expressLight ? "#141416" : "#FAFAFC",
                borderColor: `${palette.primary}66`,
                boxShadow: `0 25px 70px ${palette.primary}38`,
              }}
            >
              {/* Faixa Listrada Superior nas Cores do Flyer */}
              <div
                className="h-2.5 w-full"
                style={{
                  backgroundImage: `repeating-linear-gradient(-45deg, ${palette.primary}, ${palette.primary} 8px, ${palette.secondary} 8px, ${palette.secondary} 16px)`,
                }}
              />

              {/* Flyer do Evento */}
              <div className="relative h-36 overflow-hidden">
                <img
                  src={resolvedFlyer}
                  alt={ticket.eventTitle}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to top, ${expressLight ? "#FFFFFF" : palette.softBg} 0%, ${palette.primary}44 55%, rgba(0,0,0,0.25) 100%)`,
                  }}
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white shadow"
                    style={{ background: palette.primary }}
                  >
                    {ticket.tierName}
                  </span>
                  {isValidated && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500 text-white inline-flex items-center gap-1 shadow">
                      <CheckCircle2 className="w-3 h-3" /> VALIDADO
                    </span>
                  )}
                </div>
              </div>

              {/* Corpo do Bilhete */}
              <div className="px-5 pt-2 pb-4 space-y-3.5">
                <div className="space-y-0.5 text-center">
                  <p className="text-[10px] uppercase tracking-widest opacity-60 font-bold">
                    Código do Ingresso
                  </p>
                  <p
                    className="font-mono text-xs font-black tracking-widest"
                    style={{ color: expressLight ? palette.primary : palette.secondary }}
                  >
                    MOOVA-{ticket.id.slice(-8).toUpperCase()}
                  </p>
                  <h3 className="text-xl font-black leading-tight pt-1">
                    {ticket.eventTitle}
                  </h3>
                </div>

                {/* Grid de Informações do Evento */}
                <div
                  className="grid grid-cols-2 gap-3 text-left rounded-2xl p-3 border"
                  style={{
                    background: expressLight ? "#F8F8FA" : "rgba(255,255,255,0.04)",
                    borderColor: `${palette.primary}33`,
                  }}
                >
                  <div>
                    <p className="text-[10px] uppercase font-bold opacity-55">Data</p>
                    <p className="text-xs font-black">
                      {new Date(ticket.startAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold opacity-55">Horário</p>
                    <p className="text-xs font-black">
                      {new Date(ticket.startAt).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] uppercase font-bold opacity-55">Local</p>
                    <p className="text-xs font-black truncate">{ticket.venueName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold opacity-55">Titular</p>
                    <p className="text-xs font-bold truncate">{ticket.holderName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold opacity-55">CPF (Verif.)</p>
                    <p className="text-xs font-mono font-bold">{maskCpf(ticket.holderCpf)}</p>
                  </div>
                </div>
              </div>

              {/* Picote + Recortes Semicirculares Laterais */}
              <div className="relative flex items-center">
                <div
                  className="w-6 h-6 rounded-full -ml-3 shrink-0"
                  style={{ background: notchBg }}
                />
                <div
                  className="flex-1 border-t-2 border-dashed mx-1"
                  style={{ borderColor: `${palette.primary}66` }}
                />
                <div
                  className="w-6 h-6 rounded-full -mr-3 shrink-0"
                  style={{ background: notchBg }}
                />
              </div>

              {/* CANHOTO DESTACÁVEL (SOBRE + CARIMBA "JÁ VALIDADO" AO BIPAR) */}
              <motion.div
                animate={
                  isValidated
                    ? { y: -12, scale: 0.985 }
                    : { y: 0, scale: 1 }
                }
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="px-5 pt-3 pb-4 text-center space-y-3 relative"
                style={
                  isValidated
                    ? {
                        background: `linear-gradient(135deg, ${palette.primary}22, rgba(16,185,129,0.16))`,
                        borderTop: "2px solid rgba(16,185,129,0.6)",
                      }
                    : undefined
                }
              >
                {!isValidated ? (
                  <>
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60 [writing-mode:vertical-rl] rotate-180">
                        ESCANEAR
                      </span>
                      <StubQrSvg
                        payload={`${ticket.id}|${totp.code}|${totp.bucket}|${ticket.totpSecret.slice(0, 6)}`}
                      />
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-60 [writing-mode:vertical-rl]">
                        TOTP 15s
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p
                        className="font-mono text-xl font-black tracking-[0.28em]"
                        style={{ color: expressLight ? palette.primary : palette.secondary }}
                      >
                        {totp.code}
                      </p>
                      <div className="w-full h-1.5 rounded-full overflow-hidden bg-zinc-500/20">
                        <div
                          className="h-full transition-all duration-1000 ease-linear"
                          style={{
                            width: `${(totp.secondsLeft / 15) * 100}%`,
                            background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary})`,
                          }}
                        />
                      </div>
                      <p className="text-[11px] opacity-65">
                        Renova em {totp.secondsLeft}s • Anti-print ativo (Offline OK)
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3 py-1">
                    <motion.div
                      initial={{ scale: 0.7, rotate: -6, opacity: 0 }}
                      animate={{ scale: 1, rotate: -2, opacity: 1 }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border-2 border-emerald-500 bg-emerald-500/15 text-emerald-400 font-black text-sm uppercase tracking-wider shadow-lg"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Ingresso Já Validado
                    </motion.div>

                    {/* LOG FORENSE DE AUDITORIA (Horário, IP e MAC Origem/Leitura) */}
                    {forensicLog && (
                      <div className="rounded-2xl bg-black/50 border border-white/10 p-3 text-left text-[10.5px] font-mono space-y-1.5 text-zinc-200">
                        <p className="text-[10px] font-sans font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> Log Forense da Validação
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-[#ebcb7f] shrink-0" />
                          <span>Horário: <strong>{forensicLog.validatedAt}</strong></span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-[#b15edb] shrink-0" />
                          <span>IP Origem: <strong>{forensicLog.originIp}</strong></span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Cpu className="w-3 h-3 text-[#b15edb] shrink-0" />
                          <span>MAC/ID Origem: <strong>{forensicLog.originMac}</strong></span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-sky-400 shrink-0" />
                          <span>IP Leitor: <strong>{forensicLog.readerIp}</strong></span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Cpu className="w-3 h-3 text-sky-400 shrink-0" />
                          <span>MAC Leitor: <strong>{forensicLog.readerMac}</strong></span>
                        </p>
                        <p className="text-[9.5px] text-zinc-400 pt-1 border-t border-white/10">
                          {forensicLog.readerDevice} • Método: {forensicLog.method}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Faixa Listrada Inferior */}
              <div
                className="h-2.5 w-full"
                style={{
                  backgroundImage: `repeating-linear-gradient(45deg, ${palette.secondary}, ${palette.secondary} 8px, ${palette.primary} 8px, ${palette.primary} 16px)`,
                }}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
