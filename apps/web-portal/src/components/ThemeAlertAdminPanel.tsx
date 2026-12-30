"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BellRing,
  Bot,
  CheckCircle2,
  Download,
  PauseCircle,
  PlayCircle,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  ALL_HOME_AND_GENRE_CATEGORIES,
  dispatchAiAgentForTheme,
  loadThemeAlerts,
  removeThemeAlertSubscriber,
  toggleThemeAlertStatus,
  type ThemeAlertSubscriber,
} from "@/lib/theme-alert-store";

export function ThemeAlertAdminPanel() {
  const [subscribers, setSubscribers] = useState<ThemeAlertSubscriber[]>([]);
  const [selectedTheme, setSelectedTheme] = useState<string>("ALL");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setSubscribers(loadThemeAlerts());
    sync();
    window.addEventListener("moova-theme-alerts-change", sync);
    return () => window.removeEventListener("moova-theme-alerts-change", sync);
  }, []);

  const filtered = useMemo(() => {
    if (selectedTheme === "ALL") return subscribers;
    return subscribers.filter((s) => s.themeSlug === selectedTheme);
  }, [subscribers, selectedTheme]);

  const activeCount = useMemo(
    () => subscribers.filter((s) => s.status === "ACTIVE").length,
    [subscribers]
  );

  const totalDispatches = useMemo(
    () => subscribers.reduce((acc, s) => acc + s.dispatchesCount, 0),
    [subscribers]
  );

  const themeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of subscribers) {
      map.set(s.themeSlug, (map.get(s.themeSlug) ?? 0) + 1);
    }
    return map;
  }, [subscribers]);

  function handleDispatchAi() {
    const { sentCount, updated } = dispatchAiAgentForTheme(selectedTheme);
    setSubscribers(updated);
    const label =
      selectedTheme === "ALL"
        ? "todos os temas ativos"
        : ALL_HOME_AND_GENRE_CATEGORIES.find((c) => c.slug === selectedTheme)
            ?.label ?? selectedTheme;
    setNotice(
      sentCount > 0
        ? `Agente de IA disparou ${sentCount} e-mail(s) personalizado(s) via Aurion Mail para "${label}".`
        : `Nenhum lead ativo encontrado para "${label}".`
    );
  }

  function handleExportCsv() {
    const header = "email,tema,status,disparos_ia,auto_corrigido,criado_em";
    const rows = filtered.map((s) =>
      [
        s.email,
        `"${s.themeLabel}"`,
        s.status,
        s.dispatchesCount,
        s.autoFixed ? "SIM" : "NAO",
        s.createdAt,
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moova-alertas-ia-${selectedTheme}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Ações */}
      <div className="rounded-3xl bg-[#141418] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-black uppercase tracking-widest text-violet-400 inline-flex items-center gap-1.5">
            <Bot className="w-4 h-4" /> Agente de E-mail IA • Lista de Interesse por Tema
          </p>
          <h2 className="text-xl font-black">
            Alertas de Pré-Venda &amp; Envios Automáticos por IA
          </h2>
          <p className="text-xs text-zinc-400 max-w-2xl">
            Todo e-mail cadastrado em &ldquo;Me avise&rdquo; nas páginas de temas
            entra automaticamente aqui (com auto-correção de provedores) para o
            Agente de IA disparar ofertas e aberturas de lotes via Aurion Mail.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Exportar CSV ({filtered.length})
          </button>
          <button
            type="button"
            onClick={handleDispatchAi}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Disparar Agente de IA agora
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-xs text-emerald-200 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-black cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">Fechar</span>
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
          <p className="text-[11px] font-bold text-zinc-400">Total na Lista IA</p>
          <p className="text-2xl font-black mt-1">{subscribers.length}</p>
        </div>
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
          <p className="text-[11px] font-bold text-zinc-400">Ativos para Envio</p>
          <p className="text-2xl font-black text-lime-300 mt-1">{activeCount}</p>
        </div>
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
          <p className="text-[11px] font-bold text-zinc-400">Temas com Leads</p>
          <p className="text-2xl font-black text-violet-300 mt-1">
            {themeCounts.size}
          </p>
        </div>
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
          <p className="text-[11px] font-bold text-zinc-400">Disparos IA Feitos</p>
          <p className="text-2xl font-black text-amber-300 mt-1">
            {totalDispatches}
          </p>
        </div>
      </div>

      {/* Filtro por Todas as Categorias da Home */}
      <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-3">
        <p className="text-[11px] font-black uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5">
          <BellRing className="w-3.5 h-3.5 text-fuchsia-400" />
          Filtrar por Categoria / Tema da Home
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTheme("ALL")}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
              selectedTheme === "ALL"
                ? "bg-white text-zinc-950 border-white"
                : "bg-white/5 text-zinc-300 border-white/10 hover:border-violet-400"
            }`}
          >
            Todos ({subscribers.length})
          </button>
          {ALL_HOME_AND_GENRE_CATEGORIES.map((cat) => {
            const count = themeCounts.get(cat.slug) ?? 0;
            const active = selectedTheme === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedTheme(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                  active
                    ? "bg-violet-600 text-white border-violet-500"
                    : count > 0
                      ? "bg-violet-500/15 text-violet-200 border-violet-500/30 hover:border-violet-400"
                      : "bg-white/5 text-zinc-400 border-white/10 hover:border-white/25"
                }`}
              >
                {cat.label}
                {count > 0 ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de Inscritos */}
      <div className="rounded-3xl bg-[#141418] border border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-black">
            Inscritos na Fila do Agente de IA ({filtered.length})
          </h3>
          <span className="text-[11px] text-zinc-400 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Envio automático ao publicar evento no tema
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-zinc-400">
            Nenhum e-mail cadastrado para este tema ainda.
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filtered.map((sub) => (
              <div
                key={sub.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">{sub.email}</span>
                    {sub.autoFixed && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black">
                        Auto-corrigido ({sub.originalEmail})
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[10px] font-bold">
                      {sub.themeLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        sub.status === "ACTIVE"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-zinc-700 text-zinc-300"
                      }`}
                    >
                      {sub.status === "ACTIVE" ? "Ativo IA" : "Pausado"}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Disparos recebidos: <strong>{sub.dispatchesCount}</strong>
                    {sub.lastDispatchedAt
                      ? ` • Último envio: ${new Date(sub.lastDispatchedAt).toLocaleString("pt-BR")}`
                      : " • Aguardando próximo evento"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubscribers(toggleThemeAlertStatus(sub.id))}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {sub.status === "ACTIVE" ? (
                      <>
                        <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
                        Pausar
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
                        Ativar
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSubscribers(removeThemeAlertSubscriber(sub.id))
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                    title="Remover da lista"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
