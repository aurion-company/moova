"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Car,
  Bike,
  Accessibility,
  Crown,Download,
  Save,
  Trash2,
  Eye,
  Pencil,
  LogIn,
  LogOut,
  Route,
  Eraser,
  CheckCircle2,
  Zap,
  Bus,
  Footprints,
  Ban,
  MapPin,
  ExternalLink,
} from "lucide-react";
import {
  DEFAULT_PARKING_PRICES,
  PARKING_COLS,
  PARKING_ROWS,
  PARKING_ROW_LETTERS,
  buildZonesFromGrid,
  createArenaParkingTemplate,
  createEmptyParkingGrid,
  isParkingSpotCell,
  saveLocalParkingLot,
  type ParkingCategoryPrice,
  type ParkingCellType,
  type ParkingLotDTO,
  type ParkingMappingMode,
  type ParkingSpotCategory,
} from "@/lib/parking-data";

interface ToolMeta {
  type: ParkingCellType;
  label: string;
  shortLabel: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  isSpot: boolean;
}

const TOOLS: ToolMeta[] = [
  {
    type: "STANDARD",
    label: "Vaga Padrão",
    shortLabel: "P",
    bgClass: "bg-sky-500/25",
    borderClass: "border-sky-400/60",
    textClass: "text-sky-200",
    isSpot: true,
  },
  {
    type: "VIP",
    label: "VIP Coberta",
    shortLabel: "VIP",
    bgClass: "bg-violet-600/35",
    borderClass: "border-violet-400/70",
    textClass: "text-violet-200",
    isSpot: true,
  },
  {
    type: "EV",
    label: "Elétrico (EV Wallbox)",
    shortLabel: "EV",
    bgClass: "bg-emerald-500/25",
    borderClass: "border-emerald-400/60",
    textClass: "text-emerald-200",
    isSpot: true,
  },
  {
    type: "PCD",
    label: "Vaga PCD",
    shortLabel: "PCD",
    bgClass: "bg-blue-600/35",
    borderClass: "border-blue-400/70",
    textClass: "text-blue-100",
    isSpot: true,
  },
  {
    type: "MOTO",
    label: "Vaga Moto",
    shortLabel: "M",
    bgClass: "bg-amber-500/25",
    borderClass: "border-amber-400/60",
    textClass: "text-amber-200",
    isSpot: true,
  },
  {
    type: "VALET",
    label: "Área Valet",
    shortLabel: "VLT",
    bgClass: "bg-fuchsia-600/35",
    borderClass: "border-fuchsia-400/70",
    textClass: "text-fuchsia-200",
    isSpot: true,
  },
  {
    type: "VAN",
    label: "Van / Excursão",
    shortLabel: "VAN",
    bgClass: "bg-indigo-500/25",
    borderClass: "border-indigo-400/60",
    textClass: "text-indigo-200",
    isSpot: true,
  },
  {
    type: "ROAD",
    label: "Via / Corredor",
    shortLabel: "═",
    bgClass: "bg-zinc-800/90",
    borderClass: "border-zinc-700",
    textClass: "text-zinc-500",
    isSpot: false,
  },
  {
    type: "PEDESTRIAN_EXIT",
    label: "Saída Pedestre (Palco)",
    shortLabel: "PALCO",
    bgClass: "bg-amber-400/25",
    borderClass: "border-amber-400",
    textClass: "text-amber-200",
    isSpot: false,
  },
  {
    type: "GATE_IN",
    label: "Cancela Entrada",
    shortLabel: "IN",
    bgClass: "bg-lime-400/25",
    borderClass: "border-lime-400",
    textClass: "text-lime-300",
    isSpot: false,
  },
  {
    type: "GATE_OUT",
    label: "Cancela Saída",
    shortLabel: "OUT",
    bgClass: "bg-rose-500/25",
    borderClass: "border-rose-400",
    textClass: "text-rose-200",
    isSpot: false,
  },
  {
    type: "OBSTACLE",
    label: "Pilar / Obstáculo",
    shortLabel: "■",
    bgClass: "bg-zinc-900",
    borderClass: "border-zinc-700",
    textClass: "text-zinc-500",
    isSpot: false,
  },
  {
    type: "EMPTY",
    label: "Borracha",
    shortLabel: "",
    bgClass: "bg-[#0F0F13]",
    borderClass: "border-white/5",
    textClass: "text-zinc-600",
    isSpot: false,
  },
];

