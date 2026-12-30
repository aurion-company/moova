"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Compass,
  Eye,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export interface Sector360Item {
  id: string;
  name: string;
  priceLabel: string;
  batchLabel?: string;
  color?: string;
  preview360Url: string;
  previewCaption: string;
  tierId?: string;
}

interface Sector360ViewerProps {
  open: boolean;
  onClose: () => void;
  sectors: Sector360Item[];
  initialSectorId: string;
  isDark?: boolean;
  onSelectSector?: (sector: Sector360Item) => void;
  selectCtaLabel?: string;
}

const DEFAULT_PANORAMA_URL =
  "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=2000&auto=format&fit=crop&q=85";

export function Sector360Viewer({
  open,
  onClose,
  sectors,
  initialSectorId,
  isDark = true,
  onSelectSector,
  selectCtaLabel = "Selecionar este setor / assento",
}: Sector360ViewerProps) {
  const [activeId, setActiveId] = useState(initialSectorId);
  const [yaw, setYaw] = useState(0); // horizontal pan offset in px (360° wrap)
  const [pitch, setPitch] = useState(50); // vertical position 20..80%
  const [zoom, setZoom] = useState(1.15);
  const [autoPan, setAutoPan] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setActiveId(initialSectorId || sectors[0]?.id || "");
      setYaw(0);
      setPitch(50);
      setZoom(1.15);
      setAutoPan(true);
    }
  }, [open, initialSectorId, sectors]);

  // Suave auto-rotação panorâmica 360° enquanto o usuário não arrasta
  useEffect(() => {
    if (!open || !autoPan || isDragging) return;
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      setYaw((prev) => prev - dt * 0.035);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, autoPan, isDragging]);

  // Atalhos de teclado (ESC fecha, setas giram a câmera)
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        setAutoPan(false);
        setYaw((y) => y + 60);
      }
      if (e.key === "ArrowRight") {
        setAutoPan(false);
        setYaw((y) => y - 60);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const activeSector =
    sectors.find((s) => s.id === activeId) ?? sectors[0] ?? null;

  if (!activeSector) return null;

  const panoramaUrl = activeSector.preview360Url || DEFAULT_PANORAMA_URL;
  const headingDeg = ((Math.round(-yaw * 0.25) % 360) + 360) % 360;

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    setIsDragging(true);
    setAutoPan(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setYaw(dragStartRef.current.yaw + dx * 1.15);
    setPitch(
      Math.max(15, Math.min(85, dragStartRef.current.pitch - dy * 0.14))
    );
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    setIsDragging(false);
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignora
    }
  }

  function handleResetCamera() {
    setYaw(0);
    setPitch(50);
    setZoom(1.15);
    setAutoPan(true);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-5xl h-[86vh] max-h-[760px] rounded-3xl overflow-hidden border shadow-2xl flex flex-col ${
              isDark
                ? "bg-[#0A0A0C] border-white/15 text-[#FAFAFC]"
                : "bg-[#FAF9F6] border-zinc-300 text-[#141416]"
            }`}
          >
            {/* CANVAS PANORÂMICO 360° INTERATIVO (MOUSE + TOUCH) */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative flex-1 overflow-hidden select-none touch-none ${
                isDragging ? "cursor-grabbing" : "cursor-grab"
              }`}
              style={{
                backgroundImage: `url("${panoramaUrl}")`,
                backgroundRepeat: "repeat-x",
                backgroundPosition: `${yaw}px ${pitch}%`,
                backgroundSize: `auto ${Math.round(zoom * 118)}%`,
                transition: isDragging
                  ? "none"
                  : "background-size 220ms ease-out",
              }}
            >
              {/* Vinheta cinematográfica para leitura dos overlays */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85" />

              {/* TOP OVERLAY: SETOR + BÚSSOLA 360° + FECHAR */}
              <div className="relative z-10 p-4 sm:p-5 flex items-start justify-between gap-3">
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600/90 backdrop-blur-md text-white text-[11px] font-black uppercase tracking-wider shadow-md">
                      <Eye className="w-3.5 h-3.5" />
                      Visão do Palco 360°
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-200 text-[11px] font-mono font-bold">
                      <Compass className="w-3.5 h-3.5 text-amber-300" />
                      {headingDeg}°
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight drop-shadow-md flex items-center gap-2">
                    {activeSector.color && (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                        style={{ backgroundColor: activeSector.color }}
                      />
                    )}
                    {activeSector.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-200 font-medium drop-shadow-sm">
                    {activeSector.previewCaption}
                  </p>
                </div>

                {/* Controles de Câmera + Fechar */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAutoPan((p) => !p)}
                    title={autoPan ? "Pausar rotação 360°" : "Girar 360°"}
                    className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer"
                  >
                    {autoPan ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1.0, z - 0.15))}
                    title="Diminuir zoom"
                    className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
                    title="Aproximar zoom"
                    className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetCamera}
                    title="Centralizar visão"
                    className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar preview 360°"
                    className="w-9 h-9 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 flex items-center justify-center cursor-pointer shadow-md ml-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* DICA CENTRAL DE ARRASTE */}
              <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white/90">
                  <MoveHorizontal className="w-3.5 h-3.5 text-lime-300" />
                  Arraste para os lados ou para cima/baixo para girar a visão 360°
                </span>
              </div>
            </div>

            {/* BARRA INFERIOR: TROCA RÁPIDA DE SETORES + CTA FIXO */}
            <div
              className={`p-4 sm:p-5 border-t space-y-3.5 ${
                isDark
                  ? "bg-[#121217] border-white/10"
                  : "bg-white border-zinc-200"
              }`}
            >
              {/* Seletor rápido de setores sem fechar o modal */}
              {sectors.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <span
                    className={`text-[10px] font-black uppercase tracking-widest shrink-0 ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    Alternar setor:
                  </span>
                  {sectors.map((sec) => {
                    const selected = sec.id === activeSector.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => {
                          setActiveId(sec.id);
                          setYaw(0);
                          setPitch(50);
                        }}
                        className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                          selected
                            ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-md"
                            : isDark
                              ? "bg-white/5 border-white/10 text-zinc-200 hover:border-violet-400"
                              : "bg-[#FAF9F6] border-zinc-200 text-zinc-700 hover:border-violet-500"
                        }`}
                      >
                        {sec.color && (
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: sec.color }}
                          />
                        )}
                        <span>{sec.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Preço/Lote + CTA Fixo */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p
                    className={`text-[11px] font-bold uppercase tracking-wider ${
                      isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                  >
                    {activeSector.batchLabel || "Lote ativo no setor"}
                  </p>
                  <p className="text-lg sm:text-xl font-black tracking-tight flex items-center gap-2">
                    <span>{activeSector.name}</span>
                    <span className="text-violet-500 dark:text-lime-300">
                      {activeSector.priceLabel}
                    </span>
                  </p>
                </div>

                {onSelectSector ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSector(activeSector);
                      onClose();
                    }}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 hover:brightness-110 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg shadow-violet-600/25 cursor-pointer transition-transform hover:scale-[1.02]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {selectCtaLabel}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-500 dark:text-emerald-300 text-xs font-bold">
                    <Sparkles className="w-4 h-4" />
                    Preview validado para o cliente
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
