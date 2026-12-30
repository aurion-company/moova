"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  CheckCircle2,
  Clock,
  Lock,
  QrCode,
  ShieldCheck,
  Copy,
  UserPlus,
  X,
  Sparkles,
  Check,
} from "lucide-react";

interface LoungeShareMember {
  id: string;
  nickname: string;
  name: string;
  status: "PAID" | "PENDING";
  paidAt?: string;
  individualQrToken: string;
}

interface SquadLoungeSplitPanelProps {
  isLight: boolean;
  eventTitle?: string;
}

function MiniQrSvg({ token, sizeClass = "w-36 h-36" }: { token: string; sizeClass?: string }) {
  const size = 21;
  const cells = useMemo(() => {
    const out: boolean[] = [];
    let seed = 0;
    for (let i = 0; i < token.length; i++) {
      seed = (seed * 31 + token.charCodeAt(i)) >>> 0;
    }
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const tl = r < 7 && c < 7;
        const tr = r < 7 && c >= size - 7;
        const bl = r >= size - 7 && c < 7;
        if (tl || tr || bl) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const center = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          out.push(border || center);
        } else {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          out.push((seed & 1) === 1);
        }
      }
    }
    return out;
  }, [token]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={`${sizeClass} mx-auto rounded-xl bg-white p-2 shadow-inner`}
    >
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % size}
            y={Math.floor(idx / size)}
            width={1}
            height={1}
            fill="#0A0A0C"
          />
        ) : null
      )}
    </svg>
  );
}

