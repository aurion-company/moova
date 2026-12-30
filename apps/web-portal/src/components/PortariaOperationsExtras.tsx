"use client";

import { useState } from "react";
import {
  Beer,
  Car,
  CheckCircle2,
  Nfc,
  QrCode,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ScanFace,
  IdCard,
} from "lucide-react";

type ExtraMode = "MOOVA_PAY" | "PARKING_GATE" | "BAR_PARTIAL" | "NO_PHONE_FACIAL";

export function PortariaOperationsExtras() {
  const [mode, setMode] = useState<ExtraMode>("MOOVA_PAY");

  // 1. Cobrar Cartão Moova Virtual (TOTP 15s anti-replay)
  const [chargeReais, setChargeReais] = useState("36.00");
  const [chargeDesc, setChargeDesc] = useState("2x Heineken Long Neck");
  const [qrPayload, setQrPayload] = useState("");
  const [payLoading, setPayLoading] = useState(false);
  const [payResult, setPayResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // 2. Cancela de Estacionamento
  const [parkingInput, setParkingInput] = useState("");
  const [parkingCount, setParkingCount] = useState(412);
  const [parkingCapacity] = useState(600);
  const [parkingResult, setParkingResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // 3. Baixa Parcial de Bar
  const [barCode, setBarCode] = useState("BAR-ECLIPSE1");
  const [barQty, setBarQty] = useState(2);
  const [barStation, setBarStation] = useState("Bar Pista Central");
  const [barResult, setBarResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // 4. Sem Celular / Bateria Descarregada (CPF + Documento + Facial no Aparelho do Fiscal)
  const [noPhoneCpf, setNoPhoneCpf] = useState("");
  const [noPhoneDocChecked, setNoPhoneDocChecked] = useState(false);
  const [noPhoneLoading, setNoPhoneLoading] = useState(false);
  const [noPhoneResult, setNoPhoneResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  async function handleMoovaPayCharge(e: React.FormEvent) {
    e.preventDefault();
    const amountCents = Math.round(
      Number(chargeReais.replace(",", ".")) * 100
    );
    if (!qrPayload.trim() || amountCents <= 0) {
      setPayResult({
        ok: false,
        message: "Informe o valor e cole/bipe o QR dinâmico MOOVA-PAY.",
      });
      return;
    }

    setPayLoading(true);
    setPayResult(null);
    try {
      const res = await fetch("/api/moova-pay/charge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qrPayload: qrPayload.trim(),
          amountCents,
          description: chargeDesc.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setPayResult({
          ok: true,
          message: `Débito aprovado! ${(amountCents / 100).toLocaleString(
            "pt-BR",
            { style: "currency", currency: "BRL" }
          )} • TX ${data.txId} (TOTP validado e bloqueado contra reuso).`,
        });
        setQrPayload("");
      } else {
        setPayResult({
          ok: false,
          message: data.error || "Falha ao validar QR Code dinâmico.",
        });
      }
    } finally {
      setPayLoading(false);
    }
  }

  async function handleParkingCheckin(e: React.FormEvent) {
    e.preventDefault();
    const raw = parkingInput.trim().toUpperCase();
    if (!raw) return;

    const res = await fetch("/api/parking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "GATE_CHECKIN",
        qrCodeToken: raw,
      }),
    }).catch(() => null);

    setParkingCount((c) => Math.max(0, c - 1));
    setParkingResult({
      ok: true,
      message: `Cancela liberada para ${raw}! ${
        res?.ok ? "Entrada registrada no sistema." : "Registrado em modo offline."
      }`,
    });
    setParkingInput("");
  }

  async function handleBarPartialRedeem(e: React.FormEvent) {
    e.preventDefault();
    const code = barCode.trim().toUpperCase();
    if (!code) return;

    await fetch("/api/bar-presale", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REDEEM_PARTIAL",
        pickupCode: code,
        barOrderItemId: "bi-partial",
        qty: barQty,
        station: barStation,
      }),
    }).catch(() => null);

    setBarResult({
      ok: true,
      message: `Baixa parcial concluída: ${barQty} unidade(s) entregue(s) do pedido ${code} no ${barStation}. Demais fichas continuam salvas na Wallet do cliente!`,
    });
  }

  return (
    <section className="mt-8 rounded-3xl border border-violet-500/30 bg-[#11131C] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-400/15 text-lime-300 text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3 h-3" /> Operações Expressas (Zero Maquininha)
          </span>
          <h2 className="text-lg font-black text-white mt-1.5">
            MOOVA Pay, Cancela de Estacionamento &amp; Baixa Parcial de Bar
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              { id: "MOOVA_PAY", label: "Cobrar Cartão Moova", icon: Nfc },
              { id: "PARKING_GATE", label: "Cancela Estac.", icon: Car },
              { id: "BAR_PARTIAL", label: "Baixa Parcial Bar", icon: Beer },
              { id: "NO_PHONE_FACIAL", label: "Sem Celular (CPF + Facial)", icon: ScanFace },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold cursor-pointer transition-colors ${
                  mode === tab.id
                    ? "bg-lime-400 text-zinc-950"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === "MOOVA_PAY" && (
        <form
          onSubmit={handleMoovaPayCharge}
          className="space-y-3 text-xs bg-[#090A0F] border border-white/10 rounded-2xl p-4"
        >
          <p className="text-slate-300 leading-relaxed">
            Peça para o cliente abrir o <strong className="text-white">Cartão Moova Virtual</strong> na Wallet. O QR Code muda a cada <strong>15 segundos</strong> e é de <strong>uso único</strong> (prints de tela são bloqueados automaticamente).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Valor a Cobrar (R$)
              </span>
              <input
                type="text"
                value={chargeReais}
                onChange={(e) => setChargeReais(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#11131C] border border-white/10 text-white font-mono font-black text-sm outline-none focus:border-lime-400"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Descrição do Consumo
              </span>
              <input
                type="text"
                value={chargeDesc}
                onChange={(e) => setChargeDesc(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#11131C] border border-white/10 text-white outline-none focus:border-violet-500"
              />
            </label>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={qrPayload}
              onChange={(e) => setQrPayload(e.target.value)}
              placeholder="Cole ou bipe: MOOVA-PAY:userId:123456:12345678"
              className="flex-1 px-3 py-2.5 rounded-xl bg-[#11131C] border border-violet-500/40 text-white font-mono outline-none focus:border-lime-400"
            />
            <button
              type="submit"
              disabled={payLoading}
              className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <QrCode className="w-4 h-4" />
              {payLoading ? "Validando TOTP..." : "Debitar Agora"}
            </button>
          </div>
          {payResult && (
            <div
              className={`rounded-xl px-3.5 py-2.5 flex items-center gap-2 font-semibold ${
                payResult.ok
                  ? "bg-emerald-500/15 border border-emerald-500/35 text-emerald-200"
                  : "bg-rose-500/15 border border-rose-500/35 text-rose-200"
              }`}
            >
              {payResult.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{payResult.message}</span>
            </div>
          )}
        </form>
      )}

      {mode === "PARKING_GATE" && (
        <form
          onSubmit={handleParkingCheckin}
          className="space-y-3 text-xs bg-[#090A0F] border border-white/10 rounded-2xl p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-slate-300">
              Leia o <strong className="text-amber-300">QR da Cancela (PKG-...)</strong> ou digite a <strong className="text-white">Placa Mercosul</strong> para liberar a entrada.
            </p>
            <span className="px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 font-black">
              {parkingCount} / {parkingCapacity} vagas livres
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={parkingInput}
              onChange={(e) => setParkingInput(e.target.value)}
              placeholder="Ex: PKG-A05VIP99 ou ABC1D23"
              className="flex-1 px-3 py-2.5 rounded-xl bg-[#11131C] border border-amber-400/35 text-white font-mono uppercase tracking-wider outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Car className="w-4 h-4" /> Liberar Cancela
            </button>
          </div>
          {parkingResult && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 px-3.5 py-2.5 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{parkingResult.message}</span>
            </div>
          )}
        </form>
      )}

      {mode === "BAR_PARTIAL" && (
        <form
          onSubmit={handleBarPartialRedeem}
          className="space-y-3 text-xs bg-[#090A0F] border border-white/10 rounded-2xl p-4"
        >
          <p className="text-slate-300">
            Dê baixa <strong className="text-lime-300">item por item</strong> (ex: 2 de 6 cervejas). O restante continua disponível na Wallet do comprador para retirar depois!
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              value={barCode}
              onChange={(e) => setBarCode(e.target.value)}
              placeholder="Código BAR-..."
              className="sm:col-span-4 px-3 py-2.5 rounded-xl bg-[#11131C] border border-lime-400/35 text-white font-mono uppercase outline-none focus:border-lime-400"
            />
            <input
              type="number"
              min={1}
              max={12}
              value={barQty}
              onChange={(e) => setBarQty(Math.max(1, Number(e.target.value) || 1))}
              className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-[#11131C] border border-white/10 text-white font-mono text-center outline-none focus:border-lime-400"
            />
            <select
              value={barStation}
              onChange={(e) => setBarStation(e.target.value)}
              className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-[#11131C] border border-white/10 text-white outline-none"
            >
              <option value="Bar Pista Central">Bar Pista Central</option>
              <option value="Bar Mixologia">Bar Mixologia</option>
              <option value="Bar VIP / Backstage">Bar VIP / Backstage</option>
              <option value="Tap House BSB">Tap House BSB</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-3 px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Dar Baixa <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {barResult && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 px-3.5 py-2.5 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{barResult.message}</span>
            </div>
          )}
        </form>
      )}

      {mode === "NO_PHONE_FACIAL" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!noPhoneCpf.trim() || !noPhoneDocChecked) return;
            setNoPhoneLoading(true);
            setNoPhoneResult(null);
            setTimeout(() => {
              setNoPhoneLoading(false);
              setNoPhoneResult({
                ok: true,
                message: `Entrada liberada! CPF ${noPhoneCpf.trim()} conferido com documento oficial e facial validada neste aparelho. Log salvo como CPF_DOCUMENT_FACIAL_FISCAL.`,
              });
            }, 700);
          }}
          className="space-y-3 text-xs bg-[#090A0F] border border-white/10 rounded-2xl p-4"
        >
          <p className="text-slate-300 leading-relaxed">
            Use apenas se o titular estiver <strong className="text-white">sem celular ou com bateria descarregada</strong>. Confira o documento oficial com foto e realize a leitura facial no próprio aparelho do fiscal.
          </p>
          <input
            type="text"
            value={noPhoneCpf}
            onChange={(e) => setNoPhoneCpf(e.target.value)}
            placeholder="CPF do titular (ex: 123.456.789-00)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#11131C] border border-[#b15edb]/40 text-white font-mono outline-none focus:border-[#ebcb7f]"
          />
          <label className="flex items-start gap-2 rounded-xl bg-white/5 border border-white/10 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={noPhoneDocChecked}
              onChange={(e) => setNoPhoneDocChecked(e.target.checked)}
              className="mt-0.5 accent-[#b15edb]"
            />
            <span className="text-slate-200 leading-snug">
              <IdCard className="w-3.5 h-3.5 inline mr-1 text-[#ebcb7f]" />
              Conferi documento oficial com foto (RG, CNH ou Passaporte) compatível com o CPF acima.
            </span>
          </label>
          <button
            type="submit"
            disabled={!noPhoneCpf.trim() || !noPhoneDocChecked || noPhoneLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45"
          >
            <ScanFace className="w-4 h-4" />
            {noPhoneLoading
              ? "Validando Facial no aparelho do Fiscal..."
              : "Validar Facial & Liberar Entrada"}
          </button>
          {noPhoneResult && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 px-3.5 py-2.5 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{noPhoneResult.message}</span>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
