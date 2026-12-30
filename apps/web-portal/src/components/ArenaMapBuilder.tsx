"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Upload,
  Sparkles,
  PenTool,
  Eye,
  Trash2,
  Check,
  Undo2,
  Plus,
  CreditCard,
  QrCode,
  Coins,
  Compass,
  Camera,
} from "lucide-react";
import {
  Sector360Viewer,
  type Sector360Item,
} from "@/components/Sector360Viewer";

export interface Point {
  x: number; // porcentagem 0..100
  y: number; // porcentagem 0..100
}

export interface ZoneTier {
  id: string;
  name: string;
  priceReais: number;
  quantity: number;
}

export interface MapZone {
  id: string;
  name: string;
  color: string;
  points: Point[];
  tiers: ZoneTier[];
  preview360Url: string;
  previewCaption: string;
  preview360Enabled: boolean;
  cameraPositionJson?: { yaw: number; pitch: number; fov: number };
  paymentMethods: {
    pix: boolean;
    creditCard: boolean;
    multiCard3x: boolean;
    maxInstallments: number;
    acceptsMoovs: boolean;
  };
}

const COLOR_SWATCHES = [
  "#16A34A", // Verde Gramado
  "#9333EA", // Roxo Superior
  "#0284C7", // Azul Inferior
  "#EC4899", // Rosa Sul
  "#EF4444", // Vermelho
  "#F97316", // Laranja Oeste
  "#EAB308", // Amarelo Cativas
  "#1D4ED8", // Azul Camarote
];

const AI_DETECTED_PRESET: MapZone[] = [
  {
    id: "zone-gramado",
    name: "GRAMADO",
    color: "#16A34A",
    points: [
      { x: 35, y: 40 },
      { x: 64, y: 40 },
      { x: 64, y: 63 },
      { x: 35, y: 63 },
    ],
    tiers: [
      { id: "t-g1", name: "1º Lote — Inteira", priceReais: 220, quantity: 3500 },
      { id: "t-g2", name: "1º Lote — Meia", priceReais: 110, quantity: 1500 },
    ],
    preview360Url:
      "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=2000&auto=format&fit=crop&q=85",
    previewCaption:
      "Visão frontal do Gramado a ~22m do palco principal — sem obstrução",
    preview360Enabled: true,
    cameraPositionJson: { yaw: 0, pitch: 0, fov: 75 },
    paymentMethods: {
      pix: true,
      creditCard: true,
      multiCard3x: true,
      maxInstallments: 5,
      acceptsMoovs: true,
    },
  },
  {
    id: "zone-sup-leste",
    name: "SUPERIOR LESTE",
    color: "#9333EA",
    points: [
      { x: 35, y: 20 },
      { x: 65, y: 20 },
      { x: 68, y: 30 },
      { x: 35, y: 30 },
    ],
    tiers: [
      { id: "t-sl1", name: "1º Lote", priceReais: 140, quantity: 4000 },
    ],
    preview360Url:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=2000&auto=format&fit=crop&q=85",
    previewCaption:
      "Visão panorâmica elevada da Superior Leste — ideal para luzes e telões",
    preview360Enabled: true,
    cameraPositionJson: { yaw: -15, pitch: -8, fov: 80 },
    paymentMethods: {
      pix: true,
      creditCard: true,
      multiCard3x: true,
      maxInstallments: 5,
      acceptsMoovs: true,
    },
  },
  {
    id: "zone-inf-leste",
    name: "INFERIOR LESTE",
    color: "#0284C7",
    points: [
      { x: 35, y: 31 },
      { x: 64, y: 31 },
      { x: 66, y: 39 },
      { x: 35, y: 39 },
    ],
    tiers: [
      { id: "t-il1", name: "1º Lote", priceReais: 190, quantity: 2800 },
    ],
    preview360Url:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=2000&auto=format&fit=crop&q=85",
    previewCaption:
      "Visão frontal da Cadeira Inferior Leste — excelente acústica e proximidade",
    preview360Enabled: true,
    cameraPositionJson: { yaw: 0, pitch: -3, fov: 75 },
    paymentMethods: {
      pix: true,
      creditCard: true,
      multiCard3x: true,
      maxInstallments: 5,
      acceptsMoovs: true,
    },
  },
  {
    id: "zone-camarote",
    name: "CAMAROTE FULL OPEN BAR",
    color: "#1D4ED8",
    points: [
      { x: 43, y: 65 },
      { x: 56, y: 65 },
      { x: 56, y: 74 },
      { x: 43, y: 74 },
    ],
    tiers: [
      { id: "t-c1", name: "Lote Premium Open Bar", priceReais: 590, quantity: 600 },
    ],
    preview360Url:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=2000&auto=format&fit=crop&q=85",
    previewCaption:
      "Camarote elevado com visão privilegiada, bar exclusivo e área coberta",
    preview360Enabled: true,
    cameraPositionJson: { yaw: 10, pitch: -5, fov: 72 },
    paymentMethods: {
      pix: true,
      creditCard: true,
      multiCard3x: true,
      maxInstallments: 10,
      acceptsMoovs: true,
    },
  },
];

