"use client";

import { useEffect, useState } from "react";
import {
  KeyRound,
  ShieldCheck,
  Server,
  Copy,
  Check,
  Eye,
  EyeOff,
  Upload,Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface MaskedOAuthState {
  appUrl: string;
  google: {
    enabled: boolean;
    configured: boolean;
    clientId: string;
    hasClientSecret: boolean;
    clientSecretMasked: string;
    callbackUrl: string;
  };
  apple: {
    enabled: boolean;
    configured: boolean;
    clientId: string;
    teamId: string;
    keyId: string;
    hasPrivateKey: boolean;
    privateKeyFingerprint: string;
    callbackUrl: string;
  };
  syncEnvFile: boolean;
  updatedAt: string | null;
  vaultPath: string;
}

export function AdminOAuthVaultPanel() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState<"google" | "apple" | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [meta, setMeta] = useState<MaskedOAuthState | null>(null);

  // Campos editáveis
  const [appUrl, setAppUrl] = useState("https://moovatickets.com.br");
  const [syncEnvFile, setSyncEnvFile] = useState(true);

  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleClientSecret, setGoogleClientSecret] = useState("");
  const [showGoogleSecret, setShowGoogleSecret] = useState(false);

  const [appleEnabled, setAppleEnabled] = useState(false);
  const [appleClientId, setAppleClientId] = useState("");
  const [appleTeamId, setAppleTeamId] = useState("");
  const [appleKeyId, setAppleKeyId] = useState("");
  const [applePrivateKey, setApplePrivateKey] = useState("");
  const [showAppleKey, setShowAppleKey] = useState(false);

  async function loadConfig() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/oauth-config", { cache: "no-store" });
      const data = (await res.json()) as {
        ok: boolean;
        config?: MaskedOAuthState;
      };
      if (data.ok && data.config) {
        setMeta(data.config);
        setAppUrl(data.config.appUrl);
        setSyncEnvFile(data.config.syncEnvFile);
        setGoogleEnabled(data.config.google.enabled);
        setGoogleClientId(data.config.google.clientId);
        setAppleEnabled(data.config.apple.enabled);
        setAppleClientId(data.config.apple.clientId);
        setAppleTeamId(data.config.apple.teamId);
        setAppleKeyId(data.config.apple.keyId);
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Não foi possível carregar o cofre da VPS.",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadConfig();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/oauth-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appUrl,
          syncEnvFile,
          google: {
            enabled: googleEnabled,
            clientId: googleClientId,
            clientSecret: googleClientSecret || undefined,
          },
          apple: {
            enabled: appleEnabled,
            clientId: appleClientId,
            teamId: appleTeamId,
            keyId: appleKeyId,
            privateKey: applePrivateKey || undefined,
          },
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        config?: MaskedOAuthState;
        message?: string;
        error?: string;
      };
      if (!data.ok) {
        setStatusMsg({
          type: "error",
          text: data.error || "Falha ao injetar credenciais.",
        });
      } else {
        if (data.config) setMeta(data.config);
        setGoogleClientSecret("");
        setApplePrivateKey("");
        setStatusMsg({
          type: "ok",
          text:
            data.message ||
            "Credenciais injetadas na VPS e ativas em tempo real!",
        });
      }
    } catch {
      setStatusMsg({
        type: "error",
        text: "Erro de rede ao salvar credenciais na VPS.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleTest(provider: "google" | "apple") {
    setTesting(provider);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/oauth-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        warning?: string | null;
        error?: string;
      };
      if (!data.ok) {
        setStatusMsg({
          type: "error",
          text: data.error || "Falha na validação.",
        });
      } else {
        setStatusMsg({
          type: "ok",
          text: data.warning ? `${data.message} (${data.warning})` : data.message || "Validado!",
        });
      }
    } catch {
      setStatusMsg({ type: "error", text: "Erro ao testar provedor." });
    } finally {
      setTesting(null);
    }
  }

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function handleP8Upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setApplePrivateKey(reader.result);
        setStatusMsg({
          type: "ok",
          text: `Arquivo ${file.name} carregado! Clique em "Injetar Credenciais na VPS" para ativar.`,
        });
      }
    };
    reader.readAsText(file);
  }

  const normalizedUrl = (appUrl || "https://moovatickets.com.br").replace(
    /\/+$/,
    ""
  );
  const googleCallback = `${normalizedUrl}/api/auth/oauth/google/callback`;
  const appleCallback = `${normalizedUrl}/api/auth/oauth/apple/callback`;

  if (loading) {
    return (
      <div className="rounded-2xl bg-[#111114] border border-white/10 p-10 flex items-center justify-center gap-2 text-xs text-zinc-400">
        <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
        Carregando Cofre de Credenciais da VPS...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Cabeçalho Explicativo */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-950/60 via-[#111114] to-emerald-950/30 border border-violet-500/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-400/30 text-[10px] font-black uppercase tracking-wider text-violet-200">
            <Server className="w-3.5 h-3.5" /> Injeção Direta na VPS • Zero Restart
          </div>
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-lime-400" />
            Cofre OAuth — Continuar com Google & Apple
          </h2>
          <p className="text-xs text-zinc-400 max-w-2xl">
            Cole aqui suas chaves do Google Cloud e Apple Developer. Ao salvar, a
            MOOVA grava no cofre criptografado{" "}
            <span className="text-zinc-200 font-semibold">AES-256-GCM</span>,
            atualiza a memória ativa do servidor e sincroniza o{" "}
            <code className="text-lime-300">.env.local</code> da VPS — os botões
            da tela <code className="text-violet-300">/login</code> passam a
            funcionar na hora sem precisar subir arquivo manual ou reiniciar o
            container.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadConfig}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Recarregar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-[#0A0A0C] text-xs font-black uppercase tracking-wider inline-flex items-center gap-2 shadow-lg shadow-lime-400/20 cursor-pointer disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Injetando na VPS...
              </>
            ) : (
              <>
                Injetar Credenciais na VPS
              </>
            )}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border ${
            statusMsg.type === "ok"
              ? "bg-lime-400/15 border-lime-400/30 text-lime-200"
              : "bg-red-500/15 border-red-500/30 text-red-200"
          }`}
        >
          {statusMsg.type === "ok" ? (
            <ShieldCheck className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Domínio Base da VPS & Sincronização .env.local */}
      <div className="rounded-2xl bg-[#111114] border border-white/10 p-5 grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
        <div className="lg:col-span-2 space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            URL Pública da VPS / Domínio de Produção (NEXT_PUBLIC_APP_URL)
          </label>
          <input
            type="url"
            value={appUrl}
            onChange={(e) => setAppUrl(e.target.value)}
            placeholder="https://moovatickets.com.br"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 text-sm text-white outline-none focus:border-violet-500"
          />
        </div>

        <label className="flex items-center justify-between gap-3 rounded-xl bg-[#0A0A0C] border border-white/10 px-4 py-3 cursor-pointer">
          <div>
            <p className="text-xs font-bold text-white">
              Sincronizar <code>.env.local</code>
            </p>
            <p className="text-[10px] text-zinc-400">
              Grava também no arquivo da VPS
            </p>
          </div>
          <input
            type="checkbox"
            checked={syncEnvFile}
            onChange={(e) => setSyncEnvFile(e.target.checked)}
            className="w-4 h-4 accent-lime-400"
          />
        </label>
      </div>

      {/* Grid Google + Apple */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* === GOOGLE OAUTH 2.0 === */}
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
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
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  Google OAuth 2.0
                </h3>
                <span
                  className={`inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    meta?.google.configured && meta?.google.enabled
                      ? "bg-lime-400/20 text-lime-300"
                      : "bg-amber-400/15 text-amber-300"
                  }`}
                >
                  {meta?.google.configured && meta?.google.enabled
                    ? "ATIVO EM PRODUÇÃO"
                    : "AGUARDANDO CREDENCIAIS"}
                </span>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={googleEnabled}
                onChange={(e) => setGoogleEnabled(e.target.checked)}
                className="w-4 h-4 accent-lime-400"
              />
              Ativar no Login
            </label>
          </div>

          {/* Redirect URI para colar no Google Cloud */}
          <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-zinc-500">
                Authorized Redirect URI (Google Cloud Console)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(googleCallback, "google-cb")}
                className="text-[10px] font-bold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === "google-cb" ? (
                  <>
                    <Check className="w-3 h-3" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copiar
                  </>
                )}
              </button>
            </div>
            <code className="block text-[11px] text-lime-300 break-all">
              {googleCallback}
            </code>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                GOOGLE_CLIENT_ID
              </label>
              <input
                type="text"
                value={googleClientId}
                onChange={(e) => setGoogleClientId(e.target.value)}
                placeholder="1234567890-xxxx.apps.googleusercontent.com"
                className="w-full px-3 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="flex items-center justify-between text-[11px] font-bold text-zinc-400 mb-1">
                <span>GOOGLE_CLIENT_SECRET</span>
                {meta?.google.hasClientSecret && (
                  <span className="text-[10px] text-lime-400">
                    Salvo: {meta.google.clientSecretMasked}
                  </span>
                )}
              </label>
              <div className="relative">
                <input
                  type={showGoogleSecret ? "text" : "password"}
                  value={googleClientSecret}
                  onChange={(e) => setGoogleClientSecret(e.target.value)}
                  placeholder={
                    meta?.google.hasClientSecret
                      ? "Deixe em branco para manter o segredo salvo"
                      : "GOCSPX-..."
                  }
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs text-white outline-none focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowGoogleSecret((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showGoogleSecret ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={testing === "google"}
            onClick={() => handleTest("google")}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {testing === "google" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-lime-400" />
            )}
            Validar Chaves Google Salvas
          </button>
        </div>

        {/* === SIGN IN WITH APPLE === */}
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white text-black flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  Sign in with Apple
                </h3>
                <span
                  className={`inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    meta?.apple.configured && meta?.apple.enabled
                      ? "bg-lime-400/20 text-lime-300"
                      : "bg-amber-400/15 text-amber-300"
                  }`}
                >
                  {meta?.apple.configured && meta?.apple.enabled
                    ? "ATIVO EM PRODUÇÃO"
                    : "AGUARDANDO CREDENCIAIS"}
                </span>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={appleEnabled}
                onChange={(e) => setAppleEnabled(e.target.checked)}
                className="w-4 h-4 accent-lime-400"
              />
              Ativar no Login
            </label>
          </div>

          {/* Return URL para colar no Apple Developer */}
          <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-zinc-500">
                Return URL (Apple Developer Services ID)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(appleCallback, "apple-cb")}
                className="text-[10px] font-bold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === "apple-cb" ? (
                  <>
                    <Check className="w-3 h-3" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copiar
                  </>
                )}
              </button>
            </div>
            <code className="block text-[11px] text-lime-300 break-all">
              {appleCallback}
            </code>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                APPLE_CLIENT_ID (Services ID)
              </label>
              <input
                type="text"
                value={appleClientId}
                onChange={(e) => setAppleClientId(e.target.value)}
                placeholder="br.com.moovatickets.web"
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                APPLE_TEAM_ID
              </label>
              <input
                type="text"
                value={appleTeamId}
                onChange={(e) => setAppleTeamId(e.target.value)}
                placeholder="Ex: A1B2C3D4E5"
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs text-white outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                APPLE_KEY_ID
              </label>
              <input
                type="text"
                value={appleKeyId}
                onChange={(e) => setAppleKeyId(e.target.value)}
                placeholder="Ex: 9X8Y7Z6W5V"
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs text-white outline-none focus:border-violet-500"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-zinc-400">
                  APPLE_PRIVATE_KEY (Arquivo .p8)
                </label>
                <div className="flex items-center gap-2">
                  {meta?.apple.hasPrivateKey && (
                    <span className="text-[10px] text-lime-400">
                      SHA256: {meta.apple.privateKeyFingerprint}
                    </span>
                  )}
                  <label className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/20 hover:bg-violet-500/30 text-[10px] font-bold text-violet-200 cursor-pointer">
                    <Upload className="w-3 h-3" /> Subir .p8
                    <input
                      type="file"
                      accept=".p8,.pem,.txt"
                      onChange={handleP8Upload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAppleKey((s) => !s)}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                    title="Mostrar/ocultar chave PEM"
                  >
                    {showAppleKey ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
              <textarea
                rows={3}
                value={applePrivateKey}
                onChange={(e) => setApplePrivateKey(e.target.value)}
                placeholder={
                  meta?.apple.hasPrivateKey
                    ? "Chave .p8 já criptografada na VPS. Cole ou suba outra apenas se quiser substituir."
                    : "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
                }
                style={
                  showAppleKey
                    ? undefined
                    : ({ WebkitTextSecurity: "disc" } as React.CSSProperties)
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 text-[11px] font-mono text-white outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={testing === "apple"}
            onClick={() => handleTest("apple")}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {testing === "apple" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-lime-400" />
            )}
            Validar Assinatura ES256 (.p8) Apple
          </button>
        </div>
      </div>

      {/* Rodapé Técnico do Cofre */}
      {meta && (
        <div className="rounded-xl bg-[#111114] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>
            Cofre criptografado:{" "}
            <code className="text-zinc-300">{meta.vaultPath}</code>
          </span>
          <span>
            Última injeção na VPS:{" "}
            <strong className="text-zinc-300">
              {meta.updatedAt
                ? new Date(meta.updatedAt).toLocaleString("pt-BR")
                : "Ainda não configurado"}
            </strong>
          </span>
        </div>
      )}
    </form>
  );
}
