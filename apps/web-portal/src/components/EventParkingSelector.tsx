"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Car,
  Crown,
  Accessibility,
  Bike,Zap,
  Bus,
  MapPin,
  Navigation,
  CheckCircle2,
  X,
  Grid3X3,
  Layers,
  Clock,
  Footprints,
} from "lucide-react";
import {
  PARKING_ROW_LETTERS,
  buildDefaultParkingLot,
  isParkingSpotCell,
  loadLocalParkingLot,
  type ParkingCellType,
  type ParkingLotDTO,
  type ParkingSpotCategory,
  type SelectedParkingItem,
} from "@/lib/parking-data";

interface EventParkingSelectorProps {
  eventSlug: string;
  venueName: string;
  selectedParking: SelectedParkingItem | null;
  onSelectParking: (item: SelectedParkingItem | null) => void;
}

const CELL_STYLES: Record<
  ParkingCellType,
  { short: string; bg: string; border: string; text: string; label: string }
> = {
  STANDARD: {
    short: "P",
    bg: "bg-sky-500/20",
    border: "border-sky-400/50",
    text: "text-sky-200",
    label: "Vaga Padrão",
  },
  VIP: {
    short: "VIP",
    bg: "bg-violet-600/30",
    border: "border-violet-400/65",
    text: "text-violet-200",
    label: "VIP Coberta",
  },
  PCD: {
    short: "PCD",
    bg: "bg-blue-600/30",
    border: "border-blue-400/65",
    text: "text-blue-100",
    label: "Vaga PCD",
  },
  MOTO: {
    short: "M",
    bg: "bg-amber-500/25",
    border: "border-amber-400/60",
    text: "text-amber-200",
    label: "Vaga Moto",
  },
  VALET: {
    short: "VLT",
    bg: "bg-fuchsia-600/30",
    border: "border-fuchsia-400/65",
    text: "text-fuchsia-200",
    label: "Valet Oficial",
  },
  EV: {
    short: "EV",
    bg: "bg-emerald-500/25",
    border: "border-emerald-400/60",
    text: "text-emerald-200",
    label: "Elétrico Wallbox",
  },
  VAN: {
    short: "VAN",
    bg: "bg-indigo-500/25",
    border: "border-indigo-400/60",
    text: "text-indigo-200",
    label: "Van / Excursão",
  },
  ROAD: {
    short: "═",
    bg: "bg-zinc-800/80",
    border: "border-zinc-700/60",
    text: "text-zinc-500",
    label: "Via",
  },
  GATE_IN: {
    short: "IN",
    bg: "bg-lime-400/20",
    border: "border-lime-400",
    text: "text-lime-300",
    label: "Cancela Entrada",
  },
  GATE_OUT: {
    short: "OUT",
    bg: "bg-rose-500/20",
    border: "border-rose-400",
    text: "text-rose-200",
    label: "Cancela Saída",
  },
  PEDESTRIAN_EXIT: {
    short: "PALCO",
    bg: "bg-amber-400/20",
    border: "border-amber-400",
    text: "text-amber-200",
    label: "Acesso ao Palco",
  },
  OBSTACLE: {
    short: "■",
    bg: "bg-zinc-900",
    border: "border-zinc-700",
    text: "text-zinc-600",
    label: "Pilar / Área Técnica",
  },
  EMPTY: {
    short: "",
    bg: "bg-[#0B0B0F]",
    border: "border-white/[0.04]",
    text: "text-zinc-700",
    label: "",
  },
};

