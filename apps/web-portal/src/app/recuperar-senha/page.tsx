"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, X, CheckCircle2 } from "lucide-react";

export default function RecuperarSenhaPage() {
  const [doc, setDoc] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#111114] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/login"
            className="text-zinc-400 hover:text-white inline-flex items-center gap-1 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Link>
          <span className="text-xs font-bold text-zinc-400">Recuperar senha</span>
          <Link
            href="/"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        {sent ? (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-5 space-y-2 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="font-bold text-sm">Link de recuperação enviado!</p>
            <p className="text-xs text-zinc-300">
              Verifique o e-mail vinculado ao documento informado para criar uma nova senha.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (doc.trim()) setSent(true);
            }}
            className="space-y-5"
          >
            <div className="space-y-2">
              <h1 className="text-2xl font-black uppercase tracking-tight">
                QUAL SEU CPF / PASSAPORTE?
              </h1>
              <p className="text-xs text-zinc-400">
                Assim conseguimos encontrar a conta que está vinculada ao CPF / Passaporte informado.
              </p>
            </div>

            <input
              type="text"
              required
              value={doc}
              onChange={(e) => setDoc(e.target.value)}
              placeholder="000.000.000-00"
              className="w-full px-4 py-3.5 rounded-2xl bg-[#1A1A1F] border border-amber-400/70 text-sm outline-none focus:border-amber-400"
            />

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black uppercase tracking-wider cursor-pointer transition-colors"
            >
              ACESSAR
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
