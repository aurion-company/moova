"use client";

import { useState } from "react";
import { Zap, Landmark, CheckCircle2, Link2, ShieldCheck } from "lucide-react";

type PayoutMode = "SPLIT_NATIVE" | "BYO_GATEWAY";
type ByoProvider = "MERCADO_PAGO" | "ASAAS" | "PAGSEGURO";

export function PartnerByoGatewayPanel() {
  const [payoutMode, setPayoutMode] = useState<PayoutMode>("SPLIT_NATIVE");
  const [provider, setProvider] = useState<ByoProvider>("MERCADO_PAGO");
  const [accountId, setAccountId] = useState("");
  const [connected, setConnected] = useState(false);

  return (
    <div className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-lime-300" />
            Modelo de Recebimento: Split Nativo vs. BYO Gateway (Na Hora)
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Escolha entre o Split Automático Moova (sem bitributação) ou conectar sua própria conta Mercado Pago / Asaas / PagSeguro para receber instantaneamente.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setPayoutMode("SPLIT_NATIVE")}
          className={`p-4 rounded-xl border text-left space-y-1.5 cursor-pointer transition-all ${
            payoutMode === "SPLIT_NATIVE"
              ? "bg-violet-600/20 border-violet-500 text-white"
              : "bg-white/5 border-white/10 text-zinc-400 hover:border-white/25"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-violet-400" /> Split Nativo Moova
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200">
              Recomendado
            </span>
          </div>
          <p className="text-[11px] opacity-85">
            Sem bitributação (NF-e apenas da taxa Moova), antecipação em 1 clique e suporte a até 3 cartões.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setPayoutMode("BYO_GATEWAY")}
          className={`p-4 rounded-xl border text-left space-y-1.5 cursor-pointer transition-all ${
            payoutMode === "BYO_GATEWAY"
              ? "bg-lime-400/15 border-lime-400 text-white"
              : "bg-white/5 border-white/10 text-zinc-400 hover:border-white/25"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-black flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-lime-300" /> BYO Gateway (Recebimento Imediato)
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-400/20 text-lime-200">
              Cai na hora
            </span>
          </div>
          <p className="text-[11px] opacity-85">
            Conecte sua conta Mercado Pago, Asaas ou PagSeguro: o valor líquido cai direto na sua conta a cada venda.
          </p>
        </button>
      </div>

      {payoutMode === "BYO_GATEWAY" && (
        <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "MERCADO_PAGO", label: "Mercado Pago" },
                { id: "ASAAS", label: "Asaas" },
                { id: "PAGSEGURO", label: "PagSeguro" },
              ] as const
            ).map((gw) => (
              <button
                key={gw.id}
                type="button"
                onClick={() => {
                  setProvider(gw.id);
                  setConnected(false);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                  provider === gw.id
                    ? "bg-lime-400 text-zinc-950 border-lime-400"
                    : "bg-white/5 border-white/10 text-zinc-300"
                }`}
              >
                {gw.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder={`Collector / Wallet ID da sua conta ${provider}`}
              className="flex-1 px-3 py-2 rounded-lg bg-[#141418] border border-white/10 text-xs text-white outline-none focus:border-lime-400"
            />
            <button
              type="button"
              onClick={() => setConnected(true)}
              className="px-4 py-2 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Link2 className="w-3.5 h-3.5" />
              {connected ? "Conta Conectada" : "Conectar Conta OAuth"}
            </button>
          </div>

          {connected && (
            <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/35 px-3 py-2 text-[11px] text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                <strong>{provider}</strong> vinculado em modo BYO Gateway (
                {accountId.trim() || "OAuth Sandbox"}). A taxa Moova será retida automaticamente via application_fee.
              </span>
            </div>
          )}

          <p className="text-[10.5px] text-zinc-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
            As tarifas de processamento do seu gateway incidem conforme o plano da sua conta conectada.
          </p>
        </div>
      )}
    </div>
  );
}
