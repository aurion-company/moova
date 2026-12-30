"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Code2,
  KeyRound,
  Play,
  Copy,
  Check,
  Webhook,
  ExternalLink,
  ShieldCheck,
  Terminal,
} from "lucide-react";

const WEBHOOK_EVENTS = [
  {
    name: "order.paid",
    desc: "Disparado quando Pix ou cartão é confirmado e o split produtor/plataforma é liquidado.",
  },
  {
    name: "ticket.checked_in",
    desc: "Disparado no check-in online ou na sincronização da fila offline da portaria.",
  },
  {
    name: "ticket.refunded",
    desc: "Disparado quando um Ingresso Reembolsável é estornado dentro da janela elegível.",
  },
  {
    name: "cashless.preloaded",
    desc: "Disparado quando saldo de bar é pré-carregado no checkout ou via Wallet NFC.",
  },
];

export default function DevelopersPortalPage() {
  const [apiKey, setApiKey] = useState("mv_test_9a8b7c6d5e4f3a2b1c0d");
  const [copiedKey, setCopiedKey] = useState(false);
  const [endpoint, setEndpoint] = useState<
    "/api/v1/events" | "/api/v1/openapi.json"
  >("/api/v1/events");
  const [responseJson, setResponseJson] = useState<string>("");
  const [loading, setLoading] = useState(false);

  function generateNewKey() {
    const rand = Array.from({ length: 20 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    setApiKey(`mv_test_${rand}`);
    setCopiedKey(false);
  }

  async function runSandboxRequest() {
    setLoading(true);
    try {
      const res = await fetch(endpoint, {
        headers: { "x-api-key": apiKey },
      });
      const data = await res.json();
      setResponseJson(JSON.stringify(data, null, 2));
    } catch (err) {
      setResponseJson(
        JSON.stringify(
          { error: err instanceof Error ? err.message : "Erro na requisição" },
          null,
          2
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-20">
      <header className="sticky top-0 z-40 bg-[#0A0A0C]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/parceiro"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" /> Voltar ao Parceiro
            </Link>
            <span className="text-white/20">|</span>
            <span className="font-black text-sm tracking-tight flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-violet-400" />
              MOOVA <span className="text-lime-300">DEVELOPERS</span>
            </span>
          </div>

          <a
            href="/api/v1/openapi.json"
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1.5"
          >
            OpenAPI 3.1 JSON <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Hero */}
        <section className="rounded-3xl bg-gradient-to-br from-violet-950/50 via-[#121218] to-[#0E0E13] border border-white/10 p-6 sm:p-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-lime-300">
            <Terminal className="w-3.5 h-3.5" /> API Pública v1 &amp; Webhooks Assinados
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Integre bilheteria, Wallet NFC e check-in ao seu ERP ou app.
          </h1>
          <p className="text-sm text-zinc-300 max-w-2xl">
            Autenticação via header <code className="text-violet-300">x-api-key</code>, webhooks com assinatura{" "}
            <code className="text-lime-300">HMAC-SHA256</code> e especificação OpenAPI 3.1 pronta para Postman, Insomnia ou SDKs gerados.
          </p>
        </section>

        {/* Chave de API & Sandbox */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-violet-400" />
                Chave de API (Sandbox)
              </h2>
              <button
                type="button"
                onClick={generateNewKey}
                className="text-[11px] font-bold text-violet-300 hover:text-violet-200 cursor-pointer"
              >
                Rotacionar chave
              </button>
            </div>

            <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 flex items-center justify-between gap-2">
              <code className="text-xs font-mono text-lime-300 truncate">
                {apiKey}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(apiKey);
                  setCopiedKey(true);
                }}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 cursor-pointer shrink-0"
              >
                {copiedKey ? (
                  <Check className="w-3.5 h-3.5 text-lime-300" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-bold text-zinc-300">Exemplo cURL:</p>
              <pre className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 text-[11px] font-mono text-zinc-300 overflow-x-auto">{`curl -X GET "http://localhost:3010${endpoint}" \\
  -H "x-api-key: ${apiKey}"`}</pre>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <h3 className="text-xs font-black flex items-center gap-1.5 text-white">
                <Webhook className="w-3.5 h-3.5 text-fuchsia-400" />
                Eventos de Webhook
              </h3>
              <div className="space-y-2">
                {WEBHOOK_EVENTS.map((ev) => (
                  <div
                    key={ev.name}
                    className="rounded-xl bg-white/5 border border-white/5 p-2.5"
                  >
                    <code className="text-[11px] font-bold text-violet-300">
                      {ev.name}
                    </code>
                    <p className="text-[11px] text-zinc-400 mt-0.5">{ev.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Playground Interativo */}
          <div className="lg:col-span-7 rounded-2xl bg-[#141418] border border-white/10 p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-black">Playground Ao Vivo</h2>
              <div className="flex items-center gap-2">
                <select
                  value={endpoint}
                  onChange={(e) =>
                    setEndpoint(
                      e.target.value as "/api/v1/events" | "/api/v1/openapi.json"
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#0A0A0C] border border-white/15 text-xs font-mono text-white outline-none"
                >
                  <option value="/api/v1/events">GET /api/v1/events</option>
                  <option value="/api/v1/openapi.json">
                    GET /api/v1/openapi.json
                  </option>
                </select>
                <button
                  type="button"
                  disabled={loading}
                  onClick={runSandboxRequest}
                  className="px-4 py-1.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  {loading ? "Executando..." : "Testar Endpoint"}
                </button>
              </div>
            </div>

            <pre className="flex-1 min-h-[360px] max-h-[520px] overflow-auto rounded-xl bg-[#0A0A0C] border border-white/10 p-4 text-[11px] font-mono text-emerald-300">
              {responseJson ||
                '// Clique em "Testar Endpoint" para inspecionar a resposta JSON ao vivo da API v1.'}
            </pre>

            <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              Todos os webhooks incluem o header{" "}
              <code className="text-white">x-moova-signature</code> (HMAC-SHA256 do
              body bruto com o segredo da organização).
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
