"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function DenunciarPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <span className="text-xs font-bold text-zinc-500">Segurança & Compliance</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 space-y-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertTriangle className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-wider">
            Canal de Denúncia
          </span>
        </div>
        <h1 className="text-3xl font-black tracking-tight">Denunciar conteúdo ou fraude</h1>
        <p className="text-sm text-zinc-600">
          Reporte eventos suspeitos, cambismo ilegal, informações incorretas ou violações dos Termos de Uso. Todas as denúncias são analisadas com sigilo.
        </p>

        {submitted ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 flex items-center gap-3 text-emerald-900">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <p className="text-sm font-bold">
              Denúncia registrada com protocolo #{Math.floor(100000 + Math.random() * 899999)}. Obrigado por manter a Moova segura.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="rounded-3xl bg-white border border-zinc-200 p-6 sm:p-8 space-y-4 shadow-sm"
          >
            <input
              required
              type="text"
              placeholder="Link ou nome do evento / estabelecimento"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <select className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm bg-white">
              <option>Evento falso ou suspeita de fraude</option>
              <option>Informação incorreta / endereço errado</option>
              <option>Violação de direitos autorais</option>
              <option>Outro motivo</option>
            </select>
            <textarea
              required
              rows={4}
              placeholder="Descreva o ocorrido com o máximo de detalhes..."
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
            >
              Enviar denúncia
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
