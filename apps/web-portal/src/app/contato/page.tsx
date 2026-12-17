"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";

export default function ContatoPage() {
  const [sent, setSent] = useState(false);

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
          <span className="text-xs font-bold text-zinc-500">Contato</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 space-y-6">
        <h1 className="text-3xl font-black tracking-tight">
          Entre em contato conosco
        </h1>
        <p className="text-sm text-zinc-600">
          Suporte ao participante, parcerias comerciais, imprensa ou dúvidas sobre eventos em Brasília e no Brasil.
        </p>

        {sent ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 flex items-center gap-3 text-emerald-900">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-sm">Mensagem enviada com sucesso!</p>
              <p className="text-xs">Nossa equipe retornará em até 24 horas úteis.</p>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="rounded-3xl bg-white border border-zinc-200 p-6 sm:p-8 space-y-4 shadow-sm"
          >
            <input
              required
              type="text"
              placeholder="Seu nome completo"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <input
              required
              type="email"
              placeholder="Seu e-mail"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <textarea
              required
              rows={4}
              placeholder="Como podemos ajudar?"
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 text-sm outline-none focus:border-zinc-900"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#141416] hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer"
            >
              <Send className="w-4 h-4" /> Enviar mensagem
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
