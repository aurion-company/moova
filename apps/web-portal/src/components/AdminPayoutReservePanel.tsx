"use client";

import { useMemo, useState } from "react";
import {
  ShieldCheck,
  Zap,
  CreditCard,
  Lock,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import {
  PAYOUT_RESERVE_RULES,
  calculatePayoutSchedule,
  type PayoutReserveTierRule,
  type ProducerRiskTier,
} from "@moova/shared-types";

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

const TIER_ORDER: ProducerRiskTier[] = [
  "NEW_PRODUCER",
  "VERIFIED",
  "GOLD_PARTNER",
];

export function AdminPayoutReservePanel({
  onSaved,
}: {
  onSaved?: (msg: string) => void;
}) {
  const [rules, setRules] = useState<
    Record<ProducerRiskTier, PayoutReserveTierRule>
  >(() => ({
    NEW_PRODUCER: { ...PAYOUT_RESERVE_RULES.NEW_PRODUCER },
    VERIFIED: { ...PAYOUT_RESERVE_RULES.VERIFIED },
    GOLD_PARTNER: { ...PAYOUT_RESERVE_RULES.GOLD_PARTNER },
  }));

  const [simTier, setSimTier] = useState<ProducerRiskTier>("VERIFIED");
  const [simMethod, setSimMethod] = useState<"PIX" | "CREDIT_CARD">("CREDIT_CARD");
  const [simAmountReais, setSimAmountReais] = useState(50000);

  const simResult = useMemo(
    () =>
      calculatePayoutSchedule({
        netProducerAmountCents: Math.max(0, Math.round(simAmountReais * 100)),
        paymentMethod: simMethod,
        producerTier: simTier,
        customRule: rules[simTier],
      }),
    [simAmountReais, simMethod, simTier, rules]
  );

  function updateRuleField(
    tier: ProducerRiskTier,
    field: keyof PayoutReserveTierRule,
    value: number
  ) {
    setRules((prev) => {
      const current = { ...prev[tier], [field]: value };
      // Garante que soma PIX = 100% e soma Cartão = 100%
      if (field === "pixImmediatePercent") {
        const clamped = Math.max(0, Math.min(100 - current.pixReservePercent, value));
        current.pixImmediatePercent = clamped;
        current.pixPostEventPercent = Math.max(
          0,
          100 - clamped - current.pixReservePercent
        );
      }
      if (field === "cardImmediatePercent") {
        const clamped = Math.max(
          0,
          Math.min(100 - current.cardRollingReservePercent, value)
        );
        current.cardImmediatePercent = clamped;
        current.cardPostEventPercent = Math.max(
          0,
          100 - clamped - current.cardRollingReservePercent
        );
      }
      if (field === "cardRollingReservePercent") {
        const clamped = Math.max(0, Math.min(50, value));
        current.cardRollingReservePercent = clamped;
        const maxImmediate = Math.max(0, 100 - clamped);
        current.cardImmediatePercent = Math.min(
          current.cardImmediatePercent,
          maxImmediate
        );
        current.cardPostEventPercent = Math.max(
          0,
          100 - current.cardImmediatePercent - clamped
        );
      }
      return { ...prev, [tier]: current };
    });
  }

  return (
    <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-lime-400/15 text-lime-300 text-[10px] font-black uppercase">
              <Zap className="w-3 h-3" /> PIX D+1 Competitivo
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 text-[10px] font-black uppercase">
              <Lock className="w-3 h-3" /> Cartão Rolling Reserve Anti-Chargeback
            </span>
          </div>
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-violet-400" />
            Régua de Reserva de Repasse por Nível de Produtor
          </h2>
          <p className="text-xs text-zinc-400 max-w-3xl">
            Configure quanto é liberado rápido no <strong className="text-lime-300">PIX</strong> (risco quase zero) vs. quanto fica retido no <strong className="text-amber-300">Cartão de Crédito</strong> (garantia até D+2 pós-evento + Rolling Reserve contra chargebacks tardios + gatilho 3DS 2.0).
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onSaved?.(
              "Régua de Reserva de Repasse (PIX D+1 + Cartão Rolling Reserve) salva para novas liquidações!"
            )
          }
          className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" /> Salvar Régua Global
        </button>
      </div>

      {/* Cards Editáveis por Nível do Produtor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {TIER_ORDER.map((tierKey) => {
          const r = rules[tierKey];
          return (
            <div
              key={tierKey}
              className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-4 text-xs"
            >
              <div>
                <p className="font-black text-sm text-white">{r.label}</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">{r.criteria}</p>
              </div>

              {/* Bloco PIX */}
              <div className="rounded-xl bg-lime-400/[0.06] border border-lime-400/25 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-lime-300 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> PIX
                  </span>
                  <span className="font-mono text-lime-200 font-bold">
                    Taxa {r.pixFeePercent.toFixed(2)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[10px] text-zinc-400 block">
                      Libera D+1 (%)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={r.pixImmediatePercent}
                      onChange={(e) =>
                        updateRuleField(
                          tierKey,
                          "pixImmediatePercent",
                          Number(e.target.value)
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#141418] border border-white/10 text-white font-mono"
                    />
                  </label>
                  <div className="space-y-1">
                    <span className="text-[10px] text-zinc-400 block">
                      Pós-Evento / Reserva
                    </span>
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#141418]/60 border border-white/5 text-zinc-300 font-mono">
                      {r.pixPostEventPercent}% / {r.pixReservePercent}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Bloco Cartão */}
              <div className="rounded-xl bg-amber-400/[0.06] border border-amber-400/25 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-black text-amber-300 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" /> Cartão (Chargeback)
                  </span>
                  <span className="font-mono text-amber-200 font-bold">
                    Taxa {r.cardFeePercent.toFixed(1)}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="text-[10px] text-zinc-400 block">
                      Antec. (%)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      value={r.cardImmediatePercent}
                      onChange={(e) =>
                        updateRuleField(
                          tierKey,
                          "cardImmediatePercent",
                          Number(e.target.value)
                        )
                      }
                      className="w-full px-2 py-1.5 rounded-lg bg-[#141418] border border-white/10 text-white font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-amber-300 block">
                      Reserva (%)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={r.cardRollingReservePercent}
                      onChange={(e) =>
                        updateRuleField(
                          tierKey,
                          "cardRollingReservePercent",
                          Number(e.target.value)
                        )
                      }
                      className="w-full px-2 py-1.5 rounded-lg bg-[#141418] border border-amber-400/35 text-amber-200 font-mono font-bold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-zinc-400 block">
                      Dias Trava
                    </span>
                    <input
                      type="number"
                      min={15}
                      max={90}
                      value={r.cardRollingReserveDays}
                      onChange={(e) =>
                        updateRuleField(
                          tierKey,
                          "cardRollingReserveDays",
                          Math.max(15, Number(e.target.value))
                        )
                      }
                      className="w-full px-2 py-1.5 rounded-lg bg-[#141418] border border-white/10 text-white font-mono"
                    />
                  </label>
                </div>
                <p className="text-[10px] text-zinc-400 flex items-center justify-between pt-1">
                  <span>D+2 pós-evento: {r.cardPostEventPercent}%</span>
                  <span className="text-sky-300 font-bold">
                    3DS2 ≥ {fmtBRL(r.card3dsThresholdCents)}
                  </span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Simulador Live de Liquidação */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0A0A0C] to-[#171225] border border-violet-500/30 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-lime-400" />
            Simulador de Liquidação &amp; Proteção Anti-Chargeback
          </h3>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={simTier}
              onChange={(e) => setSimTier(e.target.value as ProducerRiskTier)}
              className="px-3 py-1.5 rounded-lg bg-[#141418] border border-white/15 text-white font-bold"
            >
              {TIER_ORDER.map((t) => (
                <option key={t} value={t}>
                  {rules[t].label}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-lg bg-[#141418] border border-white/15 p-0.5">
              <button
                type="button"
                onClick={() => setSimMethod("PIX")}
                className={`px-3 py-1 rounded-md font-bold cursor-pointer ${
                  simMethod === "PIX"
                    ? "bg-lime-400 text-zinc-950"
                    : "text-zinc-400"
                }`}
              >
                PIX
              </button>
              <button
                type="button"
                onClick={() => setSimMethod("CREDIT_CARD")}
                className={`px-3 py-1 rounded-md font-bold cursor-pointer ${
                  simMethod === "CREDIT_CARD"
                    ? "bg-amber-400 text-zinc-950"
                    : "text-zinc-400"
                }`}
              >
                Cartão
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-[#141418] border border-white/15 rounded-lg px-2.5 py-1">
              <span className="text-zinc-400">Líquido Produtor R$</span>
              <input
                type="number"
                min={100}
                step={1000}
                value={simAmountReais}
                onChange={(e) =>
                  setSimAmountReais(Math.max(0, Number(e.target.value)))
                }
                className="w-24 bg-transparent text-white font-mono font-bold outline-none text-right"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[#141418] border border-lime-400/30 p-3.5">
            <p className="text-zinc-400">{simResult.immediateReleaseLabel}</p>
            <p className="text-xl font-black text-lime-300 mt-1">
              {fmtBRL(simResult.immediateReleaseCents)}
            </p>
          </div>
          <div className="rounded-xl bg-[#141418] border border-violet-500/30 p-3.5">
            <p className="text-zinc-400">Liberado D+2 Pós-Evento</p>
            <p className="text-xl font-black text-violet-300 mt-1">
              {fmtBRL(simResult.postEventReleaseCents)}
            </p>
          </div>
          <div className="rounded-xl bg-[#141418] border border-amber-400/30 p-3.5">
            <p className="text-zinc-400">
              Rolling Reserve ({simResult.rollingReserveDays}d Chargeback/MED)
            </p>
            <p className="text-xl font-black text-amber-300 mt-1">
              {fmtBRL(simResult.rollingReserveCents)}
            </p>
          </div>
        </div>

        <p className="text-[11px] text-zinc-300 leading-relaxed">
          {simResult.riskSummary}
        </p>
      </div>
    </div>
  );
}
