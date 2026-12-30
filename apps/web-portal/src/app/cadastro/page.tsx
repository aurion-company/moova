"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, X, Loader2 } from "lucide-react";

export default function CadastroPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [nationality, setNationality] = useState<"BR" | "FOREIGN">("BR");
  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [nickStatus, setNickStatus] = useState<{
    checking: boolean;
    available?: boolean;
    message?: string;
    suggestions?: string[];
  }>({ checking: false });
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [document, setDocument] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [gender, setGender] = useState("");
  const [pcd, setPcd] = useState("Não");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);

  const normalizedNick = nickname
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "");

  const canAdvanceStep2 =
    name.trim().length > 2 &&
    normalizedNick.length >= 3 &&
    nickStatus.available !== false &&
    document.trim().length >= 6 &&
    email.includes("@") &&
    password.length >= 6 &&
    password === confirmPassword;

  async function handleCheckNickname(raw: string) {
    setNickname(raw);
    const clean = raw
      .trim()
      .replace(/^@+/, "")
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, "");
    if (clean.length < 3) {
      setNickStatus({
        checking: false,
        available: false,
        message: "Mínimo de 3 caracteres",
      });
      return;
    }
    setNickStatus({ checking: true });
    try {
      const res = await fetch(`/api/auth/check-nickname?u=${encodeURIComponent(clean)}`);
      const data = await res.json();
      setNickStatus({
        checking: false,
        available: Boolean(data.available),
        message: data.available
          ? data.dbChecked
            ? `@${clean} disponível no banco!`
            : `@${clean} formato válido!`
          : data.reason,
        suggestions: data.suggestions,
      });
    } catch {
      setNickStatus({ checking: false, available: true, message: `@${clean}` });
    }
  }

  async function handleFinish() {
    setRegisterError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          nickname: normalizedNick,
          email: email.trim().toLowerCase(),
          cpf: document.trim(),
          phone: phone.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setRegisterError(data.error || "Não foi possível concluir o cadastro.");
        setSubmitting(false);
        return;
      }
      setStep(4);
      setTimeout(() => {
        router.push("/conta");
      }, 1600);
    } catch {
      setRegisterError("Falha de conexão com a API de cadastro.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[#111114] border border-white/10 p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Topo: Logo + Fechar */}
        <div className="flex items-center justify-between">
          <Link href="/">
            <img
              src="/brand/White.svg"
              alt="MOOVA"
              className="h-6 w-auto object-contain"
            />
          </Link>
          <Link
            href="/"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label="Fechar cadastro"
          >
            <X className="w-4 h-4" />
          </Link>
        </div>

        {/* PASSO 1: NACIONALIDADE */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                QUAL A SUA NACIONALIDADE?
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400">
                Para fornecer uma melhor experiência no app, precisamos saber sua nacionalidade.
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setNationality("BR")}
                className={`w-full py-3.5 rounded-full text-sm font-bold transition-all cursor-pointer border ${
                  nationality === "BR"
                    ? "bg-amber-400 text-zinc-950 border-amber-300"
                    : "bg-[#1A1A1F] text-white border-white/10 hover:border-white/25"
                }`}
              >
                Brasileiro
              </button>
              <button
                type="button"
                onClick={() => setNationality("FOREIGN")}
                className={`w-full py-3.5 rounded-full text-sm font-bold transition-all cursor-pointer border ${
                  nationality === "FOREIGN"
                    ? "bg-amber-400 text-zinc-950 border-amber-300"
                    : "bg-[#1A1A1F] text-white border-white/10 hover:border-white/25"
                }`}
              >
                I&apos;m foreigner
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full py-3.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black uppercase tracking-wider cursor-pointer transition-colors"
            >
              AVANÇAR
            </button>
          </div>
        )}

        {/* PASSO 2: DADOS PESSOAIS */}
        {step === 2 && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight">
                DADOS PESSOAIS
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                Precisamos de alguns dados para continuar com seu cadastro. Preencha os campos abaixo.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-zinc-300">Nome completo</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Insira seu nome"
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-300 flex items-center justify-between">
                  <span>Seu @nickname (público no Match &amp; Squad)</span>
                  {nickStatus.checking && (
                    <span className="text-[10px] text-zinc-400">Verificando...</span>
                  )}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400 font-black text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    value={nickname.replace(/^@+/, "")}
                    onChange={(e) => handleCheckNickname(e.target.value)}
                    placeholder="seu.apelido (ex: anaclara.bsb)"
                    className="w-full pl-8 pr-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400 font-mono"
                  />
                </div>
                {nickStatus.message && (
                  <p
                    className={`text-[11px] font-semibold ${
                      nickStatus.available ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {nickStatus.message}
                  </p>
                )}
                {nickStatus.suggestions && nickStatus.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {nickStatus.suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => handleCheckNickname(sug)}
                        className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] text-amber-300 cursor-pointer"
                      >
                        @{sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">
                    {nationality === "BR" ? "CPF" : "Passaporte"}
                  </label>
                  <input
                    type="text"
                    value={document}
                    onChange={(e) => setDocument(e.target.value)}
                    placeholder={
                      nationality === "BR" ? "Digite seu CPF" : "Passport number"
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">
                    Data de nascimento
                  </label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-300">Telefone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+55 (61) 9 0000-0000"
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-300">E-mail</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu e-mail"
                  className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">Crie uma senha</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Senha (mín. 6)"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">
                    Confirme sua senha
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirme sua senha"
                    className="w-full px-4 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">Gênero</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                  >
                    <option value="">Escolher</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Outro">Outro</option>
                    <option value="Prefiro não informar">
                      Prefiro não informar
                    </option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-zinc-300">PCD</label>
                  <select
                    value={pcd}
                    onChange={(e) => setPcd(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-[#1A1A1F] border border-white/10 text-sm outline-none focus:border-amber-400"
                  >
                    <option value="Não">Não</option>
                    <option value="Sim">Sim</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!canAdvanceStep2}
              onClick={() => setStep(3)}
              className="w-full py-3.5 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 disabled:bg-white/10 disabled:text-zinc-500 text-xs font-black uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              AVANÇAR
            </button>
          </div>
        )}

        {/* PASSO 3: UTILIZAÇÃO DOS DADOS PESSOAIS (LGPD) */}
        {step === 3 && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="space-y-3">
              <h1 className="text-2xl font-black uppercase tracking-tight">
                UTILIZAÇÃO DOS SEUS DADOS PESSOAIS
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Privacidade de dados é um compromisso do time da{" "}
                <strong className="text-white">MOOVA</strong>, por isso não
                pouparemos esforços para promover um ambiente seguro e
                transparente para todos! Todos os dados fornecidos serão
                utilizados de acordo com a nossa Política de Privacidade e LGPD.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
                <span>
                  Eu concordo com os{" "}
                  <Link
                    href="/legal/termos"
                    target="_blank"
                    className="text-amber-400 font-bold underline"
                  >
                    termos de uso
                  </Link>
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptPrivacy}
                  onChange={(e) => setAcceptPrivacy(e.target.checked)}
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
                <span>
                  Eu concordo com as{" "}
                  <Link
                    href="/legal/privacidade"
                    target="_blank"
                    className="text-amber-400 font-bold underline"
                  >
                    políticas de privacidade
                  </Link>
                </span>
              </label>
            </div>

            {registerError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200 font-semibold">
                {registerError}
              </div>
            )}

            <button
              type="button"
              disabled={!acceptTerms || !acceptPrivacy || submitting}
              onClick={handleFinish}
              className="w-full py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-zinc-950 disabled:bg-white/10 disabled:text-zinc-500 text-xs font-black uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? "SALVANDO NO BANCO..." : "FINALIZAR CADASTRO"}
            </button>
          </div>
        )}

        {/* PASSO 4: LOADING */}
        {step === 4 && (
          <div className="py-12 space-y-4">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-sm font-black uppercase tracking-wider text-zinc-400">
              UM MINUTINHO...
            </p>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              SEUS DADOS ESTÃO SENDO CADASTRADOS...
            </h1>
          </div>
        )}
      </div>
    </div>
  );
}
