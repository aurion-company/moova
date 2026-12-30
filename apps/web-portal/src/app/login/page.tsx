"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

const CONTAINER_VARIANTS = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 220,
      damping: 24,
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
};

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 280, damping: 24 },
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("ana.clara@moova.app");
  const [password, setPassword] = useState("Moova@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(null);
  const [loading, setLoading] = useState(false);
  const [oauthReady, setOauthReady] = useState<{ google: boolean; apple: boolean }>({
    google: false,
    apple: false,
  });
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/oauth/status")
      .then((r) => r.json())
      .then((d: { ok?: boolean; google?: { ready?: boolean }; apple?: { ready?: boolean } }) => {
        if (d.ok) {
          setOauthReady({
            google: Boolean(d.google?.ready),
            apple: Boolean(d.apple?.ready),
          });
        }
      })
      .catch(() => {});

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const pending = params.get("oauth_pending");
      const err = params.get("oauth_error");
      if (pending) {
        setOauthNotice(
          `Login com ${pending === "google" ? "Google" : "Apple"} aguardando credenciais no /admin → Login Social & Cofre VPS.`
        );
      } else if (err) {
        setOauthNotice("Não foi possível concluir a autenticação social. Tente novamente.");
      }
    }
  }, []);

  function handleSocialLogin(provider: "google" | "apple") {
    if (oauthReady[provider]) {
      window.location.href = `/api/auth/oauth/${provider}`;
      return;
    }
    router.push("/wallet");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      router.push("/wallet");
    }, 500);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07070B] flex flex-col items-center justify-center p-4">
      {/* Fundo Degradê Animado (Aurora Mesh Multi-Orbs) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: ["-10%", "14%", "-6%", "-10%"],
            y: ["-8%", "12%", "6%", "-8%"],
            scale: [1, 1.18, 0.95, 1],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-violet-600/45 via-fuchsia-600/30 to-transparent blur-[110px]"
        />
        <motion.div
          animate={{
            x: ["12%", "-15%", "8%", "12%"],
            y: ["10%", "-12%", "14%", "10%"],
            scale: [1.05, 0.92, 1.16, 1.05],
          }}
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-32 -right-24 w-[560px] h-[560px] rounded-full bg-gradient-to-tr from-lime-400/25 via-emerald-500/20 to-violet-600/30 blur-[120px]"
        />
        <motion.div
          animate={{
            x: ["-6%", "10%", "-10%", "-6%"],
            y: ["6%", "-10%", "4%", "6%"],
            opacity: [0.35, 0.6, 0.35],
          }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full bg-gradient-to-r from-amber-400/20 via-fuchsia-500/25 to-sky-500/20 blur-[100px]"
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
      </div>

      {/* Card Principal Animado */}
      <motion.div
        variants={CONTAINER_VARIANTS}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-md rounded-3xl p-[1.5px] bg-gradient-to-br from-violet-500/60 via-white/30 to-lime-400/50 shadow-[0_25px_80px_rgba(124,58,237,0.35)]"
      >
        <div className="w-full bg-white/95 backdrop-blur-xl text-[#141416] rounded-[calc(1.5rem-1.5px)] p-7 sm:p-9 space-y-5">
          {/* Topo: Voltar + Badge */}
          <motion.div
            variants={ITEM_VARIANTS}
            className="flex items-center justify-between"
          >
            <motion.div whileHover={{ x: -3 }} whileTap={{ scale: 0.96 }}>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-950 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Anterior
              </Link>
            </motion.div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 text-[10px] font-black uppercase tracking-wider">
              Acesso Seguro
            </span>
          </motion.div>

          {/* Logo Oficial MOOVA Animada */}
          <motion.div
            variants={ITEM_VARIANTS}
            className="flex flex-col items-center gap-2.5 pt-1"
          >
            <motion.div
              whileHover={{ scale: 1.06, rotate: -1 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="inline-flex items-center justify-center px-4 py-2 rounded-2xl bg-zinc-50 border border-zinc-200/80 shadow-xs"
            >
              <img
                src="/brand/Color.svg"
                alt="MOOVA"
                className="h-8 w-auto object-contain"
              />
            </motion.div>
            <div className="text-center space-y-0.5">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase">
                FAÇA LOGIN
              </h1>
              <p className="text-xs text-zinc-500">
                Seus ingressos, fichas do bar, estacionamento e Moovs em um só lugar.
              </p>
            </div>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Input E-mail Animado */}
            <motion.div
              variants={ITEM_VARIANTS}
              animate={{
                scale: focusedField === "email" ? 1.015 : 1,
              }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className={`relative rounded-xl transition-shadow ${
                focusedField === "email"
                  ? "ring-2 ring-violet-500/40 shadow-md shadow-violet-500/10"
                  : ""
              }`}
            >
              <Mail
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                  focusedField === "email" ? "text-violet-600" : "text-zinc-400"
                }`}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                placeholder="Seu e-mail ou @nickname"
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-300 text-sm bg-white outline-none focus:border-violet-600 transition-colors"
              />
            </motion.div>

            {/* Input Senha Animado */}
            <motion.div
              variants={ITEM_VARIANTS}
              animate={{
                scale: focusedField === "password" ? 1.015 : 1,
              }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className={`relative rounded-xl transition-shadow ${
                focusedField === "password"
                  ? "ring-2 ring-violet-500/40 shadow-md shadow-violet-500/10"
                  : ""
              }`}
            >
              <Lock
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                  focusedField === "password" ? "text-violet-600" : "text-zinc-400"
                }`}
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField(null)}
                placeholder="Sua senha"
                required
                className="w-full pl-10 pr-11 py-3 rounded-xl border border-zinc-300 text-sm bg-white outline-none focus:border-violet-600 transition-colors"
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-zinc-100 hover:bg-violet-100 text-zinc-600 hover:text-violet-700 cursor-pointer transition-colors"
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                title={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </motion.button>
            </motion.div>

            <motion.div variants={ITEM_VARIANTS} className="text-right">
              <Link
                href="/recuperar-senha"
                className="text-xs font-semibold underline underline-offset-2 text-zinc-600 hover:text-violet-700 transition-colors"
              >
                Esqueceu a senha?
              </Link>
            </motion.div>

            {/* Botão Principal com Shimmer + Spring */}
            <motion.button
              variants={ITEM_VARIANTS}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              type="submit"
              disabled={loading}
              className=" w-full py-3.5 rounded-xl bg-gradient-to-r from-[#141416] via-violet-950 to-[#141416] hover:from-violet-700 hover:via-fuchsia-600 hover:to-violet-700 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-violet-600/20 inline-flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Entrando...
                </>
              ) : (
                "FAÇA LOGIN"
              )}
            </motion.button>
          </form>

          <motion.p
            variants={ITEM_VARIANTS}
            className="text-center text-xs text-zinc-600"
          >
            Ainda não tem uma conta?{" "}
            <Link
              href="/cadastro"
              className="font-bold text-violet-700 underline underline-offset-2 hover:text-fuchsia-600 transition-colors"
            >
              Cadastre-se agora gratuitamente!
            </Link>
          </motion.p>

          <motion.div
            variants={ITEM_VARIANTS}
            className="flex items-center gap-3 text-[11px] font-bold text-zinc-400"
          >
            <div className="h-px flex-1 bg-zinc-200" />
            <span>OU</span>
            <div className="h-px flex-1 bg-zinc-200" />
          </motion.div>

          <motion.div variants={ITEM_VARIANTS} className="space-y-2.5">
            {oauthNotice && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-semibold text-amber-800 text-center">
                {oauthNotice}
              </div>
            )}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, x: 2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSocialLogin("google")}
              className="w-full py-3 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200/90 border border-zinc-200/80 text-xs font-black uppercase tracking-wider text-zinc-900 cursor-pointer transition-colors inline-flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>CONTINUAR COM O GOOGLE</span>
              {oauthReady.google && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="OAuth ativo" />
              )}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, x: 2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSocialLogin("apple")}
              className="w-full py-3 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200/90 border border-zinc-200/80 text-xs font-black uppercase tracking-wider text-zinc-900 cursor-pointer transition-colors inline-flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
              <span>CONTINUAR COM APPLE</span>
              {oauthReady.apple && (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="OAuth ativo" />
              )}
            </motion.button>
          </motion.div>

          <motion.p
            variants={ITEM_VARIANTS}
            className="text-[11px] text-center text-zinc-500 leading-relaxed"
          >
            Ao continuar, você aceita os{" "}
            <Link href="/legal/termos-de-uso" className="underline hover:text-violet-700">
              Termos de Uso Moova
            </Link>{" "}
            e a{" "}
            <Link href="/legal/politica-de-privacidade" className="underline hover:text-violet-700">
              Política de Privacidade
            </Link>
            .
          </motion.p>
        </div>
      </motion.div>
    </div>
  );
}