function fmtBRL(cents: number) {
  if (cents === 0) return "Grátis";
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function ZoneIcon({ type }: { type: ParkingSpotCategory }) {
  switch (type) {
    case "VIP":
      return <Crown className="w-4 h-4 text-violet-400" />;
    case "PCD":
      return <Accessibility className="w-4 h-4 text-blue-400" />;
    case "MOTO":
      return <Bike className="w-4 h-4 text-amber-400" />;
    case "VALET":
      return null;
    case "EV":
      return <Zap className="w-4 h-4 text-emerald-400" />;
    case "VAN":
      return <Bus className="w-4 h-4 text-indigo-400" />;
    default:
      return <Car className="w-4 h-4 text-sky-400" />;
  }
}

export function EventParkingSelector({
  eventSlug,
  venueName,
  selectedParking,
  onSelectParking,
}: EventParkingSelectorProps) {
  const [lot, setLot] = useState<ParkingLotDTO>(() =>
    buildDefaultParkingLot(eventSlug, venueName)
  );
  const [viewMode, setViewMode] = useState<"MAP" | "ZONES">("MAP");
  const [plate, setPlate] = useState(selectedParking?.vehiclePlate ?? "");

  useEffect(() => {
    const localSaved = loadLocalParkingLot(eventSlug);
    if (localSaved) {
      setLot(localSaved);
      if (localSaved.mode === "ZONES_ONLY") setViewMode("ZONES");
      return;
    }

    let active = true;
    fetch(
      `/api/parking?eventSlug=${encodeURIComponent(eventSlug)}&venueName=${encodeURIComponent(venueName)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.ok && data.lot) {
          setLot(data.lot);
          if (data.lot.mode === "ZONES_ONLY") setViewMode("ZONES");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [eventSlug, venueName]);

  const occupiedSet = useMemo(
    () => new Set(lot.occupiedSpots),
    [lot.occupiedSpots]
  );

  const maxDiscount = useMemo(
    () => lot.zones.reduce((m, z) => Math.max(m, z.discountPercent), 0),
    [lot.zones]
  );

  function handleSelectSpot(rowIdx: number, colIdx: number, type: ParkingSpotCategory) {
    const spotCode = `${PARKING_ROW_LETTERS[rowIdx] ?? "X"}-${String(colIdx + 1).padStart(2, "0")}`;
    if (occupiedSet.has(spotCode)) return;

    if (
      selectedParking?.selectionMode === "SPOT" &&
      selectedParking.spotCode === spotCode
    ) {
      onSelectParking(null);
      return;
    }

    const price = lot.prices[type] ?? { onSiteCents: 5000, presaleCents: 3500 };
    const zone = lot.zones.find((z) => z.spotType === type);

    onSelectParking({
      lotId: lot.id,
      lotName: lot.lotName,
      selectionMode: "SPOT",
      spotCode,
      zoneId: zone?.id,
      spotType: type,
      label: `Vaga ${spotCode} • ${CELL_STYLES[type].label}`,
      onSitePriceCents: price.onSiteCents,
      presalePriceCents: price.presaleCents,
      vehiclePlate: plate.trim().toUpperCase() || undefined,
      gateAddress: lot.gateAddress,
      gateLat: lot.gateLat,
      gateLng: lot.gateLng,
      walkingMinutes: zone?.walkingMinutes ?? lot.walkingMinutes,
    });
  }

  function handleSelectZone(zone: ParkingLotDTO["zones"][number]) {
    if (zone.remaining <= 0) return;
    if (
      selectedParking?.selectionMode === "ZONE" &&
      selectedParking.zoneId === zone.id
    ) {
      onSelectParking(null);
      return;
    }

    onSelectParking({
      lotId: lot.id,
      lotName: lot.lotName,
      selectionMode: "ZONE",
      zoneId: zone.id,
      spotType: zone.spotType,
      label: `Bolsão ${zone.name}`,
      onSitePriceCents: zone.onSitePriceCents,
      presalePriceCents: zone.presalePriceCents,
      vehiclePlate: plate.trim().toUpperCase() || undefined,
      gateAddress: lot.gateAddress,
      gateLat: lot.gateLat,
      gateLng: lot.gateLng,
      walkingMinutes: zone.walkingMinutes,
    });
  }

  function handlePlateChange(raw: string) {
    const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
    setPlate(cleaned);
    if (selectedParking) {
      onSelectParking({
        ...selectedParking,
        vehiclePlate: cleaned || undefined,
      });
    }
  }

  const wazeUrl = `https://waze.com/ul?ll=${lot.gateLat},${lot.gateLng}&navigate=yes`;

  return (
    <section
      id="estacionamento-oficial"
      className="rounded-3xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-5 shadow-xl scroll-mt-24"
    >
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 text-[10px] font-black uppercase tracking-wider">
              <Car className="w-3 h-3" /> Até {maxDiscount}% OFF Antecipado
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 text-[10px] font-bold">
              <Footprints className="w-3 h-3 text-lime-400" /> ~{lot.walkingMinutes} min a pé do palco
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Car className="w-5 h-5 text-amber-400" />
            {lot.lotName}
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Escolha sua <strong className="text-zinc-200">vaga exata no mapa</strong> ou um{" "}
            <strong className="text-zinc-200">bolsão oficial</strong> com entrada expressa por QR Code / Placa.
          </p>
        </div>

        {/* Seletor Mapa vs Bolsões */}
        <div className="inline-flex items-center p-1 rounded-xl bg-[#0A0A0C] border border-white/10 self-start shrink-0">
          <button
            type="button"
            onClick={() => setViewMode("MAP")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === "MAP"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" /> Mapa de Vagas
          </button>
          <button
            type="button"
            onClick={() => setViewMode("ZONES")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === "ZONES"
                ? "bg-violet-600 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Por Bolsão
          </button>
        </div>
      </div>

      {/* Info da Cancela + Botão Waze */}
      <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-zinc-300">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{lot.gateAddress}</span>
        </div>
        <a
          href={wazeUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-bold"
        >
          <Navigation className="w-3.5 h-3.5" /> Rota da Cancela (Waze)
        </a>
      </div>

      {viewMode === "MAP" ? (
        <div className="space-y-3">
          {/* Legenda rápida com preços */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {lot.zones.map((z) => (
              <span
                key={z.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0A0A0C] border border-white/10 text-zinc-200"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: z.colorHex }}
                />
                <span className="font-bold">{CELL_STYLES[z.spotType].label}:</span>
                <span className="text-lime-300 font-black">
                  {fmtBRL(z.presalePriceCents)}
                </span>
                {z.onSitePriceCents > z.presalePriceCents && (
                  <span className="text-zinc-500 line-through text-[10px]">
                    {fmtBRL(z.onSitePriceCents)}
                  </span>
                )}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-white/10 text-zinc-500">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" /> Ocupada
            </span>
          </div>

          {/* Grade Interativa */}
          <div className="rounded-2xl bg-[#0B0B0F] border border-white/10 p-3 sm:p-4 overflow-x-auto">
            <div className="min-w-[540px] space-y-1.5 select-none">
              {/* Indicador de Palco */}
              <div className="text-center pb-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-black uppercase tracking-widest">
                  ▲ Acesso Pedestres — Portaria &amp; Palco Principal ▲
                </span>
              </div>

              {lot.grid.map((row, r) => (
                <div
                  key={r}
                  className="grid grid-cols-[22px_repeat(14,minmax(32px,1fr))] gap-1 items-center"
                >
                  <div className="text-center text-[10px] font-black text-zinc-500">
                    {PARKING_ROW_LETTERS[r] ?? r + 1}
                  </div>
                  {row.map((cell, c) => {
                    const spotCode = `${PARKING_ROW_LETTERS[r] ?? "X"}-${String(c + 1).padStart(2, "0")}`;
                    const isSpot = isParkingSpotCell(cell);
                    const isOccupied = isSpot && occupiedSet.has(spotCode);
                    const isSelected =
                      selectedParking?.selectionMode === "SPOT" &&
                      selectedParking.spotCode === spotCode;
                    const style = CELL_STYLES[cell] ?? CELL_STYLES.EMPTY;

                    if (!isSpot) {
                      return (
                        <div
                          key={`${r}-${c}`}
                          title={style.label}
                          className={`h-8 rounded-md border text-[9px] font-black flex items-center justify-center ${style.bg} ${style.border} ${style.text}`}
                        >
                          {style.short}
                        </div>
                      );
                    }

                    const price = lot.prices[cell];
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        disabled={isOccupied}
                        onClick={() => handleSelectSpot(r, c, cell)}
                        title={
                          isOccupied
                            ? `${spotCode} — Ocupada`
                            : `${spotCode} • ${style.label} — ${fmtBRL(price?.presaleCents ?? 3500)} (No dia ${fmtBRL(price?.onSiteCents ?? 5000)})`
                        }
                        className={`h-8 rounded-md border text-[9px] font-black flex flex-col items-center justify-center transition-all ${
                          isOccupied
                            ? "bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-50"
                            : isSelected
                              ? "bg-lime-400 border-lime-300 text-zinc-950 ring-2 ring-lime-300/60 scale-105 cursor-pointer shadow-lg"
                              : `${style.bg} ${style.border} ${style.text} hover:brightness-125 cursor-pointer`
                        }`}
                      >
                        <span className="leading-none">{style.short}</span>
                        <span className="text-[7px] font-mono opacity-80 leading-none mt-0.5">
                          {spotCode}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Modo Bolsões / Setores */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {lot.zones.map((zone) => {
            const isSelected =
              selectedParking?.selectionMode === "ZONE" &&
              selectedParking.zoneId === zone.id;
            const soldOut = zone.remaining <= 0;

            return (
              <button
                key={zone.id}
                type="button"
                disabled={soldOut}
                onClick={() => handleSelectZone(zone)}
                className={`text-left rounded-2xl p-4 border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isSelected
                    ? "bg-lime-400/10 border-lime-400 ring-1 ring-lime-400/50"
                    : "bg-[#0A0A0C] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ZoneIcon type={zone.spotType} />
                    <div>
                      <p className="font-bold text-sm text-white">{zone.name}</p>
                      <p className="text-[11px] text-zinc-400">
                        {zone.remaining} vagas livres • ~{zone.walkingMinutes} min a pé
                      </p>
                    </div>
                  </div>
                  {zone.discountPercent > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-lime-400 text-zinc-950 text-[10px] font-black shrink-0">
                      -{zone.discountPercent}%
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-zinc-400 mt-2 leading-relaxed">
                  {zone.description}
                </p>

                <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
                  <div>
                    {zone.onSitePriceCents > zone.presalePriceCents && (
                      <span className="text-[11px] text-zinc-500 line-through mr-2">
                        Portaria {fmtBRL(zone.onSitePriceCents)}
                      </span>
                    )}
                    <span className="text-base font-black text-lime-300">
                      {fmtBRL(zone.presalePriceCents)}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-black px-3 py-1 rounded-full ${
                      isSelected
                        ? "bg-lime-400 text-zinc-950"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    {isSelected ? "Selecionado" : "Escolher"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Card da Vaga Selecionada + Placa Mercosul Opcional */}
      {selectedParking && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-400/15 via-violet-600/15 to-lime-400/10 border border-lime-400/40 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-lime-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-black text-white">
                  {selectedParking.label}
                </p>
                <p className="text-xs text-zinc-300 mt-0.5">
                  Tarifa antecipada:{" "}
                  <strong className="text-lime-300">
                    {fmtBRL(selectedParking.presalePriceCents)}
                  </strong>
                  {selectedParking.onSitePriceCents >
                    selectedParking.presalePriceCents && (
                    <>
                      {" "}
                      <span className="line-through text-zinc-500">
                        {fmtBRL(selectedParking.onSitePriceCents)}
                      </span>{" "}
                      <span className="text-emerald-300 font-bold">
                        (Economize{" "}
                        {fmtBRL(
                          selectedParking.onSitePriceCents -
                            selectedParking.presalePriceCents
                        )}
                        )
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectParking(null)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 cursor-pointer"
              aria-label="Remover vaga selecionada"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <div className="flex-1">
              <label className="block text-[11px] font-bold text-zinc-300 mb-1">
                Placa do veículo (opcional — pode alterar depois na Wallet)
              </label>
              <input
                type="text"
                value={plate}
                onChange={(e) => handlePlateChange(e.target.value)}
                placeholder="Ex: ABC1D23 (Mercosul)"
                className="w-full sm:w-56 px-3.5 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs font-mono uppercase tracking-widest text-white outline-none focus:border-lime-400"
              />
            </div>
            <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              Será incluída automaticamente no seu checkout com QR da Cancela.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