export function ArenaMapBuilder() {
  const [mapImageUrl, setMapImageUrl] = useState<string>(
    "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200"
  );
  const [mode, setMode] = useState<"DRAW" | "PREVIEW">("DRAW");
  const [zones, setZones] = useState<MapZone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [draftPoints, setDraftPoints] = useState<Point[]>([]);
  const [aiScanning, setAiScanning] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [viewer360Open, setViewer360Open] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? null;

  function handleUploadMap(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setMapImageUrl(objectUrl);
    setZones([]);
    setDraftPoints([]);
    setSelectedZoneId(null);
    setToast(`Mapa "${file.name}" carregado! Use "Ler Mapa com IA" ou clique para desenhar áreas.`);
  }

  function handleAiDetect() {
    setAiScanning(true);
    setToast(null);
    setTimeout(() => {
      setZones(AI_DETECTED_PRESET);
      setSelectedZoneId(AI_DETECTED_PRESET[0].id);
      setDraftPoints([]);
      setAiScanning(false);
      setToast("IA identificou 4 setores no mapa! Clique em qualquer setor para editar lotes, valores e pagamentos.");
    }, 900);
  }

  function handleCanvasClick(e: React.MouseEvent<SVGSVGElement>) {
    if (mode !== "DRAW" || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));

    // Se clicar perto do primeiro ponto com >= 3 pontos, fecha a forma automaticamente!
    if (draftPoints.length >= 3) {
      const first = draftPoints[0];
      const dist = Math.hypot(first.x - x, first.y - y);
      if (dist < 3.5) {
        closeDraftPolygon();
        return;
      }
    }

    setDraftPoints((prev) => [...prev, { x, y }]);
  }

  function closeDraftPolygon() {
    if (draftPoints.length < 3) return;
    const color = COLOR_SWATCHES[zones.length % COLOR_SWATCHES.length];
    const newZone: MapZone = {
      id: `zone-${Date.now()}`,
      name: `Nova Área ${zones.length + 1}`,
      color,
      points: draftPoints,
      tiers: [
        { id: `tier-${Date.now()}`, name: "1º Lote", priceReais: 150, quantity: 500 },
      ],
      preview360Url:
        "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=2000&auto=format&fit=crop&q=85",
      previewCaption: "Visão panorâmica do setor para o palco principal",
      preview360Enabled: true,
      cameraPositionJson: { yaw: 0, pitch: 0, fov: 75 },
      paymentMethods: {
        pix: true,
        creditCard: true,
        multiCard3x: true,
        maxInstallments: 5,
        acceptsMoovs: true,
      },
    };
    setZones((prev) => [...prev, newZone]);
    setSelectedZoneId(newZone.id);
    setDraftPoints([]);
    setToast(`Forma fechada! Configure agora o nome, ingressos, lotes e pagamentos de "${newZone.name}".`);
  }

  function updateSelectedZone(patch: Partial<MapZone>) {
    if (!selectedZoneId) return;
    setZones((prev) =>
      prev.map((z) => (z.id === selectedZoneId ? { ...z, ...patch } : z))
    );
  }

  function addTierToSelected() {
    if (!selectedZone) return;
    const nextNum = selectedZone.tiers.length + 1;
    updateSelectedZone({
      tiers: [
        ...selectedZone.tiers,
        {
          id: `tier-${Date.now()}`,
          name: `${nextNum}º Lote`,
          priceReais: (selectedZone.tiers[0]?.priceReais ?? 100) + 40,
          quantity: 300,
        },
      ],
    });
  }

  function deleteSelectedZone() {
    if (!selectedZoneId) return;
    setZones((prev) => prev.filter((z) => z.id !== selectedZoneId));
    setSelectedZoneId(null);
  }

  const totalCapacity = zones.reduce(
    (sum, z) => sum + z.tiers.reduce((s, t) => s + t.quantity, 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-20">
      {/* Header do Montador */}
      <header className="sticky top-0 z-40 h-16 bg-[#111114] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/parceiro"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Painel Parceiro
          </Link>
          <span className="text-xs font-black uppercase tracking-wider text-amber-400">
            Montador de Mapa Premium • IA + Polígonos
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("DRAW")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              mode === "DRAW"
                ? "bg-white text-zinc-950"
                : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" /> Desenhar Áreas
          </button>
          <button
            type="button"
            onClick={() => setMode("PREVIEW")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              mode === "PREVIEW"
                ? "bg-lime-400 text-zinc-950"
                : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Preview Cliente
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {/* Barra de Ferramentas */}
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>Carregar Imagem do Mapa</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadMap}
                className="hidden"
              />
            </label>

            <button
              type="button"
              disabled={aiScanning}
              onClick={handleAiDetect}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black cursor-pointer disabled:opacity-60 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {aiScanning ? "IA lendo áreas do mapa..." : "Ler Mapa com IA"}
              </span>
            </button>

            {draftPoints.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setDraftPoints((p) => p.slice(0, -1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Desfazer Ponto
                </button>
                {draftPoints.length >= 3 && (
                  <button
                    type="button"
                    onClick={closeDraftPolygon}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-lime-400 text-zinc-950 text-xs font-black cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Fechar Forma ({draftPoints.length} pts)
                  </button>
                )}
              </>
            )}
          </div>

          <div className="text-xs text-zinc-400 flex items-center gap-4">
            <span>
              <strong className="text-white">{zones.length}</strong> áreas mapeadas
            </span>
            <span>
              <strong className="text-lime-300">
                {totalCapacity.toLocaleString("pt-BR")}
              </strong>{" "}
              ingressos totais
            </span>
          </div>
        </div>

        {toast && (
          <div className="rounded-xl bg-violet-600/15 border border-violet-500/40 px-4 py-2.5 text-xs text-violet-200">
            {toast}
          </div>
        )}

        {/* Workspace: Canvas Interativo (Esquerda) + Configurador da Área (Direita) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* CANVAS DO MAPA */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-white/15 bg-[#111114] shadow-2xl">
            <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between text-[11px] text-zinc-400">
              <span>
                {mode === "DRAW"
                  ? "Clique na imagem para marcar os vértices. Clique no 1º ponto (amarelo) ou em 'Fechar Forma' para concluir a área."
                  : "Modo Cliente: clique em qualquer área colorida para ver lotes e valores."}
              </span>
            </div>

            <div className="relative w-full aspect-[4/3] bg-black select-none">
              <img
                src={mapImageUrl}
                alt="Mapa do Evento"
                className="absolute inset-0 w-full h-full object-contain opacity-85 pointer-events-none"
              />

              {/* Camada Vetorial SVG sobre a imagem */}
              <svg
                ref={svgRef}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                onClick={handleCanvasClick}
                className={`absolute inset-0 w-full h-full ${
                  mode === "DRAW" ? "cursor-crosshair" : "cursor-default"
                }`}
              >
                {/* Polígonos já fechados */}
                {zones.map((zone) => {
                  const pts = zone.points.map((p) => `${p.x},${p.y}`).join(" ");
                  const isSel = zone.id === selectedZoneId;
                  const cx =
                    zone.points.reduce((a, p) => a + p.x, 0) /
                    Math.max(1, zone.points.length);
                  const cy =
                    zone.points.reduce((a, p) => a + p.y, 0) /
                    Math.max(1, zone.points.length);

                  return (
                    <g
                      key={zone.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedZoneId(zone.id);
                      }}
                      className="cursor-pointer"
                    >
                      <polygon
                        points={pts}
                        fill={zone.color}
                        fillOpacity={isSel ? 0.58 : 0.36}
                        stroke={isSel ? "#FFFFFF" : zone.color}
                        strokeWidth={isSel ? 0.8 : 0.45}
                      />
                      <text
                        x={cx}
                        y={cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#FFFFFF"
                        fontSize="2.6"
                        fontWeight="900"
                        style={{ pointerEvents: "none" }}
                      >
                        {zone.name}
                      </text>
                    </g>
                  );
                })}

                {/* Linhas em desenho (Draft) */}
                {draftPoints.length > 0 && (
                  <g>
                    <polyline
                      points={draftPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                      fill="none"
                      stroke="#FACC15"
                      strokeWidth="0.6"
                      strokeDasharray="1.5 1"
                    />
                    {draftPoints.map((pt, idx) => (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={idx === 0 ? 1.4 : 0.9}
                        fill={idx === 0 ? "#FACC15" : "#FFFFFF"}
                        stroke="#000000"
                        strokeWidth="0.3"
                      />
                    ))}
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* PAINEL DIREITO: CONFIGURADOR DA ÁREA SELECIONADA */}
          <div className="lg:col-span-5 rounded-3xl bg-[#141418] border border-white/10 p-6 space-y-5">
            {!selectedZone ? (
              <div className="py-12 text-center space-y-3">
                <PenTool className="w-8 h-8 text-zinc-500 mx-auto" />
                <p className="font-bold text-sm">Nenhuma área selecionada</p>
                <p className="text-xs text-zinc-400">
                  Clique em <strong>&ldquo;Ler Mapa com IA&rdquo;</strong> para mapear automaticamente ou clique sobre o mapa para desenhar uma área personalizada.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: selectedZone.color }}
                    />
                    <h2 className="font-black text-base">
                      {mode === "PREVIEW" ? selectedZone.name : "Configurar Área"}
                    </h2>
                  </div>
                  {mode === "DRAW" && (
                    <button
                      type="button"
                      onClick={deleteSelectedZone}
                      className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 cursor-pointer"
                      aria-label="Excluir área"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {mode === "DRAW" && (
                  <>
                    {/* Nome e Cor */}
                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-zinc-400">
                          Nome da Área / Setor
                        </label>
                        <input
                          type="text"
                          value={selectedZone.name}
                          onChange={(e) =>
                            updateSelectedZone({ name: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm font-bold outline-none focus:border-violet-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-zinc-400">
                          Cor no Mapa
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {COLOR_SWATCHES.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => updateSelectedZone({ color: c })}
                              style={{ backgroundColor: c }}
                              className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                                selectedZone.color === c
                                  ? "ring-2 ring-white scale-110"
                                  : "opacity-80 hover:opacity-100"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Lotes, Quantidades e Valores */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-zinc-300">
                      Lotes, Ingressos & Valores
                    </p>
                    {mode === "DRAW" && (
                      <button
                        type="button"
                        onClick={addTierToSelected}
                        className="text-[11px] font-bold text-violet-400 hover:text-violet-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Novo Lote
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {selectedZone.tiers.map((tier, idx) => (
                      <div
                        key={tier.id}
                        className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 space-y-2 text-xs"
                      >
                        {mode === "DRAW" ? (
                          <>
                            <input
                              type="text"
                              value={tier.name}
                              onChange={(e) => {
                                const next = [...selectedZone.tiers];
                                next[idx] = { ...tier, name: e.target.value };
                                updateSelectedZone({ tiers: next });
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#141418] border border-white/10 font-bold"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <label className="space-y-0.5">
                                <span className="text-[10px] text-zinc-500">
                                  Valor (R$)
                                </span>
                                <input
                                  type="number"
                                  value={tier.priceReais}
                                  onChange={(e) => {
                                    const next = [...selectedZone.tiers];
                                    next[idx] = {
                                      ...tier,
                                      priceReais: Number(e.target.value),
                                    };
                                    updateSelectedZone({ tiers: next });
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#141418] border border-white/10 font-bold text-lime-300"
                                />
                              </label>
                              <label className="space-y-0.5">
                                <span className="text-[10px] text-zinc-500">
                                  Qtd. Ingressos
                                </span>
                                <input
                                  type="number"
                                  value={tier.quantity}
                                  onChange={(e) => {
                                    const next = [...selectedZone.tiers];
                                    next[idx] = {
                                      ...tier,
                                      quantity: Number(e.target.value),
                                    };
                                    updateSelectedZone({ tiers: next });
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#141418] border border-white/10 font-bold"
                                />
                              </label>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-bold text-white">{tier.name}</p>
                              <p className="text-[11px] text-zinc-400">
                                {tier.quantity} ingressos disponíveis
                              </p>
                            </div>
                            <p className="font-black text-sm text-lime-300">
                              R$ {tier.priceReais.toFixed(2).replace(".", ",")}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Visão do Setor (Preview 360°) */}
                <div className="space-y-3 pt-2 border-t border-white/10 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-violet-300 inline-flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-fuchsia-400" />
                      Visão do Setor (Preview 360°)
                    </p>
                    {selectedZone.preview360Enabled && (
                      <button
                        type="button"
                        onClick={() => setViewer360Open(true)}
                        className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Testar Visão 360°
                      </button>
                    )}
                  </div>

                  {mode === "DRAW" ? (
                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-zinc-400">
                          URL da Foto Panorâmica 360° (ou Upload)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={selectedZone.preview360Url}
                            onChange={(e) =>
                              updateSelectedZone({
                                preview360Url: e.target.value,
                              })
                            }
                            placeholder="https://... (foto equiretangular 360°)"
                            className="flex-1 px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-xs outline-none focus:border-violet-500"
                          />
                          <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0">
                            <Camera className="w-3.5 h-3.5 text-fuchsia-400" />
                            <span>Subir</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const url = URL.createObjectURL(file);
                                updateSelectedZone({ preview360Url: url });
                                setToast(
                                  `Foto 360° "${file.name}" carregada para ${selectedZone.name}!`
                                );
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-zinc-400">
                          Legenda da Visão (distância / aviso de obstrução)
                        </label>
                        <input
                          type="text"
                          value={selectedZone.previewCaption}
                          onChange={(e) =>
                            updateSelectedZone({
                              previewCaption: e.target.value,
                            })
                          }
                          placeholder="Ex: Visão frontal da Cadeira Inferior — sem obstrução"
                          className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-xs outline-none focus:border-violet-500"
                        />
                      </div>

                      <label className="flex items-center justify-between gap-2 rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2.5 cursor-pointer">
                        <span className="font-semibold text-zinc-200">
                          Ativar botão &ldquo;Ver Visão do Palco&rdquo; no B2C
                        </span>
                        <input
                          type="checkbox"
                          checked={selectedZone.preview360Enabled}
                          onChange={(e) =>
                            updateSelectedZone({
                              preview360Enabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-violet-500"
                        />
                      </label>
                    </div>
                  ) : (
                    selectedZone.preview360Enabled && (
                      <button
                        type="button"
                        onClick={() => setViewer360Open(true)}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Ver Visão do Palco (360°)
                      </button>
                    )
                  )}
                </div>

                {/* Formas de Pagamento da Área */}
                <div className="space-y-2.5 pt-2 border-t border-white/10 text-xs">
                  <p className="font-bold text-zinc-300">
                    Formas de Pagamento Permitidas
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center gap-2 rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedZone.paymentMethods.pix}
                        onChange={(e) =>
                          updateSelectedZone({
                            paymentMethods: {
                              ...selectedZone.paymentMethods,
                              pix: e.target.checked,
                            },
                          })
                        }
                        className="accent-lime-400"
                      />
                      <QrCode className="w-3.5 h-3.5 text-lime-300" />
                      <span>PIX Webhook</span>
                    </label>
                    <label className="flex items-center gap-2 rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedZone.paymentMethods.multiCard3x}
                        onChange={(e) =>
                          updateSelectedZone({
                            paymentMethods: {
                              ...selectedZone.paymentMethods,
                              multiCard3x: e.target.checked,
                            },
                          })
                        }
                        className="accent-violet-500"
                      />
                      <CreditCard className="w-3.5 h-3.5 text-violet-400" />
                      <span>Até 3 Cartões</span>
                    </label>
                    <label className="flex items-center gap-2 rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedZone.paymentMethods.acceptsMoovs}
                        onChange={(e) =>
                          updateSelectedZone({
                            paymentMethods: {
                              ...selectedZone.paymentMethods,
                              acceptsMoovs: e.target.checked,
                            },
                          })
                        }
                        className="accent-amber-400"
                      />
                      <Coins className="w-3.5 h-3.5 text-amber-300" />
                      <span>Aceita Moovs</span>
                    </label>
                    <select
                      value={selectedZone.paymentMethods.maxInstallments}
                      onChange={(e) =>
                        updateSelectedZone({
                          paymentMethods: {
                            ...selectedZone.paymentMethods,
                            maxInstallments: Number(e.target.value),
                          },
                        })
                      }
                      className="rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2 text-xs font-bold"
                    >
                      <option value={1}>1x à vista</option>
                      <option value={5}>Até 5x sem juros</option>
                      <option value={10}>Até 10x no cartão</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setToast(
                      `Mapa Premium salvo com ${zones.length} áreas e ${totalCapacity.toLocaleString("pt-BR")} ingressos publicados!`
                    )
                  }
                  className="w-full py-3.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-black text-xs uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Salvar & Publicar Mapa do Evento
                </button>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Preview 360° ao vivo dentro do Mapa Builder */}
      {selectedZone && (
        <Sector360Viewer
          open={viewer360Open}
          onClose={() => setViewer360Open(false)}
          isDark
          initialSectorId={selectedZone.id}
          sectors={zones
            .filter((z) => z.preview360Enabled)
            .map(
              (z): Sector360Item => ({
                id: z.id,
                name: z.name,
                color: z.color,
                batchLabel: z.tiers[0]?.name || "1º Lote",
                priceLabel: `R$ ${(z.tiers[0]?.priceReais ?? 150)
                  .toFixed(2)
                  .replace(".", ",")}`,
                preview360Url: z.preview360Url,
                previewCaption: z.previewCaption,
              })
            )}
          onSelectSector={(sec) => {
            setSelectedZoneId(sec.id);
            setToast(`Setor "${sec.name}" selecionado via Preview 360°!`);
          }}
        />
      )}
    </div>
  );
}