const LOUNGE_PRESETS = [
  {
    id: "camarote-vip-04",
    label: "Camarote VIP #04 (Frente ao Palco)",
    totalCents: 240000,
    areaCode: "LOUNGE-CAM04",
  },
  {
    id: "lounge-deck-09",
    label: "Lounge Privativo Deck #09 (+2 Garrafas)",
    totalCents: 180000,
    areaCode: "LOUNGE-DCK09",
  },
  {
    id: "area-separada-b2",
    label: "Área Separada Backstage B2 (6 pessoas)",
    totalCents: 300000,
    areaCode: "LOUNGE-BSB02",
  },
];

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function SquadLoungeSplitPanel({
  isLight,
  eventTitle = "ECLIPSE // Open Air Techno",
}: SquadLoungeSplitPanelProps) {
  const [selectedPresetId, setSelectedPresetId] = useState(LOUNGE_PRESETS[0].id);
  const [members, setMembers] = useState<LoungeShareMember[]>([
    {
      id: "m-ana",
      nickname: "ana.clara",
      name: "Ana Clara",
      status: "PAID",
      paidAt: "Pago via App • Pix",
      individualQrToken: "ID-CAM04-ANACLARA-9F2A",
    },
    {
      id: "m-bruno",
      nickname: "bruno.costa",
      name: "Bruno Costa",
      status: "PAID",
      paidAt: "Pago via App • Pix",
      individualQrToken: "ID-CAM04-BRUNOC-4B1C",
    },
    {
      id: "m-carla",
      nickname: "carla.ribeiro",
      name: "Carla Ribeiro",
      status: "PENDING",
      individualQrToken: "ID-CAM04-CARLAR-7D8E",
    },
    {
      id: "m-diego",
      nickname: "diego.nunes",
      name: "Diego Nunes",
      status: "PENDING",
      individualQrToken: "ID-CAM04-DIEGON-2E5F",
    },
  ]);
  const [newNick, setNewNick] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrModal, setQrModal] = useState<{
    title: string;
    subtitle: string;
    token: string;
    badge: string;
  } | null>(null);

  const preset =
    LOUNGE_PRESETS.find((p) => p.id === selectedPresetId) ?? LOUNGE_PRESETS[0];

  const shareCents = Math.round(preset.totalCents / Math.max(1, members.length));
  const paidCount = members.filter((m) => m.status === "PAID").length;
  const allPaid = members.length > 0 && paidCount === members.length;
  const progressPercent = Math.round((paidCount / Math.max(1, members.length)) * 100);
  const masterLoungeQrToken = `${preset.areaCode}-VALIDATED-${members.length}PAX`;

  function handlePayMemberShare(memberId: string) {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              status: "PAID",
              paidAt: `Pago via App • ${new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })}`,
            }
          : m
      )
    );
  }

  function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    const clean = newNick
      .trim()
      .replace(/^@+/, "")
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, "");
    if (clean.length < 3) return;
    if (members.some((m) => m.nickname === clean)) return;
    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        nickname: clean,
        name: `@${clean}`,
        status: "PENDING",
        individualQrToken: `ID-${preset.areaCode.slice(-5)}-${clean.toUpperCase().slice(0, 6)}-${Math.floor(1000 + Math.random() * 8999)}`,
      },
    ]);
    setNewNick("");
  }

  return (
    <div
      className={`rounded-3xl border p-5 sm:p-6 space-y-5 transition-colors ${
        isLight
          ? "bg-gradient-to-br from-amber-50/70 via-white to-violet-50/70 border-amber-300/60 shadow-sm"
          : "bg-gradient-to-br from-amber-950/30 via-[#141418] to-violet-950/40 border-amber-400/30 shadow-xl"
      }`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-300 text-[10px] font-black uppercase tracking-wider">
              <Crown className="w-3 h-3" /> Compra Conjunta Anti-Calote
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                allPaid
                  ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300"
                  : "bg-violet-500/15 text-violet-600 dark:text-violet-300"
              }`}
            >
              {allPaid ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> Camarote Validado
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3" /> Aguardando todos pagarem ({paidCount}/{members.length})
                </>
              )}
            </span>
          </div>
          <h3 className="text-lg font-black flex items-center gap-2">
            Camarote, Lounge &amp; Área Separada no Rateio
          </h3>
          <p className={`text-xs ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
            Só valida quando <strong>100% do grupo pagar pelo App</strong>. Ao concluir, libera o{" "}
            <strong>QR Code Master do Camarote</strong> + <strong>1 QR Individual por ID</strong> para cada participante.
          </p>
        </div>

        <select
          value={selectedPresetId}
          onChange={(e) => setSelectedPresetId(e.target.value)}
          className={`px-3 py-2 rounded-xl border text-xs font-bold outline-none cursor-pointer ${
            isLight
              ? "bg-white border-zinc-200 text-zinc-900"
              : "bg-[#0A0A0C] border-white/15 text-white"
          }`}
        >
          {LOUNGE_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} — {fmtBRL(p.totalCents)}
            </option>
          ))}
        </select>
      </div>

      {/* Progresso de Pagamento Coletivo */}
      <div
        className={`rounded-2xl border p-4 space-y-2.5 ${
          isLight ? "bg-white border-zinc-200" : "bg-[#0A0A0C] border-white/10"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold">
            {preset.label} • <span className="opacity-70">{eventTitle}</span>
          </span>
          <span className="font-black text-violet-500">
            {fmtBRL(shareCents)} / pessoa ({fmtBRL(preset.totalCents)} total)
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className={`h-full rounded-full ${
              allPaid
                ? "bg-gradient-to-r from-emerald-500 to-lime-400"
                : "bg-gradient-to-r from-violet-600 to-amber-400"
            }`}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] opacity-75">
          <span>
            {allPaid
              ? "100% quitado pelo App! QR Master + QRs individuais liberados."
              : `Faltam ${members.length - paidCount} pagamento(s) para validar a reserva (ninguém leva calote).`}
          </span>
          <span className="font-mono font-bold">{progressPercent}%</span>
        </div>
      </div>

      {/* Lista de Participantes (@nickname) + Pagamento Individual */}
      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.id}
            className={`rounded-2xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
              isLight ? "bg-white border-zinc-200" : "bg-[#0A0A0C] border-white/10"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 ${
                  m.status === "PAID"
                    ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300"
                    : "bg-amber-400/20 text-amber-600 dark:text-amber-300"
                }`}
              >
                {m.status === "PAID" ? <Check className="w-3 h-3" aria-hidden="true" /> : "…"}
              </div>
              <div className="min-w-0">
                <p className="font-bold truncate">
                  @{m.nickname}{" "}
                  <span className="font-normal opacity-65">({fmtBRL(shareCents)})</span>
                </p>
                <p className="text-[10.5px] opacity-65">
                  {m.status === "PAID" ? m.paidAt : "Aguardando pagamento no App"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {m.status === "PENDING" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `https://moovatickets.com.br/rateio/${preset.areaCode}/@${m.nickname}`
                      );
                      setCopiedId(m.id);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 border border-current/15 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedId === m.id ? "Copiado!" : "Link Pix"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePayMemberShare(m.id)}
                    className="px-3 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-[11px] font-black cursor-pointer"
                  >
                    Pagar Cota no App
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!allPaid}
                  onClick={() =>
                    setQrModal({
                      title: `QR Individual • @${m.nickname}`,
                      subtitle: `Confirmação pessoal de ID para ${preset.label}`,
                      token: m.individualQrToken,
                      badge: "QR INDIVIDUAL (ID VERIFICADO)",
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-black inline-flex items-center gap-1.5 transition-colors ${
                    allPaid
                      ? "bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
                      : "bg-zinc-200 dark:bg-white/5 text-zinc-500 cursor-not-allowed"
                  }`}
                >
                  {allPaid ? <QrCode className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {allPaid ? "QR Individual ID" : "Bloqueado até 100%"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Adicionar Amigo por @nickname */}
      <form onSubmit={handleAddMember} className="flex gap-2 text-xs">
        <input
          type="text"
          value={newNick}
          onChange={(e) => setNewNick(e.target.value)}
          placeholder="Convidar amigo por @nickname (divide o valor automaticamente)"
          className={`flex-1 px-3.5 py-2 rounded-xl border outline-none focus:border-violet-500 font-mono ${
            isLight
              ? "bg-white border-zinc-200 text-zinc-900"
              : "bg-[#0A0A0C] border-white/10 text-white"
          }`}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      {/* Liberação Dupla: QR Master do Camarote + QRs Individuais */}
      {allPaid ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-r from-emerald-500/20 via-lime-400/15 to-violet-600/20 border border-emerald-400/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-0.5 text-xs">
            <p className="font-black text-emerald-600 dark:text-lime-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Camarote Validado! 2 Camadas de QR Code Ativas
            </p>
            <p className="opacity-80">
              1 QR Master do espaço (<strong>{preset.areaCode}</strong>) + {members.length} QRs individuais por ID na Wallet de cada amigo.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setQrModal({
                title: preset.label,
                subtitle: `${eventTitle} • ${members.length} participantes quitados`,
                token: masterLoungeQrToken,
                badge: "QR MASTER DO CAMAROTE / LOUNGE",
              })
            }
            className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-md"
          >
            <QrCode className="w-4 h-4" /> Abrir QR Master do Camarote
          </button>
        </motion.div>
      ) : (
        <div
          className={`rounded-2xl border border-dashed p-3.5 text-xs flex items-center gap-2.5 ${
            isLight
              ? "border-amber-300 bg-amber-50/70 text-amber-900"
              : "border-amber-400/30 bg-amber-400/5 text-amber-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            <strong>Proteção Anti-Calote:</strong> os QRs do Camarote e de cada ID individual só são gerados quando todos pagarem sua cota.
          </span>
        </div>
      )}

      {/* Modal QR Code (Master ou Individual ID) */}
      <AnimatePresence>
        {qrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl bg-[#141418] text-white border border-lime-400/40 p-6 text-center space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-lime-400/20 text-lime-300 text-[10px] font-black uppercase">
                  {qrModal.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setQrModal(null)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div>
                <h4 className="font-black text-lg">{qrModal.title}</h4>
                <p className="text-xs text-zinc-400 mt-0.5">{qrModal.subtitle}</p>
              </div>
              <MiniQrSvg token={qrModal.token} sizeClass="w-44 h-44" />
              <p className="font-mono text-xs text-lime-300 font-bold">
                {qrModal.token}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
