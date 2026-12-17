"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("ana.clara@moova.app");
  const [password, setPassword] = useState("••••••••");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    router.push("/wallet");
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white text-[#141416] rounded-2xl p-8 sm:p-10 shadow-2xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950"
        >
          <ArrowLeft className="w-4 h-4" /> Anterior
        </Link>

        <h1 className="text-3xl font-black tracking-tight text-center uppercase">
          FAÇA LOGIN
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full px-4 py-3 rounded-lg border border-zinc-300 text-sm outline-none focus:border-zinc-900"
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              required
              className="w-full px-4 py-3 pr-11 rounded-lg border border-zinc-300 text-sm outline-none focus:border-zinc-900"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-zinc-100 text-zinc-600 hover:text-zinc-900 cursor-pointer"
              aria-label="Mostrar senha"
            >
              {showPassword ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="text-right">
            <Link
              href="/recuperar-senha"
              className="text-xs font-semibold underline underline-offset-2 text-zinc-700 hover:text-black"
            >
              Esqueceu a senha?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-lg bg-[#141416] hover:bg-zinc-800 text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
          >
            FAÇA LOGIN
          </button>
        </form>

        <p className="text-center text-xs text-zinc-700">
          Ainda não tem uma conta?{" "}
          <Link href="/cadastro" className="font-bold underline underline-offset-2">
            Cadastre-se agora gratuitamente!
          </Link>
        </p>

        <div className="flex items-center gap-3 text-[11px] font-bold text-zinc-400">
          <div className="h-px flex-1 bg-zinc-200" />
          <span>OU</span>
          <div className="h-px flex-1 bg-zinc-200" />
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => router.push("/wallet")}
            className="w-full py-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-black uppercase tracking-wider text-zinc-900 cursor-pointer transition-colors"
          >
            CONTINUAR COM O GOOGLE
          </button>
          <button
            type="button"
            onClick={() => router.push("/wallet")}
            className="w-full py-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-black uppercase tracking-wider text-zinc-900 cursor-pointer transition-colors"
          >
            CONTINUAR COM APPLE
          </button>
        </div>

        <p className="text-[11px] text-center text-zinc-500 leading-relaxed">
          Ao continuar, você aceita os{" "}
          <Link href="/" className="underline">
            Termos de Uso Moova
          </Link>{" "}
          e a{" "}
          <Link href="/" className="underline">
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
