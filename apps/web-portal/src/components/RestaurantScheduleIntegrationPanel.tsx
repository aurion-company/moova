"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Link2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  EXTERNAL_PROVIDER_META,
  getRestaurantSchedule,
  saveRestaurantSchedule,
  type ExternalReservationProvider,
  type RestaurantScheduleConfig,
} from "@/lib/restaurant-schedule-store";

const WEEK_DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const PRESET_SLOTS = {
  almoco: ["11:30", "12:00", "12:30", "13:00", "13:30", "14:00"],
  happy: ["17:00", "17:30", "18:00", "18:30"],
  jantar: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
};

export function RestaurantScheduleIntegrationPanel({
  venueSlug = "casa-cerrado-contemporaneo-asa-sul",
  darkMode = false,
  compact = false,
  onChange,
}: {
  venueSlug?: string;
  darkMode?: boolean;
  compact?: boolean;
  onChange?: (cfg: RestaurantScheduleConfig) => void;
}) {
  const [config, setConfig] = useState<RestaurantScheduleConfig>(() =>
    getRestaurantSchedule(venueSlug)
  );
  const [newSlot, setNewSlot] = useState("19:00");
  const [testingApi, setTestingApi] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setConfig(getRestaurantSchedule(venueSlug));
  }, [venueSlug]);

  function commit(next: RestaurantScheduleConfig) {
    setConfig(next);
    saveRestaurantSchedule(next);
    onChange?.(next);
  }

  function toggleDay(day: string) {
    const exists = config.openDays.includes(day);
    const nextDays = exists
      ? config.openDays.filter((d) => d !== day)
      : [...config.openDays, day];
    commit({ ...config, openDays: nextDays });
  }

  function handleAddSlot() {
    if (!/^\d{2}:\d{2}$/.test(newSlot)) return;
    if (config.timeSlots.includes(newSlot)) return;
    commit({
      ...config,
      timeSlots: [...config.timeSlots, newSlot].sort(),
    });
  }

  function handleRemoveSlot(slot: string) {
    commit({
      ...config,
      timeSlots: config.timeSlots.filter((s) => s !== slot),
    });
  }

  function applyPreset(slots: string[]) {
    const merged = Array.from(new Set([...config.timeSlots, ...slots])).sort();
    commit({ ...config, timeSlots: merged });
  }

  async function handleTestApiSync() {
    setTestingApi(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/restaurant-integrations/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: config.slug,
          provider: config.externalProvider,
          apiUrl: config.externalApiUrl,
          apiKey: config.externalApiKey,
          timeSlots: config.timeSlots,
          openDays: config.openDays,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        syncedAt?: string;
        error?: string;
      };
      if (!json.ok) {
        setErrorMessage(json.error || "Falha ao conectar com a API externa.");
        return;
      }
      commit({ ...config, lastSyncedAt: json.syncedAt });
      setStatusMessage(json.message || "Sincronizado com sucesso!");
    } catch {
      setErrorMessage("Erro de rede ao testar a integração.");
    } finally {
      setTestingApi(false);
    }
  }

  const cardClass = darkMode
    ? "bg-[#141418] border-white/10 text-white"
    : "bg-white border-zinc-200 text-zinc-900";
  const inputClass = darkMode
    ? "bg-[#0A0A0C] border-white/15 text-white placeholder:text-zinc-500"
    : "bg-[#FAF9F6] border-zinc-300 text-zinc-900";
  const muted = darkMode ? "text-zinc-400" : "text-zinc-500";

  const providerMeta = EXTERNAL_PROVIDER_META[config.externalProvider];

  return (
    <div
      className={`rounded-3xl border ${compact ? "p-4 sm:p-5" : "p-6"} space-y-5 ${cardClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-black uppercase tracking-widest text-violet-500 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Horários de Reserva &amp; Integração API
          </p>
          <h3 className="text-base sm:text-lg font-black mt-0.5">
            Turnos exatos do restaurante + Conexão com sistemas externos
          </h3>
        </div>
        {config.lastSyncedAt && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-black">
            <ShieldCheck className="w-3.5 h-3.5" />
            Sincronizado
          </span>
        )}
      </div>

      {/* 1. DIAS DE FUNCIONAMENTO */}
      <div className="space-y-2">
        <p className={`text-xs font-bold ${muted}`}>Dias com reserva aberta</p>
        <div className="flex flex-wrap gap-1.5">
          {WEEK_DAYS.map((day) => {
            const active = config.openDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                  active
                    ? "bg-violet-600 text-white border-violet-600"
                    : darkMode
                      ? "bg-white/5 border-white/10 text-zinc-400"
                      : "bg-[#FAF9F6] border-zinc-200 text-zinc-600"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. HORÁRIOS EXATOS DOS TURNOS */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={`text-xs font-bold ${muted}`}>
            Horários dos turnos ({config.timeSlots.length} cadastrados)
          </p>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => applyPreset(PRESET_SLOTS.almoco)}
              className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold cursor-pointer"
            >
              + Almoço
            </button>
            <button
              type="button"
              onClick={() => applyPreset(PRESET_SLOTS.happy)}
              className="px-2.5 py-1 rounded-full bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 font-bold cursor-pointer"
            >
              + Happy Hour
            </button>
            <button
              type="button"
              onClick={() => applyPreset(PRESET_SLOTS.jantar)}
              className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 font-bold cursor-pointer"
            >
              + Jantar
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {config.timeSlots.map((slot) => (
            <span
              key={slot}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-black ${
                darkMode
                  ? "bg-white/5 border-white/15 text-white"
                  : "bg-[#FAF9F6] border-zinc-200 text-zinc-900"
              }`}
            >
              {slot}
              <button
                type="button"
                onClick={() => handleRemoveSlot(slot)}
                className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                aria-label={`Remover ${slot}`}
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <input
            type="time"
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold outline-none focus:border-violet-500 ${inputClass}`}
          />
          <button
            type="button"
            onClick={handleAddSlot}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-violet-600 hover:bg-violet-700 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar horário
          </button>

          <div className="flex items-center gap-2 ml-auto text-xs">
            <label className={`font-bold ${muted}`}>Sinal/pessoa (R$):</label>
            <input
              type="number"
              min={0}
              step={5}
              value={Math.round(config.depositPerPersonCents / 100)}
              onChange={(e) =>
                commit({
                  ...config,
                  depositPerPersonCents: Math.max(
                    0,
                    Number(e.target.value || "0") * 100
                  ),
                })
              }
              className={`w-20 px-2.5 py-1.5 rounded-xl border text-xs font-bold outline-none ${inputClass}`}
            />
          </div>
        </div>
      </div>

      {/* 3. INTERLIGAR COM APIs DE OUTROS SISTEMAS */}
      <div
        className={`pt-4 border-t space-y-3 ${
          darkMode ? "border-white/10" : "border-zinc-200"
        }`}
      >
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-fuchsia-500" />
          <h4 className="text-sm font-black">
            Interligar com API de outro sistema de reservas / PDV
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className={`font-bold ${muted}`}>Sistema / Provedor</label>
            <select
              value={config.externalProvider}
              onChange={(e) => {
                const nextProvider = e.target.value as ExternalReservationProvider;
                commit({
                  ...config,
                  externalProvider: nextProvider,
                  externalApiUrl:
                    EXTERNAL_PROVIDER_META[nextProvider].defaultEndpoint || "",
                });
              }}
              className={`w-full px-3 py-2.5 rounded-xl border font-bold outline-none focus:border-violet-500 ${inputClass}`}
            >
              {(
                Object.keys(EXTERNAL_PROVIDER_META) as ExternalReservationProvider[]
              ).map((key) => (
                <option key={key} value={key}>
                  {EXTERNAL_PROVIDER_META[key].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className={`font-bold ${muted}`}>
              Limite de lugares por turno
            </label>
            <input
              type="number"
              min={2}
              max={500}
              value={config.maxSeatsPerSlot}
              onChange={(e) =>
                commit({
                  ...config,
                  maxSeatsPerSlot: Math.max(2, Number(e.target.value || "20")),
                })
              }
              className={`w-full px-3 py-2.5 rounded-xl border font-bold outline-none focus:border-violet-500 ${inputClass}`}
            />
          </div>
        </div>

        <p className={`text-[11px] ${muted}`}>{providerMeta.docsHint}</p>

        {config.externalProvider !== "NONE" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className={`font-bold ${muted}`}>
                Endpoint API / Webhook URL
              </label>
              <input
                type="url"
                value={config.externalApiUrl}
                onChange={(e) =>
                  commit({ ...config, externalApiUrl: e.target.value })
                }
                placeholder="https://api.sistema.com.br/reservas"
                className={`w-full px-3 py-2.5 rounded-xl border font-mono outline-none focus:border-violet-500 ${inputClass}`}
              />
            </div>

            <div className="space-y-1">
              <label className={`font-bold ${muted}`}>
                API Key / Bearer Token
              </label>
              <input
                type="password"
                value={config.externalApiKey}
                onChange={(e) =>
                  commit({ ...config, externalApiKey: e.target.value })
                }
                placeholder="sk_live_..."
                className={`w-full px-3 py-2.5 rounded-xl border font-mono outline-none focus:border-violet-500 ${inputClass}`}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={config.autoSyncEnabled}
              onChange={(e) =>
                commit({ ...config, autoSyncEnabled: e.target.checked })
              }
              className="accent-violet-600"
            />
            Sincronização bidirecional automática (turnos &amp; no-show)
          </label>

          <button
            type="button"
            disabled={testingApi}
            onClick={handleTestApiSync}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${testingApi ? "animate-spin" : ""}`}
            />
            {testingApi
              ? "Validando conexão..."
              : "Salvar & Testar Integração API"}
          </button>
        </div>

        {statusMessage && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 text-xs font-bold text-rose-500">
            {errorMessage}
          </div>
        )}
      </div>
    </div>
  );
}
