"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User, Ticket, FileText, ArrowLeft, CheckCircle2, ScanFace, Trash2, ShieldCheck, AlertTriangle } from "lucide-react";
import { BiometricCaptureModal } from "@/components/BiometricCaptureModal";
import {
  deleteLocalBiometrics,
  loadLocalBiometrics,
  type BiometricProfile,
} from "@/lib/biometrics";
import { USER_AREA_I18N, useMoovaLang } from "@/lib/i18n";

export default function ContaPage() {
  const activeLang = useMoovaLang();
  const ut = USER_AREA_I18N[activeLang];
  const [subTab, setSubTab] = useState<"DADOS" | "ENDERECO" | "BIOMETRIA">("DADOS");
  const [requestSent, setRequestSent] = useState<string | null>(null);
  const [biometrics, setBiometrics] = useState<BiometricProfile | null>(null);
  const [bioModalOpen, setBioModalOpen] = useState(false);
  const [bioNotice, setBioNotice] = useState<string | null>(null);
  const [bioError, setBioError] = useState<string | null>(null);
  // Estado antifraude da conta (ingressos ativos e saldo Cashless/Moovs em centavos)
  const [activeTicketsCount, setActiveTicketsCount] = useState<number>(2);
  const [walletBalanceCents, setWalletBalanceCents] = useState<number>(2500); // R$ 25,00

  const canDeleteBiometrics = activeTicketsCount === 0 && walletBalanceCents < 1000;

  useEffect(() => {
    setBiometrics(loadLocalBiometrics());
  }, []);

  const handleDeleteBiometrics = async () => {
    setBioNotice(null);
    setBioError(null);

    if (!canDeleteBiometrics) {
      const reasons: string[] = [];
      if (activeTicketsCount > 0) reasons.push(`${activeTicketsCount} ingresso(s) ativo(s)`);
      if (walletBalanceCents >= 1000) {
        reasons.push(
          `saldo de ${(walletBalanceCents / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })} (>= R$ 10,00)`
        );
      }
      setBioError(
        `Não é possível remover a biometria facial enquanto houver ${reasons.join(" e ")}. Utilize/transfira seus ingressos e deixe o saldo abaixo de R$ 10,00.`
      );
      return;
    }

    try {
      const res = await fetch(
        `/api/biometrics?userId=usr-ana-clara&activeTickets=${activeTicketsCount}&balanceCents=${walletBalanceCents}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setBioError(data.error || "Exclusão bloqueada pela regra antifraude.");
        return;
      }
    } catch {
      // Offline-safe quando já validado localmente
    }

    deleteLocalBiometrics();
    setBiometrics(null);
    setBioNotice("Sua biometria facial (vetores 128d) foi excluída definitivamente conforme a LGPD.");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col">
      <header className="h-14 border-b border-white/10 px-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> {ut.backHome}
        </Link>
        <img
          src="/brand/White.svg"
          alt="MOOVA"
          className="h-5 w-auto object-contain"
        />
      </header>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Sidebar Esquerda */}
        <aside className="md:col-span-3 space-y-6 text-xs">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
              Configurações gerais
            </p>
            <Link
              href="/conta"
              className="flex items-center gap-2.5 py-2 text-white font-bold"
            >
              <User className="w-4 h-4" /> {ut.conta.personalData}
            </Link>
            <Link
              href="/wallet"
              className="flex items-center gap-2.5 py-2 text-zinc-400 hover:text-white"
            >
              <Ticket className="w-4 h-4" /> {ut.conta.myOrders}
            </Link>
          </div>

          <div className="space-y-2 pt-4 border-t border-white/10">
            <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
              Informações legais
            </p>
            <Link
              href="/legal/privacidade"
              className="flex items-center gap-2.5 py-2 text-zinc-400 hover:text-white"
            >
              <FileText className="w-4 h-4" /> Políticas de Privacidade
            </Link>
            <Link
              href="/legal/termos"
              className="flex items-center gap-2.5 py-2 text-zinc-400 hover:text-white"
            >
              <FileText className="w-4 h-4" /> Termos de uso
            </Link>
            <Link
              href="/legal/consumidor"
              className="flex items-center gap-2.5 py-2 text-zinc-400 hover:text-white"
            >
              <FileText className="w-4 h-4" /> Termo de compra e Uso de ingresso
            </Link>
          </div>
        </aside>

        {/* Conteúdo Principal: DADOS PESSOAIS */}
        <main className="md:col-span-9 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              DADOS PESSOAIS
            </h1>
            <p className="text-xs text-zinc-400">
              Essas são as informações que você cadastrou em nossa plataforma.
            </p>
          </div>

          {requestSent && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Solicitação de alteração de {requestSent} enviada ao suporte!</span>
            </div>
          )}

          {/* Abas Dados Pessoais / Endereço */}
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <button
              type="button"
              onClick={() => setSubTab("DADOS")}
              className={`px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                subTab === "DADOS"
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Dados Pessoais
            </button>
            <button
              type="button"
              onClick={() => setSubTab("ENDERECO")}
              className={`px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                subTab === "ENDERECO"
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Endereço
            </button>
            <button
              type="button"
              onClick={() => setSubTab("BIOMETRIA")}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                subTab === "BIOMETRIA"
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white border border-white/10"
              }`}
            >
              <ScanFace className="w-3.5 h-3.5" />
              Biometria Facial (LGPD)
              {biometrics && (
                <span className="ml-1 rounded-full bg-black/20 px-1.5 py-0.5 text-[10px]">
                  Ativa
                </span>
              )}
            </button>
          </div>

          {subTab === "DADOS" ? (
            <div className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-zinc-300">Nome</label>
                  <input
                    readOnly
                    value="Ana Clara Silva"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-zinc-300">Celular</label>
                  <input
                    readOnly
                    value="(61) 98888-1001"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-zinc-300">Gênero</label>
                  <input
                    readOnly
                    value="Feminino"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-bold text-zinc-300">PCD</label>
                  <input
                    readOnly
                    value="Não"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm text-white"
                  />
                </div>
              </div>

              <p className="text-xs text-zinc-400 pt-2">
                Para alterar os dados abaixo é preciso entrar em contato com o suporte (segurança antifraude).
              </p>

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-8 space-y-1.5">
                    <label className="font-bold text-zinc-300">CPF</label>
                    <input
                      readOnly
                      value="111.222.333-01"
                      className="w-full px-4 py-3 rounded-xl bg-[#141418] border border-white/10 text-sm text-zinc-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setRequestSent("CPF")}
                    className="sm:col-span-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    SOLICITAR ALTERAÇÃO
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-8 space-y-1.5">
                    <label className="font-bold text-zinc-300">E-mail</label>
                    <input
                      readOnly
                      value="ana.clara@moova.app"
                      className="w-full px-4 py-3 rounded-xl bg-[#141418] border border-white/10 text-sm text-zinc-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setRequestSent("E-mail")}
                    className="sm:col-span-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    SOLICITAR ALTERAÇÃO
                  </button>
                </div>
              </div>
            </div>
          ) : subTab === "ENDERECO" ? (
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 text-sm text-zinc-300 space-y-2">
              <p className="font-bold text-white">Endereço Principal</p>
              <p className="text-xs text-zinc-400">
                SQS 409, Bloco C — Asa Sul, Brasília - DF • CEP 70258-030
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {bioNotice && (
                <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{bioNotice}</span>
                </div>
              )}

              {bioError && (
                <div className="rounded-xl bg-amber-500/15 border border-amber-500/35 p-4 text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>{bioError}</span>
                </div>
              )}

              <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-violet-600/20 text-violet-400 flex items-center justify-center shrink-0">
                      <ScanFace className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white">
                        Biometria Facial Própria MOOVA (Acesso Express 1:1)
                      </h2>
                      <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                        Cadastre 3 ângulos + Prova de Vida para entrar em menos de 1 segundo nos
                        eventos. Guardamos apenas vetores matemáticos (128d) — nenhuma foto crua é
                        armazenada.
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      biometrics
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-zinc-800 text-zinc-400 border border-white/10"
                    }`}
                  >
                    {biometrics ? "Ativa · 3 Ângulos + Liveness" : "Não cadastrada"}
                  </span>
                </div>

                {biometrics ? (
                  <div className="rounded-xl bg-black/40 border border-white/10 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-zinc-500">Consentimento LGPD</p>
                      <p className="font-bold text-emerald-400 mt-0.5">
                        v{biometrics.consentVersion} ·{" "}
                        {new Date(biometrics.consentAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Vetor Matemático</p>
                      <p className="font-mono font-bold text-white mt-0.5">
                        {biometrics.embeddingAverage.length}d L2-Normalizado
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Validação na Portaria</p>
                      <p className="font-bold text-amber-300 mt-0.5">
                        1:1 com QR Code (Custo Zero)
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-violet-600/10 border border-violet-500/25 p-4 text-xs text-violet-200 flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-violet-400" />
                    <span>
                      Opcional pela LGPD: você sempre pode optar por entrar apenas com QR Code +
                      Documento com foto na portaria.
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setBioNotice(null);
                      setBioModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-black uppercase tracking-wider text-white cursor-pointer"
                  >
                    <ScanFace className="w-4 h-4" />
                    {biometrics ? "Atualizar Biometria Facial" : "Cadastrar Biometria Facial"}
                  </button>

                  {biometrics && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteBiometrics()}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border text-xs font-bold cursor-pointer transition ${
                        canDeleteBiometrics
                          ? "bg-red-500/15 hover:bg-red-500/25 border-red-500/30 text-red-300"
                          : "bg-zinc-800/70 border-amber-500/30 text-amber-300/90 hover:bg-zinc-800"
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                      {canDeleteBiometrics
                        ? "Excluir Minha Biometria Agora (LGPD)"
                        : "Exclusão Bloqueada (Ingresso/Saldo)"}
                    </button>
                  )}

                  <Link
                    href="/portaria"
                    className="ml-auto text-xs font-bold text-emerald-400 hover:underline"
                  >
                    Testar na Portaria (PIN 1111) →
                  </Link>
                </div>

                {/* Regra Antifraude de Remoção */}
                {biometrics && (
                  <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-zinc-200">
                        Regra Antifraude para Remoção da Biometria Facial
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBioError(null);
                          if (canDeleteBiometrics) {
                            setActiveTicketsCount(2);
                            setWalletBalanceCents(2500);
                          } else {
                            setActiveTicketsCount(0);
                            setWalletBalanceCents(450);
                          }
                        }}
                        className="text-[11px] font-semibold text-violet-400 hover:underline cursor-pointer"
                      >
                        {canDeleteBiometrics
                          ? "Simular com ingresso/saldo ativo"
                          : "Simular sem ingressos e saldo < R$ 10,00"}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                      <div
                        className={`rounded-lg px-3 py-2 border ${
                          activeTicketsCount === 0
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-200"
                        }`}
                      >
                        Ingressos ativos: <strong>{activeTicketsCount}</strong>{" "}
                        {activeTicketsCount === 0 ? "(OK · Nenhum ativo)" : "(Precisa ser 0)"}
                      </div>
                      <div
                        className={`rounded-lg px-3 py-2 border ${
                          walletBalanceCents < 1000
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-200"
                        }`}
                      >
                        Saldo Cashless/Moovs:{" "}
                        <strong>
                          {(walletBalanceCents / 100).toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </strong>{" "}
                        {walletBalanceCents < 1000 ? "(OK · Abaixo de R$ 10,00)" : "(Precisa ser < R$ 10,00)"}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <BiometricCaptureModal
        isOpen={bioModalOpen}
        userId="usr-ana-clara"
        userName="Ana Clara Silva"
        onClose={() => setBioModalOpen(false)}
        onComplete={(profile) => {
          setBiometrics(profile);
          setBioNotice("Biometria facial cadastrada com sucesso! Já pronta para validação 1:1 na portaria.");
        }}
      />
    </div>
  );
}
