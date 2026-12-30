"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, CheckCircle2, Ban, RefreshCw, Loader2 } from "lucide-react";

interface SafetyReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  matchId: string | null;
  reason: string;
  details: string | null;
  status: "OPEN" | "REVIEWED" | "BANNED";
  createdAt: string;
}

export function AdminSafetyModerationPanel() {
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch("/api/squads/safety-report", { cache: "no-store" });
      const data = (await res.json()) as { ok: boolean; reports?: SafetyReport[] };
      if (data.ok && data.reports) {
        setReports(data.reports);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  async function updateStatus(id: string, status: "REVIEWED" | "BANNED") {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/squads/safety-report", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setReports((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status } : r))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const openCount = reports.filter((r) => r.status === "OPEN").length;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#111114] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            Moderação Match de Rolê & Segurança ({openCount} abertas)
          </h2>
          <p className="text-xs text-zinc-400">
            Todas as denúncias e bloqueios 1-clique feitos no Chat de Match de
            Rolê aparecem aqui em tempo real para revisão ou banimento.
          </p>
        </div>
        <button
          type="button"
          onClick={loadReports}
          className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Atualizar Fila
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-10 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
          Carregando fila de segurança...
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-8 text-center text-xs text-zinc-400">
          Nenhuma denúncia registrada. Ambiente 100% seguro!
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl bg-[#111114] border border-white/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      rep.status === "OPEN"
                        ? "bg-rose-500/20 text-rose-300"
                        : rep.status === "BANNED"
                          ? "bg-red-600 text-white"
                          : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {rep.status === "OPEN"
                      ? "EM ABERTO"
                      : rep.status === "BANNED"
                        ? "CONTA BANIDA"
                        : "REVISADO"}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white/5 text-amber-300">
                    Motivo: {rep.reason}
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    {new Date(rep.createdAt).toLocaleString("pt-BR")}
                  </span>
                </div>
                <p className="text-sm font-bold text-white">
                  Denunciado:{" "}
                  <span className="text-rose-400">{rep.reportedUserId}</span>{" "}
                  <span className="text-zinc-500 font-normal">
                    (por {rep.reporterId})
                  </span>
                </p>
                {rep.details && (
                  <p className="text-xs text-zinc-400">{rep.details}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={updatingId === rep.id || rep.status === "REVIEWED"}
                  onClick={() => updateStatus(rep.id, "REVIEWED")}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Arquivar
                </button>
                <button
                  type="button"
                  disabled={updatingId === rep.id || rep.status === "BANNED"}
                  onClick={() => updateStatus(rep.id, "BANNED")}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Ban className="w-3.5 h-3.5" /> Banir Conta
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
