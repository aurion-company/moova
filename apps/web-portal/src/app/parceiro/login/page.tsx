"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Mail, Lock, Eye, EyeOff, HelpCircle } from "lucide-react";

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("produtor@bsbnight.com.br");
  const [password, setPassword] = useState("••••••••••");
  const [showPass, setShowPass] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push("/parceiro");
  }

  return (
    <div className="min-h-screen bg-[#16171C] text-white relative overflow-hidden flex flex-col">
      {/* Glow radial roxo/azul no canto superior esquerdo (estilo Shotgun Backstage) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(124,58,237,0.85) 0%, rgba(56,189,248,0.35) 45%, rgba(22,23,28,0) 75%)",
        }}
      />

      {/* Topbar Backstage */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 h-16 flex items-center justify-between text-xs">
        <Link href="/" className="flex items-center gap-2 font-black tracking-tight">
          <span className="text-white text-sm">MOOVA</span>
          <span className="text-violet-300 font-light tracking-widest uppercase text-[11px]">
            BACKSTAGE
          </span>
        </Link>

        <div className="flex items-center gap-5 text-zinc-300">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 hover:text-white font-medium"
          >
            Sou participante de um evento <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <HelpCircle className="w-4 h-4 opacity-70" />
          <span className="hidden sm:inline opacity-80">Português (BR)</span>
        </div>
      </header>

      {/* Card Central */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-16">
        <div className="text-center mb-6 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black">Oi de novo 👋</h1>
          <p className="text-xs text-zinc-400">
            Entrar na sua conta de produtor ou restaurante
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-2xl bg-[#22232A]/90 border border-white/10 p-6 sm:p-7 space-y-4 shadow-2xl backdrop-blur-md"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">E-mail</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#16171C] border border-violet-500/70 focus-within:border-violet-400">
              <Mail className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-transparent text-sm outline-none text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Senha</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#16171C] border border-white/10 focus-within:border-violet-400">
              <Lock className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-transparent text-sm outline-none text-white"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                {showPass ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="text-right pt-1">
              <button
                type="button"
                className="text-[11px] font-semibold text-violet-400 hover:text-violet-300 cursor-pointer"
              >
                Esqueceu sua senha?
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Entrar no Backstage
          </button>
        </form>

        <p className="text-xs text-zinc-400 mt-5">
          Não tem uma conta de produtor?{" "}
          <Link
            href="/para-produtores"
            className="text-violet-400 hover:text-violet-300 font-semibold"
          >
            Criar uma conta
          </Link>
        </p>
      </main>
    </div>
  );
}
