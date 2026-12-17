"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Ticket, FileText, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ContaPage() {
  const [subTab, setSubTab] = useState<"DADOS" | "ENDERECO">("DADOS");
  const [requestSent, setRequestSent] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col">
      <header className="h-14 border-b border-white/10 px-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Home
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
              <User className="w-4 h-4" /> Dados pessoais
            </Link>
            <Link
              href="/wallet"
              className="flex items-center gap-2.5 py-2 text-zinc-400 hover:text-white"
            >
              <Ticket className="w-4 h-4" /> Meus Ingressos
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
          ) : (
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 text-sm text-zinc-300 space-y-2">
              <p className="font-bold text-white">Endereço Principal</p>
              <p className="text-xs text-zinc-400">
                SQS 409, Bloco C — Asa Sul, Brasília - DF • CEP 70258-030
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
