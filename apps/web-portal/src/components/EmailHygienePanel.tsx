"use client";

import { useEffect, useMemo, useState } from "react";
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
  History,
  Clock,
  FolderOpen,
  Save,
  RotateCcw,
} from "lucide-react";
import {
  analyzeEmailBatch,
  SAMPLE_EMAIL_BATCH,
  type EmailHygieneResult,
} from "@/lib/email-hygiene";

type FilterTab = "ALL" | "FIXED" | "VALID" | "INVALID" | "DUPLICATE";

interface SavedHygieneRun {
  id: string;
  createdAt: string;
  listName: string;
  fileName: string;
  rawInput: string;
  total: number;
  readyCount: number;
  corporateCount: number;
  fixedCount: number;
  invalidCount: number;
  duplicateCount: number;
  recoveryPct: number;
}

const HISTORY_STORAGE_KEY = "moova_email_hygiene_history_v1";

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
  const [listName, setListName] = useState("base-leads-moova-exemplo");
  const [fileName, setFileName] = useState("base-leads-moova-exemplo.csv");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("ALL");
  const [selectedProvider, setSelectedProvider] = useState<string>("ALL");
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedHygieneRun[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SavedHygieneRun[];
        if (Array.isArray(parsed)) {
          setHistory(parsed);
          return;
        }
      }
      // Semente inicial para demonstrar o histórico pronto para download imediato
      const initialReport = analyzeEmailBatch(SAMPLE_EMAIL_BATCH);
      const corpCount = initialReport.readyToSend.filter(
        (r) => r.provider === "corporativo / outro"
      ).length;
      const seedRun: SavedHygieneRun = {
        id: "hygiene-seed-1",
        createdAt: new Date().toLocaleString("pt-BR"),
        listName: "base-leads-moova-exemplo",
        fileName: "base-leads-moova-exemplo.csv",
        rawInput: SAMPLE_EMAIL_BATCH,
        total: initialReport.total,
        readyCount: initialReport.readyToSend.length,
        corporateCount: corpCount,
        fixedCount: initialReport.fixed.length,
        invalidCount: initialReport.invalid.length,
        duplicateCount: initialReport.duplicates.length,
        recoveryPct:
          initialReport.total > 0
            ? Math.round((initialReport.readyToSend.length / initialReport.total) * 100)
            : 0,
      };
      setHistory([seedRun]);
    } catch {
      // Fallback seguro caso localStorage esteja indisponível
    }
  }, []);

  function persistHistory(next: SavedHygieneRun[]) {
    setHistory(next);
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 30)));
    } catch {
      // Ignora erro de quota do navegador
    }
  }

  function saveRunToHistory(
    inputText: string,
    customListName?: string,
    customFileName?: string
  ) {
    const analyzed = analyzeEmailBatch(inputText);
    if (analyzed.total === 0) return;

    const corpCount = analyzed.readyToSend.filter(
      (r) => r.provider === "corporativo / outro"
    ).length;
    const name = (customListName ?? listName).trim() || "lista-higienizada";
    const file = (customFileName ?? fileName).trim() || `${name}.csv`;

    const entry: SavedHygieneRun = {
      id: `hygiene-${Date.now()}`,
      createdAt: new Date().toLocaleString("pt-BR"),
      listName: name,
      fileName: file,
      rawInput: inputText,
      total: analyzed.total,
      readyCount: analyzed.readyToSend.length,
      corporateCount: corpCount,
      fixedCount: analyzed.fixed.length,
      invalidCount: analyzed.invalid.length,
      duplicateCount: analyzed.duplicates.length,
      recoveryPct:
        analyzed.total > 0
          ? Math.round((analyzed.readyToSend.length / analyzed.total) * 100)
          : 0,
    };

    persistHistory([entry, ...history]);
    setCopiedToast(`Higienização "${name}" salva no histórico!`);
    setTimeout(() => setCopiedToast(null), 2600);
  }

  function handleReopenRun(run: SavedHygieneRun) {
    setRawInput(run.rawInput);
    setListName(run.listName);
    setFileName(run.fileName);
    setActiveFilter("ALL");
    setSelectedProvider("ALL");
    setCopiedToast(`Lista "${run.listName}" carregada no painel!`);
    setTimeout(() => setCopiedToast(null), 2600);
  }

  function handleDeleteRun(id: string) {
    persistHistory(history.filter((item) => item.id !== id));
  }

  function downloadRunCsv(
    run: SavedHygieneRun,
    mode: "READY" | "FIXED" | "INVALID"
  ) {
    const rep = analyzeEmailBatch(run.rawInput);
    const safePrefix = run.listName.replace(/[^a-z0-9-_]/gi, "_") || "lista";

    if (mode === "READY") {
      const rows = [
        "email,status,provedor,email_original,motivo",
        ...rep.readyToSend.map((r) =>
          [
            escapeCsv(r.normalized),
            r.status === "FIXED" ? "CORRIGIDO" : "VALIDO",
            escapeCsv(r.provider),
            escapeCsv(r.original),
            escapeCsv(r.reason),
          ].join(",")
        ),
      ];
      downloadTextFile(`${safePrefix}_prontos.csv`, rows.join("\n"));
      return;
    }

    if (mode === "FIXED") {
      const rows = [
        "email_original,email_corrigido,provedor,correcao_aplicada",
        ...rep.fixed.map((r) =>
          [
            escapeCsv(r.original),
            escapeCsv(r.normalized),
            escapeCsv(r.provider),
            escapeCsv(r.reason),
          ].join(",")
        ),
      ];
      downloadTextFile(`${safePrefix}_corrigidos.csv`, rows.join("\n"));
      return;
    }

    const rows = [
      "email_original,motivo",
      ...rep.invalid.map((r) =>
        [escapeCsv(r.original), escapeCsv(r.reason)].join(",")
      ),
    ];
    downloadTextFile(`${safePrefix}_invalidos.csv`, rows.join("\n"));
  }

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
    const baseName = file.name.replace(/\.(csv|txt)$/i, "");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawInput(reader.result);
        setListName(baseName);
        setFileName(file.name);
        saveRunToHistory(reader.result, baseName, file.name);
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
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex-1 min-w-[220px] flex items-center gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 shrink-0">
              Nome da Lista:
            </label>
            <input
              type="text"
              value={listName}
              onChange={(e) => {
                setListName(e.target.value);
                setFileName(`${e.target.value.trim() || "lista"}.csv`);
              }}
              placeholder="ex: leads-festival-brasilia"
              className="flex-1 max-w-sm rounded-lg bg-[#0A0A0C] border border-white/10 px-3 py-1.5 text-xs text-white outline-none focus:border-violet-500"
            />
          </div>
          <button
            type="button"
            disabled={report.total === 0}
            onClick={() => saveRunToHistory(rawInput)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-40 border border-emerald-500/30 text-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Salvar no Histórico
          </button>
        </div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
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

      {/* Histórico de Higienizações Salvas (acesso rápido para reabrir e baixar novamente) */}
      <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-black text-white flex items-center gap-2">
              <History className="w-4 h-4 text-violet-400" />
              Histórico de Higienizações Salvas
            </h4>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Relatórios de listas já processadas — clique para reabrir ou baixar novamente os CSVs separados.
            </p>
          </div>
          <span className="text-[11px] font-bold text-zinc-400 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            {history.length} {history.length === 1 ? "relatório salvo" : "relatórios salvos"}
          </span>
        </div>

        <div className="rounded-xl border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-white/5 text-[10px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-3.5 py-2.5">Data</th>
                <th className="px-3.5 py-2.5">Lista / Arquivo</th>
                <th className="px-3.5 py-2.5">Importados</th>
                <th className="px-3.5 py-2.5">Prontos</th>
                <th className="px-3.5 py-2.5">Corrigidos</th>
                <th className="px-3.5 py-2.5">Inválidos</th>
                <th className="px-3.5 py-2.5">Aproveitamento</th>
                <th className="px-3.5 py-2.5 text-right">Baixar Novamente / Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-zinc-500">
                    Nenhuma higienização salva ainda. Importe um CSV ou clique em &ldquo;Salvar no Histórico&rdquo;.
                  </td>
                </tr>
              ) : (
                history.map((run) => (
                  <tr key={run.id} className="hover:bg-white/[0.03]">
                    <td className="px-3.5 py-3 text-[11px] text-zinc-400 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        {run.createdAt}
                      </span>
                    </td>
                    <td className="px-3.5 py-3">
                      <p className="font-bold text-white leading-tight">{run.listName}</p>
                      <p className="text-[11px] text-zinc-500 font-mono">{run.fileName}</p>
                    </td>
                    <td className="px-3.5 py-3 font-bold text-zinc-200">{run.total}</td>
                    <td className="px-3.5 py-3">
                      <span className="font-black text-emerald-400">{run.readyCount}</span>
                      <span className="text-[10px] text-zinc-500 ml-1">
                        ({run.corporateCount} corp)
                      </span>
                    </td>
                    <td className="px-3.5 py-3 font-bold text-violet-300">{run.fixedCount}</td>
                    <td className="px-3.5 py-3 font-bold text-red-400">{run.invalidCount}</td>
                    <td className="px-3.5 py-3 font-black text-white">{run.recoveryPct}%</td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleReopenRun(run)}
                          title="Reabrir esta lista no editor"
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FolderOpen className="w-3 h-3 text-violet-300" />
                          Abrir
                        </button>
                        <button
                          type="button"
                          disabled={run.readyCount === 0}
                          onClick={() => downloadRunCsv(run, "READY")}
                          title="Baixar CSV com e-mails prontos para envio"
                          className="px-2.5 py-1.5 rounded-lg bg-lime-400/20 hover:bg-lime-400/30 disabled:opacity-30 border border-lime-400/30 text-[11px] font-bold text-lime-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          Prontos
                        </button>
                        <button
                          type="button"
                          disabled={run.fixedCount === 0}
                          onClick={() => downloadRunCsv(run, "FIXED")}
                          title="Baixar CSV somente dos corrigidos (De -> Para)"
                          className="px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 disabled:opacity-30 border border-violet-500/30 text-[11px] font-bold text-violet-200 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Corrigidos
                        </button>
                        <button
                          type="button"
                          disabled={run.invalidCount === 0}
                          onClick={() => downloadRunCsv(run, "INVALID")}
                          title="Baixar CSV somente dos inválidos"
                          className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 disabled:opacity-30 border border-red-500/30 text-[11px] font-bold text-red-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          Inválidos
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRun(run.id)}
                          title="Remover do histórico"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
