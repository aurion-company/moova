"use client";

import { useState } from "react";
import { Sparkles, Wand2, CheckCircle2, Ticket, Car, Beer } from "lucide-react";
import type { GeneratedEventDraft } from "@/app/api/ai/event-builder/route";

const EXAMPLE_PROMPTS = [
  'Festival "Sunset Eletrônico" no Setor de Clubes para 800 pessoas, pista R$ 75, camarote open bar R$ 220 e estacionamento R$ 35',
  'Stand-up de sexta na Asa Sul para 300 lugares, ingresso a partir de R$ 50 e setor VIP R$ 110',
  'Congresso Tech Brasília para 500 pessoas, 1º lote R$ 120 e VIP R$ 290 sem open bar',
];

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function PartnerAiEventBuilderPanel({
  onApplyDraft,
}: {
  onApplyDraft?: (draft: GeneratedEventDraft) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<GeneratedEventDraft | null>(null);
  const [applied, setApplied] = useState(false);

  async function handleGenerate(customPrompt?: string) {
    const text = (customPrompt ?? prompt).trim();
    if (!text) return;
    setLoading(true);
    setError(null);
    setApplied(false);

    try {
      const res = await fetch("/api/ai/event-builder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error ?? "Não foi possível gerar o rascunho.");
      } else {
        setDraft(json.draft as GeneratedEventDraft);
      }
    } catch {
      setError("Falha de rede ao chamar o AI Event Builder.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl bg-gradient-to-br from-violet-950/40 via-[#141418] to-[#141418] border border-violet-500/30 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-lime-300">
            <Sparkles className="w-3.5 h-3.5" /> Moova AI Event Builder
          </span>
          <h2 className="text-sm sm:text-base font-black text-white mt-0.5">
            Descreva seu evento em 1 frase — a IA monta os lotes e preços
          </h2>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='Ex: "Festa Sunset no Lago p/ 600 pessoas, pista R$ 80, open bar R$ 210 e estacionamento R$ 35"'
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs sm:text-sm text-white outline-none focus:border-violet-400"
        />
        <button
          type="button"
          disabled={loading || prompt.trim().length < 6}
          onClick={() => handleGenerate()}
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Wand2 className="w-4 h-4" />
          {loading ? "Gerando..." : "Montar com IA"}
        </button>
      </div>

      {/* Prompts de Exemplo */}
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLE_PROMPTS.map((ex, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setPrompt(ex);
              handleGenerate(ex);
            }}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-violet-600/20 border border-white/10 text-zinc-300 cursor-pointer truncate max-w-full"
          >
            {ex.slice(0, 62)}...
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-3.5 py-2 text-xs text-rose-200">
          {error}
        </div>
      )}

      {draft && (
        <div className="rounded-xl bg-[#0B0B0F] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                {draft.category} • {draft.ageRating} • Engine: {draft.engine}
              </span>
              <h3 className="text-base font-black text-white">{draft.title}</h3>
              <p className="text-xs text-zinc-400">
                {draft.venueName} ({draft.neighborhood})
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {draft.barEnabled && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                  <Beer className="w-3 h-3" /> Bar Digital
                </span>
              )}
              {draft.parkingEnabled && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
                  <Car className="w-3 h-3" /> Estacionamento {fmtBRL(draft.parkingPriceCents)}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {draft.tiers.map((tier, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1"
              >
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5 text-violet-400" />
                  {tier.name}
                </p>
                <p className="text-sm font-black text-lime-300">
                  {fmtBRL(tier.priceCents)}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {tier.quantityTotal} un. • Virada por{" "}
                  {tier.batchTurnRule === "STOCK" ? "Estoque" : "Data"}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <p className="text-[11px] text-zinc-400">
              Capacidade total estimada:{" "}
              <strong className="text-white">
                {draft.tiers.reduce((a, t) => a + t.quantityTotal, 0)} ingressos
              </strong>
            </p>
            <button
              type="button"
              onClick={() => {
                onApplyDraft?.(draft);
                setApplied(true);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                applied
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-lime-400 hover:bg-lime-300 text-zinc-950"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {applied ? "Estrutura Aplicada ao Evento!" : "Aplicar Rascunho"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