const TOOL_MAP = Object.fromEntries(TOOLS.map((t) => [t.type, t])) as Record<
  ParkingCellType,
  ToolMeta
>;

const EVENT_PRESETS = [
  {
    slug: "eclipse-techno-setor-de-clubes",
    label: "ECLIPSE // Open Air Techno",
  },
  {
    slug: "sunset-pagode-sertanejo-pontao",
    label: "Sunset Pagode & Sertanejo — Pontão",
  },
  {
    slug: "o-auto-da-compadecida-ccbb-bsb",
    label: "O Auto da Compadecida — CCBB",
  },
];

const SPOT_CATEGORIES: ParkingSpotCategory[] = [
  "STANDARD",
  "VIP",
  "EV",
  "MOTO",
  "VALET",
  "VAN",
  "PCD",
];

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function ParkingMapBuilder() {
  const [eventSlug, setEventSlug] = useState(EVENT_PRESETS[0].slug);
  const [lotName, setLotName] = useState("Estacionamento Oficial — Arena Orla");
  const [mode, setMode] = useState<ParkingMappingMode>("HYBRID");
  const [gateAddress, setGateAddress] = useState(
    "Portão Sul — Setor de Clubes Sul, Brasília - DF"
  );
  const [gateLat, setGateLat] = useState(-15.8152);
  const [gateLng, setGateLng] = useState(-47.8529);
  const [walkingMinutes, setWalkingMinutes] = useState(2);
  const [grid, setGrid] = useState<ParkingCellType[][]>(() =>
    createArenaParkingTemplate()
  );
  const [activeTool, setActiveTool] = useState<ParkingCellType>("STANDARD");
  const [isPainting, setIsPainting] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [prices, setPrices] = useState<
    Record<ParkingSpotCategory, ParkingCategoryPrice>
  >(() => ({ ...DEFAULT_PARKING_PRICES }));

  function paintCell(r: number, c: number) {
    setGrid((prev) => {
      if (prev[r][c] === activeTool) return prev;
      const next = prev.map((row) => [...row]);
      next[r][c] = activeTool;
      return next;
    });
  }

  const stats = useMemo(() => {
    const counts: Record<ParkingCellType, number> = {
      EMPTY: 0,
      STANDARD: 0,
      VIP: 0,
      PCD: 0,
      MOTO: 0,
      VALET: 0,
      EV: 0,
      VAN: 0,
      ROAD: 0,
      GATE_IN: 0,
      GATE_OUT: 0,
      PEDESTRIAN_EXIT: 0,
      OBSTACLE: 0,
    };
    for (const row of grid) {
      for (const cell of row) {
        counts[cell] = (counts[cell] ?? 0) + 1;
      }
    }
    const totalSpots =
      counts.STANDARD +
      counts.VIP +
      counts.PCD +
      counts.MOTO +
      counts.VALET +
      counts.EV +
      counts.VAN;

    let maxPresaleRevenueCents = 0;
    let maxOnSiteRevenueCents = 0;
    for (const cat of SPOT_CATEGORIES) {
      maxPresaleRevenueCents += counts[cat] * (prices[cat]?.presaleCents ?? 0);
      maxOnSiteRevenueCents += counts[cat] * (prices[cat]?.onSiteCents ?? 0);
    }

    return {
      counts,
      totalSpots,
      maxPresaleRevenueCents,
      maxOnSiteRevenueCents,
    };
  }, [grid, prices]);

  async function handlePublishMap() {
    setSaving(true);
    setFeedback(null);
    const dto: ParkingLotDTO = {
      id: `lot-${eventSlug}`,
      eventSlug,
      lotName,
      mode,
      rows: PARKING_ROWS,
      cols: PARKING_COLS,
      gateAddress,
      gateLat,
      gateLng,
      walkingMinutes,
      presaleEndsLabel: "Tarifa antecipada válida até 2h antes da abertura",
      prices,
      grid,
      occupiedSpots: ["A-03", "D-02"],
      zones: buildZonesFromGrid(grid, prices, ["A-03", "D-02"]),
    };

    saveLocalParkingLot(dto);

    try {
      const res = await fetch("/api/parking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug,
          lotName,
          mode,
          rows: PARKING_ROWS,
          cols: PARKING_COLS,
          gateAddress,
          gateLat,
          gateLng,
          walkingMinutes,
          prices,
          grid,
        }),
      });
      const data = await res.json();
      setFeedback(
        data?.persisted
          ? `Mapa "${lotName}" publicado no PostgreSQL com ${stats.totalSpots} vagas! Já está ativo na página do evento.`
          : `Mapa "${lotName}" publicado (${stats.totalSpots} vagas) e sincronizado ao vivo na página do evento!`
      );
    } catch {
      setFeedback(
        `Mapa "${lotName}" salvo localmente (${stats.totalSpots} vagas) e ativo na página do evento.`
      );
    } finally {
      setSaving(false);
    }
  }

  function handleExportJson() {
    const spots: Array<{
      code: string;
      row: number;
      col: number;
      type: ParkingSpotCategory;
      onSitePriceCents: number;
      presalePriceCents: number;
    }> = [];
    grid.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (isParkingSpotCell(cell)) {
          spots.push({
            code: `${PARKING_ROW_LETTERS[r]}-${String(c + 1).padStart(2, "0")}`,
            row: r,
            col: c,
            type: cell,
            onSitePriceCents: prices[cell]?.onSiteCents ?? 0,
            presalePriceCents: prices[cell]?.presaleCents ?? 0,
          });
        }
      });
    });

    const payload = {
      eventSlug,
      lotName,
      mode,
      gate: { address: gateAddress, lat: gateLat, lng: gateLng, walkingMinutes },
      dimensions: { rows: PARKING_ROWS, cols: PARKING_COLS },
      summary: {
        totalSpots: stats.totalSpots,
        maxPresaleRevenueCents: stats.maxPresaleRevenueCents,
        maxOnSiteRevenueCents: stats.maxOnSiteRevenueCents,
      },
      prices,
      spots,
      grid,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moova-estacionamento-${eventSlug}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback("JSON do mapa de estacionamento exportado!");
  }

  function renderToolIcon(type: ParkingCellType) {
    switch (type) {
      case "STANDARD":
        return <Car className="w-3.5 h-3.5" />;
      case "VIP":
        return <Crown className="w-3.5 h-3.5" />;
      case "EV":
        return <Zap className="w-3.5 h-3.5" />;
      case "PCD":
        return <Accessibility className="w-3.5 h-3.5" />;
      case "MOTO":
        return <Bike className="w-3.5 h-3.5" />;
      case "VALET":
        return null;
      case "VAN":
        return <Bus className="w-3.5 h-3.5" />;
      case "ROAD":
        return <Route className="w-3.5 h-3.5" />;
      case "PEDESTRIAN_EXIT":
        return <Footprints className="w-3.5 h-3.5" />;
      case "GATE_IN":
        return <LogIn className="w-3.5 h-3.5" />;
      case "GATE_OUT":
        return <LogOut className="w-3.5 h-3.5" />;
      case "OBSTACLE":
        return <Ban className="w-3.5 h-3.5" />;
      default:
        return <Eraser className="w-3.5 h-3.5" />;
    }
  }

  return (
    <div
      className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-16"
      onMouseUp={() => setIsPainting(false)}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0C]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/parceiro"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white shrink-0"
            >
              <ArrowLeft className="w-4 h-4" /> Parceiro
            </Link>
            <span className="text-white/20">|</span>
            <input
              type="text"
              value={lotName}
              onChange={(e) => setLotName(e.target.value)}
              className="bg-transparent font-black text-sm sm:text-base text-white outline-none border-b border-transparent focus:border-violet-500 truncate w-48 sm:w-72"
            />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/eventos/${eventSlug}#estacionamento-oficial`}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 text-xs font-bold items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Ver no Evento
            </Link>
            <button
              type="button"
              onClick={() => {
                setPreviewMode((v) => !v);
                setSelectedSpot(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer ${
                previewMode
                  ? "bg-lime-400 text-zinc-950 border-lime-400"
                  : "bg-white/5 border-white/10 text-zinc-200 hover:bg-white/10"
              }`}
            >
              {previewMode ? (
                <>
                  <Pencil className="w-3.5 h-3.5" /> Editar
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Preview
                </>
              )}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handlePublishMap}
              className="px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />{" "}
              {saving ? "Publicando..." : "Publicar no Evento"}
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> JSON
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {feedback && (
          <div className="rounded-xl bg-lime-400/15 border border-lime-400/35 px-4 py-2.5 text-xs font-semibold text-lime-200 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-lime-300 shrink-0" />
              {feedback}
            </span>
            <Link
              href={`/eventos/${eventSlug}#estacionamento-oficial`}
              className="text-lime-300 font-black underline shrink-0"
            >
              Abrir página do evento →
            </Link>
          </div>
        )}

        {/* Vínculo do Evento, Modo de Operação e GPS da Cancela */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-2xl bg-[#141418] border border-white/10 p-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-violet-300">
              Evento Vinculado
            </label>
            <select
              value={eventSlug}
              onChange={(e) => setEventSlug(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-white outline-none focus:border-violet-500"
            >
              {EVENT_PRESETS.map((ev) => (
                <option key={ev.slug} value={ev.slug}>
                  {ev.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-violet-300">
              Modo de Venda
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as ParkingMappingMode)}
              className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-white outline-none focus:border-violet-500"
            >
              <option value="HYBRID">Híbrido (Mapa + Bolsões)</option>
              <option value="NUMBERED_SPOTS">Somente Vagas Numeradas</option>
              <option value="ZONES_ONLY">Somente Bolsões / Setores</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-violet-300 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Endereço da Cancela (Waze)
            </label>
            <input
              type="text"
              value={gateAddress}
              onChange={(e) => setGateAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-white outline-none focus:border-violet-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400">Lat</label>
              <input
                type="number"
                step="0.0001"
                value={gateLat}
                onChange={(e) => setGateLat(Number(e.target.value))}
                className="w-full px-2 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-white font-mono text-[11px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400">Lng</label>
              <input
                type="number"
                step="0.0001"
                value={gateLng}
                onChange={(e) => setGateLng(Number(e.target.value))}
                className="w-full px-2 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-white font-mono text-[11px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400">Min pé</label>
              <input
                type="number"
                min={1}
                max={30}
                value={walkingMinutes}
                onChange={(e) => setWalkingMinutes(Math.max(1, Number(e.target.value)))}
                className="w-full px-2 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-white font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
            <p className="text-[11px] text-zinc-400 font-semibold">
              Total de Vagas
            </p>
            <p className="text-2xl font-black text-white mt-0.5">
              {stats.totalSpots}
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              Padrão: {stats.counts.STANDARD} • VIP: {stats.counts.VIP} • EV:{" "}
              {stats.counts.EV} • Moto: {stats.counts.MOTO}
            </p>
          </div>
          <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
            <p className="text-[11px] text-zinc-400 font-semibold">
              Receita Antecipada (100%)
            </p>
            <p className="text-2xl font-black text-lime-300 mt-0.5">
              {fmtBRL(stats.maxPresaleRevenueCents)}
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              Na portaria: {fmtBRL(stats.maxOnSiteRevenueCents)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
            <p className="text-[11px] text-zinc-400 font-semibold">
              PCD, Valet &amp; Vans
            </p>
            <p className="text-2xl font-black text-violet-300 mt-0.5">
              {stats.counts.PCD} / {stats.counts.VALET} / {stats.counts.VAN}
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              Acessibilidade + VIP + Excursões
            </p>
          </div>
          <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
            <p className="text-[11px] text-zinc-400 font-semibold">
              Cancelas &amp; Pedestres
            </p>
            <p className="text-2xl font-black text-sky-300 mt-0.5">
              {stats.counts.GATE_IN} IN • {stats.counts.GATE_OUT} OUT
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              Saídas ao Palco: {stats.counts.PEDESTRIAN_EXIT} • QR/Placa
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar de Pincéis e Preços Duplos (Portaria vs Antecipado) */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-violet-300">
                Ferramentas de Desenho
              </p>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {TOOLS.map((tool) => (
                  <button
                    key={tool.type}
                    type="button"
                    onClick={() => {
                      setPreviewMode(false);
                      setActiveTool(tool.type);
                    }}
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer transition-all ${
                      activeTool === tool.type && !previewMode
                        ? `${tool.bgClass} ${tool.borderClass} ${tool.textClass} ring-1 ring-white/40`
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      {renderToolIcon(tool.type)}
                      <span className="truncate">{tool.label}</span>
                    </span>
                    <span className="text-[10px] opacity-75 font-mono ml-1">
                      {stats.counts[tool.type]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tarifa Portaria vs Antecipado com % OFF */}
            <div className="space-y-2.5 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between">
                <p className="text-xs font-black uppercase tracking-wider text-zinc-300">
                  Tarifas: Portaria vs Antecipado
                </p>
                <span className="text-[10px] text-lime-300 font-bold">
                  Desconto auto
                </span>
              </div>
              <div className="grid grid-cols-[1fr_64px_64px_40px] gap-1.5 text-[10px] text-zinc-500 font-bold px-1">
                <span>Categoria</span>
                <span className="text-right">Portaria</span>
                <span className="text-right text-lime-300">Antecip.</span>
                <span className="text-right">OFF</span>
              </div>
              {SPOT_CATEGORIES.map((spotType) => {
                const p = prices[spotType];
                const off =
                  p.onSiteCents > 0
                    ? Math.max(
                        0,
                        Math.round(
                          ((p.onSiteCents - p.presaleCents) / p.onSiteCents) *
                            100
                        )
                      )
                    : 0;
                return (
                  <div
                    key={spotType}
                    className="grid grid-cols-[1fr_64px_64px_40px] gap-1.5 items-center text-xs"
                  >
                    <span className="text-zinc-300 truncate text-[11px] font-semibold">
                      {TOOL_MAP[spotType].label}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={Math.round(p.onSiteCents / 100)}
                      onChange={(e) =>
                        setPrices((prev) => ({
                          ...prev,
                          [spotType]: {
                            ...prev[spotType],
                            onSiteCents: Math.max(0, Number(e.target.value)) * 100,
                          },
                        }))
                      }
                      className="px-2 py-1 rounded-lg bg-[#0A0A0C] border border-white/10 text-right font-mono text-zinc-400 text-[11px] outline-none focus:border-violet-500"
                    />
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={Math.round(p.presaleCents / 100)}
                      onChange={(e) =>
                        setPrices((prev) => ({
                          ...prev,
                          [spotType]: {
                            ...prev[spotType],
                            presaleCents: Math.max(0, Number(e.target.value)) * 100,
                          },
                        }))
                      }
                      className="px-2 py-1 rounded-lg bg-[#0A0A0C] border border-lime-400/35 text-right font-mono text-lime-300 font-bold text-[11px] outline-none focus:border-lime-400"
                    />
                    <span className="text-right text-[10px] font-black text-emerald-400">
                      {off > 0 ? `-${off}%` : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Templates rápidos */}
            <div className="space-y-2 pt-3 border-t border-white/10">
              <p className="text-xs font-black uppercase tracking-wider text-zinc-300">
                Templates Rápidos
              </p>
              <button
                type="button"
                onClick={() => {
                  setGrid(createArenaParkingTemplate());
                  setFeedback("Template Arena Completo (VIP + EV + Padrão + Vans) carregado!");
                }}
                className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-left cursor-pointer"
              >
                Carregar Pátio Arena Completo
              </button>
              <button
                type="button"
                onClick={() => {
                  setGrid(createEmptyParkingGrid());
                  setFeedback("Mapa limpo.");
                }}
                className="w-full py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Limpar Mapa
              </button>
            </div>
          </aside>

          {/* Canvas Interativo */}
          <section className="lg:col-span-8 rounded-2xl bg-[#111116] border border-white/10 p-4 sm:p-6 space-y-4 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-zinc-300">
                {previewMode
                  ? "Modo Preview Comprador: clique em uma vaga para simular a tarifa antecipada"
                  : "Planta Interativa (14 × 10) — clique ou arraste para pintar em lote"}
              </p>
              {selectedSpot && (
                <span className="text-xs font-black px-3 py-1 rounded-full bg-lime-400/20 text-lime-300 border border-lime-400/40">
                  {selectedSpot}
                </span>
              )}
            </div>

            <div className="inline-block min-w-[600px] select-none">
              <div className="grid grid-cols-[26px_repeat(14,minmax(36px,1fr))] gap-1.5 mb-1.5">
                <div />
                {Array.from({ length: PARKING_COLS }, (_, c) => (
                  <div
                    key={c}
                    className="text-center text-[10px] font-mono text-zinc-500"
                  >
                    {String(c + 1).padStart(2, "0")}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                {grid.map((row, r) => (
                  <div
                    key={r}
                    className="grid grid-cols-[26px_repeat(14,minmax(36px,1fr))] gap-1.5 items-center"
                  >
                    <div className="text-center text-[11px] font-black text-zinc-500">
                      {PARKING_ROW_LETTERS[r]}
                    </div>
                    {row.map((cell, c) => {
                      const meta = TOOL_MAP[cell] ?? TOOL_MAP.EMPTY;
                      const spotCode = `${PARKING_ROW_LETTERS[r]}-${String(c + 1).padStart(2, "0")}`;
                      const isSelected = selectedSpot?.startsWith(spotCode);
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onMouseDown={() => {
                            if (previewMode) {
                              if (isParkingSpotCell(cell)) {
                                const p = prices[cell];
                                setSelectedSpot(
                                  `${spotCode} • ${meta.label} — Antecipado ${fmtBRL(p.presaleCents)} (Portaria ${fmtBRL(p.onSiteCents)})`
                                );
                              }
                              return;
                            }
                            setIsPainting(true);
                            paintCell(r, c);
                          }}
                          onMouseEnter={() => {
                            if (!previewMode && isPainting) {
                              paintCell(r, c);
                            }
                          }}
                          title={`${spotCode} — ${meta.label}`}
                          className={`h-10 rounded-lg border text-[9px] font-black flex flex-col items-center justify-center transition-all cursor-pointer ${meta.bgClass} ${meta.borderClass} ${meta.textClass} ${
                            isSelected
                              ? "ring-2 ring-lime-400 scale-105"
                              : "hover:brightness-125"
                          }`}
                        >
                          <span>{meta.shortLabel}</span>
                          {meta.isSpot && (
                            <span className="text-[8px] opacity-70 font-mono leading-none mt-0.5">
                              {spotCode}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
