"use client";

import { useMemo, useState } from "react";
import {
  Wand2,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Copy,
  FileSpreadsheet,
  Filter,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  analyzeEmailBatch,
  SAMPLE_EMAIL_BATCH,
  type EmailHygieneResult,
} from "@/lib/email-hygiene";

type FilterTab = "ALL" | "FIXED" | "VALID" | "INVALID" | "DUPLICATE";

function downloadTextFile(filename: string, content: string, mime = "text/csv;charset=utf-8;") {
  const blob = new Blob(["\uFEFF" + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function EmailHygienePanel() {
  const [rawInput, setRawInput] = useState(SAMPLE_EMAIL_BATCH);
  const [activeFilter, setActiveFilter] = useState<FilterTab>("ALL");
  const [selectedProvider, setSelectedProvider] = useState<string>("ALL");
  const [copiedToast, setCopiedToast] = useState<string | null>(null);

  const report = useMemo(() => analyzeEmailBatch(rawInput), [rawInput]);

  const providersList = useMemo(
    () =>
      Object.entries(report.byProvider).sort((a, b) => b[1].length - a[1].length),
    [report.byProvider]
  );

  const visibleRows: EmailHygieneResult[] = useMemo(() => {
    let base: EmailHygieneResult[] = [];
    if (activeFilter === "ALL") {
      base = [
        ...report.fixed,
        ...report.valid,
        ...report.invalid,
        ...report.duplicates,
      ];
    } else if (activeFilter === "FIXED") {
      base = report.fixed;
    } else if (activeFilter === "VALID") {
      base = report.valid;
    } else if (activeFilter === "INVALID") {
      base = report.invalid;
    } else {
      base = report.duplicates;
    }

    if (selectedProvider !== "ALL") {
      base = base.filter((row) => row.provider === selectedProvider);
    }
    return base;
  }, [activeFilter, selectedProvider, report]);

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawInput(reader.result);
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  }

  function exportReadyCsv() {
    const rows = [
      "email,status,provedor,email_original,motivo",
      ...report.readyToSend.map((r) =>
        [
          escapeCsv(r.normalized),
          r.status === "FIXED" ? "CORRIGIDO" : "VALIDO",
          escapeCsv(r.provider),
          escapeCsv(r.original),
          escapeCsv(r.reason),
        ].join(",")
      ),
    ];
    downloadTextFile("moova_emails_prontos_envio.csv", rows.join("\n"));
  }

  function exportFixedOnlyCsv() {
    const rows = [
      "email_original,email_corrigido,provedor,correcao_aplicada",
      ...report.fixed.map((r) =>
        [
          escapeCsv(r.original),
          escapeCsv(r.normalized),
          escapeCsv(r.provider),
          escapeCsv(r.reason),
        ].join(",")
      ),
    ];
    downloadTextFile("moova_emails_corrigidos_de_para.csv", rows.join("\n"));
  }

  function exportValidOnlyCsv() {
    const rows = [
      "email,provedor",
      ...report.valid.map((r) =>
        [escapeCsv(r.normalized), escapeCsv(r.provider)].join(",")
      ),
    ];
    downloadTextFile("moova_emails_validos_originais.csv", rows.join("\n"));
  }

  function exportInvalidCsv() {
    const rows = [
      "email_original,motivo",
      ...report.invalid.map((r) =>
        [escapeCsv(r.original), escapeCsv(r.reason)].join(",")
      ),
    ];
    downloadTextFile("moova_emails_invalidos_quarentena.csv", rows.join("\n"));
  }

  function exportByProviderCsv(provider: string) {
    const list = report.byProvider[provider] ?? [];
    const safeName = provider.replace(/[^a-z0-9.-]/gi, "_");
    const rows = [
      "email,status,email_original",
      ...list.map((r) =>
        [
          escapeCsv(r.normalized),
          r.status === "FIXED" ? "CORRIGIDO" : "VALIDO",
          escapeCsv(r.original),
        ].join(",")
      ),
    ];
    downloadTextFile(`moova_emails_${safeName}.csv`, rows.join("\n"));
  }

  function copyReadyList() {
    const txt = report.readyToSend.map((r) => r.normalized).join("\n");
    navigator.clipboard?.writeText(txt);
    setCopiedToast(`${report.readyToSend.length} e-mails limpos copiados!`);
    setTimeout(() => setCopiedToast(null), 2600);
  }

  return (
    <div className="rounded-3xl bg-[#141418] border border-white/10 p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-lime-400">
            <Wand2 className="w-3.5 h-3.5" />
            Higienizador &amp; Exportação Separada de E-mails
          </div>
          <h3 className="text-lg font-black">
            Auto-Correção de Provedores &amp; Exportação por Lote
          </h3>
          <p className="text-xs text-zinc-400 max-w-2xl">
            Cole uma lista ou importe um <code>.csv</code> / <code>.txt</code>. O
            motor corrige automaticamente erros de digitação (ex:{" "}
            <code>@gmial.com</code>, <code>@gmal.com</code>, <code>@gmailcom</code>,{" "}
            <code>@gmail</code>, <code>@glail</code>, <code>@gmaim</code>,{" "}
            <code>@gmail.vom</code>, <code>@gmail.con</code>), remove duplicados e
            permite exportar tudo separado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-violet-300" />
            Importar CSV / TXT
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => setRawInput(SAMPLE_EMAIL_BATCH)}
            className="px-3.5 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/30 text-violet-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Carregar Exemplos
          </button>
          <button
            type="button"
            onClick={() => setRawInput("")}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-zinc-400 hover:text-red-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar
          </button>
        </div>
      </div>

      {/* Área de Entrada */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Lista de E-mails (1 por linha, separados por vírgula ou ponto-e-vírgula)
        </label>
        <textarea
          rows={5}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="Cole aqui sua base de e-mails para análise e correção automática..."
          className="w-full rounded-2xl bg-[#0A0A0C] border border-white/10 p-3.5 text-xs font-mono text-zinc-200 outline-none focus:border-violet-500 resize-y"
        />
      </div>

      {/* KPIs de Análise */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-3.5">
          <p className="text-[10px] font-bold uppercase text-zinc-500">Analisados</p>
          <p className="text-xl font-black mt-0.5">{report.total}</p>
        </div>
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5">
          <p className="text-[10px] font-bold uppercase text-emerald-300">
            Prontos p/ Envio
          </p>
          <p className="text-xl font-black text-emerald-300 mt-0.5">
            {report.readyToSend.length}
          </p>
        </div>
        <div className="rounded-2xl bg-violet-500/10 border border-violet-500/25 p-3.5">
          <p className="text-[10px] font-bold uppercase text-violet-300">
            Auto-Corrigidos
          </p>
          <p className="text-xl font-black text-violet-300 mt-0.5">
            {report.fixed.length}
          </p>
        </div>
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 p-3.5">
          <p className="text-[10px] font-bold uppercase text-amber-300">
            Duplicados
          </p>
          <p className="text-xl font-black text-amber-300 mt-0.5">
            {report.duplicates.length}
          </p>
        </div>
        <div className="rounded-2xl bg-red-500/10 border border-red-500/25 p-3.5">
          <p className="text-[10px] font-bold uppercase text-red-300">
            Inválidos
          </p>
          <p className="text-xl font-black text-red-300 mt-0.5">
            {report.invalid.length}
          </p>
        </div>
      </div>

      {/* Exportação Separada */}
      <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-black uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-lime-400" />
            Exportar Separado (CSV)
          </p>
          {copiedToast && (
            <span className="text-xs font-bold text-lime-400">
              {copiedToast}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={report.readyToSend.length === 0}
            onClick={exportReadyCsv}
            className="px-3.5 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Prontos p/ Envio ({report.readyToSend.length})
          </button>

          <button
            type="button"
            disabled={report.fixed.length === 0}
            onClick={exportFixedOnlyCsv}
            className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Só Corrigidos De→Para ({report.fixed.length})
          </button>

          <button
            type="button"
            disabled={report.valid.length === 0}
            onClick={exportValidOnlyCsv}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-500/30 text-emerald-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Só Válidos Originais ({report.valid.length})
          </button>

          <button
            type="button"
            disabled={report.invalid.length === 0}
            onClick={exportInvalidCsv}
            className="px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 disabled:opacity-40 border border-red-500/30 text-red-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Só Inválidos / Quarentena ({report.invalid.length})
          </button>

          <button
            type="button"
            disabled={report.readyToSend.length === 0}
            onClick={copyReadyList}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copiar Limpos
          </button>
        </div>

        {/* Exportação Separada por Provedor */}
        {providersList.length > 0 && (
          <div className="pt-2 border-t border-white/10 space-y-2">
            <p className="text-[11px] font-bold text-zinc-400">
              Exportar separado por provedor:
            </p>
            <div className="flex flex-wrap gap-2">
              {providersList.map(([provider, list]) => (
                <button
                  key={provider}
                  type="button"
                  onClick={() => exportByProviderCsv(provider)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-violet-600/30 border border-white/10 text-[11px] font-bold text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Download className="w-3 h-3 text-violet-400" />
                  @{provider} ({list.length})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filtros + Tabela De -> Para */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "ALL", label: `Todos (${report.total})` },
                { id: "FIXED", label: `Corrigidos (${report.fixed.length})` },
                { id: "VALID", label: `Válidos (${report.valid.length})` },
                { id: "INVALID", label: `Inválidos (${report.invalid.length})` },
                { id: "DUPLICATE", label: `Duplicados (${report.duplicates.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  activeFilter === t.id
                    ? "bg-violet-600 text-white"
                    : "bg-white/5 text-zinc-400 hover:bg-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-zinc-500" />
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="rounded-lg bg-[#0A0A0C] border border-white/10 px-2.5 py-1.5 text-xs text-zinc-200 outline-none"
            >
              <option value="ALL">Todos os provedores</option>
              {providersList.map(([provider, list]) => (
                <option key={provider} value={provider}>
                  {provider} ({list.length})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0A0A0C]">
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-[10px] uppercase tracking-wider text-zinc-400 sticky top-0">
                <tr>
                  <th className="px-3.5 py-2.5">Original</th>
                  <th className="px-3.5 py-2.5">Resultado / Corrigido</th>
                  <th className="px-3.5 py-2.5">Status</th>
                  <th className="px-3.5 py-2.5">Diagnóstico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visibleRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-zinc-500"
                    >
                      Nenhum e-mail encontrado neste filtro.
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row, idx) => (
                    <tr
                      key={`${row.original}-${idx}`}
                      className="hover:bg-white/[0.03]"
                    >
                      <td className="px-3.5 py-2.5 font-mono text-zinc-400">
                        {row.original}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono font-bold text-white">
                        {row.status === "INVALID" ? (
                          <span className="text-red-400 line-through">
                            {row.original}
                          </span>
                        ) : (
                          <span
                            className={
                              row.status === "FIXED"
                                ? "text-lime-300"
                                : "text-zinc-200"
                            }
                          >
                            {row.normalized}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5">
                        {row.status === "FIXED" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-black">
                            <Wand2 className="w-3 h-3" /> CORRIGIDO
                          </span>
                        )}
                        {row.status === "VALID" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                            <CheckCircle2 className="w-3 h-3" /> VÁLIDO
                          </span>
                        )}
                        {row.status === "INVALID" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-black">
                            <AlertTriangle className="w-3 h-3" /> INVÁLIDO
                          </span>
                        )}
                        {row.status === "DUPLICATE" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black">
                            DUPLICADO
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-[11px] text-zinc-400">
                        {row.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
