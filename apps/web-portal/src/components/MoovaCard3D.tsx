"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  RotateCw,
  Palette,
  Lock,
  Sparkles,
  Wifi,
  Crown,
  Check,
  Music,
  Star,
  Theater,
  Wine,
  X,
} from "lucide-react";

export interface MoovaCardTheme {
  id: string;
  name: string;
  category: "COLOR" | "EXCLUSIVE";
  gradient: string;
  accent: string;
  textColor: string;
  unlockRequirement?: string;
  minMonthlySpendCents?: number;
  requiresPass?: boolean;
  metalFinish?: boolean;
}

const CARD_THEMES: MoovaCardTheme[] = [
  // Níveis de Cores (Liberados para todos)
  {
    id: "moova-signature",
    name: "MOOVA Signature",
    category: "COLOR",
    gradient: "linear-gradient(135deg, #b15edb 0%, #5e2382 52%, #181022 100%)",
    accent: "#ebcb7f",
    textColor: "#FFFFFF",
  },
  {
    id: "noite-eletrica",
    name: "Noite Elétrica",
    category: "COLOR",
    gradient: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 48%, #0f172a 100%)",
    accent: "#38bdf8",
    textColor: "#FFFFFF",
  },
  {
    id: "sunset-cerrado",
    name: "Sunset Cerrado",
    category: "COLOR",
    gradient: "linear-gradient(135deg, #f97316 0%, #be185d 55%, #1c1017 100%)",
    accent: "#fde68a",
    textColor: "#FFFFFF",
  },
  {
    id: "esmeralda-club",
    name: "Esmeralda Club",
    category: "COLOR",
    gradient: "linear-gradient(135deg, #059669 0%, #0f766e 50%, #052e2b 100%)",
    accent: "#6ee7b7",
    textColor: "#FFFFFF",
  },
  {
    id: "grafite-minimal",
    name: "Grafite Minimal",
    category: "COLOR",
    gradient: "linear-gradient(135deg, #3f3f46 0%, #18181b 55%, #09090b 100%)",
    accent: "#d4d4d8",
    textColor: "#FFFFFF",
  },
  // 3 Modelos Exclusivos (Plano ou Consumo Mensal)
  {
    id: "exclusive-obsidian",
    name: "Obsidian Black Metal",
    category: "EXCLUSIVE",
    gradient: "linear-gradient(135deg, #27272a 0%, #09090b 45%, #3b2f4a 100%)",
    accent: "#ebcb7f",
    textColor: "#FFFFFF",
    unlockRequirement: "Moova Pass ou R$ 500/mês",
    minMonthlySpendCents: 50000,
    requiresPass: true,
    metalFinish: true,
  },
  {
    id: "exclusive-aurum",
    name: "Aurum 24K Gold Foil",
    category: "EXCLUSIVE",
    gradient: "linear-gradient(135deg, #f5d88a 0%, #b8892a 48%, #3c2905 100%)",
    accent: "#FFFBEB",
    textColor: "#FFFFFF",
    unlockRequirement: "Pass Anual ou R$ 1.500/mês",
    minMonthlySpendCents: 150000,
    metalFinish: true,
  },
  {
    id: "exclusive-holo",
    name: "Holo Diamond Prism",
    category: "EXCLUSIVE",
    gradient:
      "linear-gradient(135deg, #b15edb 0%, #38bdf8 30%, #f472b6 62%, #ebcb7f 100%)",
    accent: "#FFFFFF",
    textColor: "#FFFFFF",
    unlockRequirement: "Moova Elite ou R$ 3.000/mês",
    minMonthlySpendCents: 300000,
    metalFinish: true,
  },
];

type VectorPatternId = "NONE" | "SOUNDWAVES" | "STARS" | "THEATER" | "DRINKS";

const VECTOR_PATTERNS: { id: VectorPatternId; label: string; icon: typeof Sparkles }[] = [
  { id: "NONE", label: "Liso", icon: X },
  { id: "SOUNDWAVES", label: "Ondas / Shows", icon: Music },
  { id: "STARS", label: "Festival", icon: Star },
  { id: "THEATER", label: "Teatro", icon: Theater },
  { id: "DRINKS", label: "Bar / Rooftop", icon: Wine },
];

const STORAGE_KEY = "moova-card-3d-style-v1";

function VectorOverlay({ pattern, accent }: { pattern: VectorPatternId; accent: string }) {
  if (pattern === "NONE") return null;

  if (pattern === "SOUNDWAVES") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.18]"
        viewBox="0 0 400 240"
        preserveAspectRatio="none"
      >
        <path d="M-10,160 Q60,90 130,160 T270,160 T410,160" fill="none" stroke={accent} strokeWidth="2.5" />
        <path d="M-10,185 Q70,105 150,185 T310,185 T420,185" fill="none" stroke={accent} strokeWidth="1.5" />
        <path d="M-10,135 Q50,65 110,135 T230,135 T390,135" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>
    );
  }

  if (pattern === "STARS") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.22]"
        viewBox="0 0 400 240"
      >
        {[
          [55, 45, 7],
          [140, 28, 4],
          [265, 58, 9],
          [340, 38, 6],
          [310, 150, 11],
          [90, 180, 6],
          [210, 120, 5],
        ].map(([x, y, s], i) => (
          <path
            key={i}
            d={`M${x},${y - s} L${x + s * 0.25},${y - s * 0.25} L${x + s},${y} L${x + s * 0.25},${y + s * 0.25} L${x},${y + s} L${x - s * 0.25},${y + s * 0.25} L${x - s},${y} L${x - s * 0.25},${y - s * 0.25} Z`}
            fill={accent}
          />
        ))}
      </svg>
    );
  }

  if (pattern === "THEATER") {
    return (
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.16]"
        viewBox="0 0 400 240"
      >
        <path d="M0,0 Q80,140 0,240" fill="none" stroke={accent} strokeWidth="6" />
        <path d="M400,0 Q320,140 400,240" fill="none" stroke={accent} strokeWidth="6" />
        <circle cx="330" cy="115" r="56" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 6" />
      </svg>
    );
  }

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.18]"
      viewBox="0 0 400 240"
    >
      <circle cx="340" cy="60" r="68" fill="none" stroke={accent} strokeWidth="2" />
      <circle cx="340" cy="60" r="44" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
      <polygon points="315,175 355,175 335,145" fill="none" stroke={accent} strokeWidth="2.2" />
      <line x1="335" y1="175" x2="335" y2="205" stroke={accent} strokeWidth="2.2" />
    </svg>
  );
}

interface MoovaCard3DProps {
  userName: string;
  userEmail: string;
  passTier: string;
  cashlessCents: number;
  moovsCents: number;
  monthlySpendCents?: number;
  isLight?: boolean;
}

function fmtBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function MoovaCard3D({
  userName,
  userEmail,
  passTier,
  cashlessCents,
  moovsCents,
  monthlySpendCents = 64000, // Demo R$ 640/mês -> desbloqueia Obsidian Black Metal
  isLight = false,
}: MoovaCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [flipped, setFlipped] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [selectedThemeId, setSelectedThemeId] = useState("moova-signature");
  const [pattern, setPattern] = useState<VectorPatternId>("SOUNDWAVES");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          themeId?: string;
          pattern?: VectorPatternId;
        };
        if (parsed.themeId) setSelectedThemeId(parsed.themeId);
        if (parsed.pattern) setPattern(parsed.pattern);
      }
    } catch {
      // ignora
    }
  }, []);

  function persistStyle(nextThemeId: string, nextPattern: VectorPatternId) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ themeId: nextThemeId, pattern: nextPattern })
      );
    } catch {
      // ignora
    }
  }

  const activeTheme =
    CARD_THEMES.find((t) => t.id === selectedThemeId) ?? CARD_THEMES[0];

  const isPassActive = passTier !== "FREE";
  function isUnlocked(theme: MoovaCardTheme): boolean {
    if (theme.category === "COLOR") return true;
    if (theme.requiresPass && isPassActive) return true;
    if (theme.minMonthlySpendCents && monthlySpendCents >= theme.minMonthlySpendCents) {
      return true;
    }
    return false;
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setRotate({
      x: (0.5 - py) * 18,
      y: (px - 0.5) * 22,
    });
    setGlare({ x: px * 100, y: py * 100, opacity: 0.35 });
  }

  function handleMouseLeave() {
    setRotate({ x: 0, y: 0 });
    setGlare((g) => ({ ...g, opacity: 0 }));
  }

  const activeUnlocked = isUnlocked(activeTheme);

  return (
    <div className="space-y-3">
      {/* Container 3D */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full aspect-[1.68/1] min-h-[245px] [perspective:1200px] cursor-grab active:cursor-grabbing select-none"
      >
        <motion.div
          animate={{
            rotateX: rotate.x,
            rotateY: (flipped ? 180 : 0) + rotate.y,
          }}
          transition={{ type: "spring", stiffness: 210, damping: 20 }}
          className="relative w-full h-full [transform-style:preserve-3d]"
        >
          {/* FRENTE DO CARTÃO 3D */}
          <div
            className="absolute inset-0 rounded-[28px] p-5 sm:p-6 overflow-hidden border border-white/25 shadow-2xl flex flex-col justify-between [backface-visibility:hidden]"
            style={{ background: activeTheme.gradient, color: activeTheme.textColor }}
          >
            <VectorOverlay pattern={pattern} accent={activeTheme.accent} />

            {/* Brilho Holográfico / Glare */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: glare.opacity,
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.65) 0%, transparent 55%)`,
              }}
            />

            {/* Topo: Logo + Chip NFC + Tier */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/brand/Simbolo.svg"
                  alt="MOOVA"
                  className="h-6 w-auto object-contain drop-shadow"
                />
                <span
                  className="text-[10px] font-black uppercase tracking-[0.22em]"
                  style={{ color: activeTheme.accent }}
                >
                  {activeTheme.category === "EXCLUSIVE" ? "EXCLUSIVO" : "DIGITAL CARD"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 rotate-90 opacity-85" />
                <span className="px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur-sm border border-white/20 text-[10px] font-black">
                  {passTier}
                </span>
              </div>
            </div>

            {/* Centro: Chip + Nome do Titular */}
            <div className="relative z-10 space-y-2">
              <div className="flex items-center gap-3">
                {/* Chip Metálico */}
                <div
                  className="w-10 h-7 rounded-md border border-white/40 bg-gradient-to-br from-amber-200/80 via-yellow-400/50 to-amber-700/60 shadow-inner"
                  aria-hidden="true"
                />
                <p className="font-mono text-xs sm:text-sm tracking-[0.2em] text-white/85">
                  MOOV •••• •••• 2026
                </p>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight drop-shadow-sm">
                  {userName}
                </h2>
                <p className="text-[11px] text-white/75">{userEmail}</p>
              </div>
            </div>

            {/* Base: Saldos Cashless + Moovs */}
            <div className="relative z-10 flex items-end justify-between gap-3 pt-2 border-t border-white/15">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-white/70">
                  Cashless (R$)
                </p>
                <p className="text-lg sm:text-xl font-black text-white">
                  {fmtBRL(cashlessCents)}
                </p>
              </div>
              <div className="text-right">
                <p
                  className="text-[9.5px] font-bold uppercase tracking-wider"
                  style={{ color: activeTheme.accent }}
                >
                  Moovs (Cashback)
                </p>
                <p
                  className="text-lg sm:text-xl font-black"
                  style={{ color: activeTheme.accent }}
                >
                  {fmtBRL(moovsCents)}
                </p>
              </div>
            </div>

            {!activeUnlocked && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-3 py-0.5 rounded-full bg-black/75 border border-amber-300/40 text-[9.5px] font-bold text-amber-200 flex items-center gap-1 whitespace-nowrap">
                <Lock className="w-3 h-3" /> Preview • Desbloqueie com: {activeTheme.unlockRequirement}
              </div>
            )}
          </div>

          {/* VERSO DO CARTÃO 3D */}
          <div
            className="absolute inset-0 rounded-[28px] overflow-hidden border border-white/25 shadow-2xl flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)]"
            style={{ background: activeTheme.gradient, color: "#FFFFFF" }}
          >
            <div className="w-full h-11 bg-black/80 mt-6" />

            <div className="px-6 space-y-3">
              <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 flex items-center justify-between">
                <div>
                  <p className="text-[9.5px] uppercase tracking-wider text-white/70 font-bold">
                    Titular Verificado
                  </p>
                  <p className="text-xs font-black text-white">{userName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9.5px] uppercase tracking-wider text-white/70 font-bold">
                    Segurança
                  </p>
                  <p className="text-xs font-mono font-black" style={{ color: activeTheme.accent }}>
                    TOTP 15s
                  </p>
                </div>
              </div>
              <p className="text-[10px] text-white/80 leading-relaxed">
                Cartão Digital MOOVA Pay — arranjo fechado para ingressos, bar antecipado, estacionamento e restaurantes parceiros. Não transfira seu código dinâmico.
              </p>
            </div>

            <div className="px-6 pb-5 flex items-center justify-between text-[10px] font-mono text-white/75">
              <span>MOOVATICKETS.COM.BR</span>
              <span>{activeTheme.name}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Controles 3D + Personalização */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            isLight
              ? "bg-white hover:bg-zinc-100 border-[#E7E5E0] text-[#141416]"
              : "bg-white/5 hover:bg-white/10 border-white/15 text-zinc-200"
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" />
          {flipped ? "Ver Frente do Cartão" : "Virar Cartão (3D)"}
        </button>

        <button
          type="button"
          onClick={() => setCustomizerOpen((o) => !o)}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Palette className="w-3.5 h-3.5" />
          {customizerOpen ? "Fechar Personalização" : "Personalizar Cartão & Modelos"}
        </button>
      </div>

      {/* PAINEL DE PERSONALIZAÇÃO (CORES + VETORES + 3 MODELOS EXCLUSIVOS) */}
      {customizerOpen && (
        <div
          className={`rounded-3xl border p-5 space-y-5 ${
            isLight
              ? "bg-white border-[#E7E5E0] text-[#141416] shadow-sm"
              : "bg-[#141418] border-white/15 text-white"
          }`}
        >
          {/* Níveis de Cores */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-black uppercase tracking-wider opacity-75">
              Níveis de Cores (Livres)
            </p>
            <div className="flex flex-wrap gap-2">
              {CARD_THEMES.filter((t) => t.category === "COLOR").map((theme) => {
                const active = selectedThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setSelectedThemeId(theme.id);
                      persistStyle(theme.id, pattern);
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-all ${
                      active
                        ? "border-[#b15edb] ring-2 ring-[#b15edb]/35"
                        : isLight
                          ? "border-zinc-200 hover:border-zinc-400"
                          : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                      style={{ background: theme.gradient }}
                    />
                    <span>{theme.name}</span>
                    {active && <Check className="w-3.5 h-3.5 text-[#b15edb]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Modelos Exclusivos */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-500" />3 Modelos Exclusivos (Planos / Consumo)
              </p>
              <span className={`text-[10.5px] font-semibold ${isLight ? "text-zinc-500" : "text-zinc-400"}`}>
                Seu consumo no mês: <strong>{fmtBRL(monthlySpendCents)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CARD_THEMES.filter((t) => t.category === "EXCLUSIVE").map((theme) => {
                const unlocked = isUnlocked(theme);
                const active = selectedThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setSelectedThemeId(theme.id);
                      if (unlocked) persistStyle(theme.id, pattern);
                    }}
                    className={`rounded-2xl p-3 text-left border transition-all cursor-pointer space-y-2 ${
                      active
                        ? "border-[#b15edb] ring-2 ring-[#b15edb]/35"
                        : isLight
                          ? "border-zinc-200 hover:border-zinc-400"
                          : "border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div
                      className="h-10 rounded-xl border border-white/20 flex items-center justify-between px-2.5"
                      style={{ background: theme.gradient }}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-white/90" />
                      {unlocked ? (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                          LIBERADO
                        </span>
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-200" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-black leading-tight">{theme.name}</p>
                      <p className={`text-[10px] mt-0.5 ${isLight ? "text-zinc-500" : "text-zinc-400"}`}>
                        {theme.unlockRequirement}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vetores de Eventos */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-black uppercase tracking-wider opacity-75">
              Estampa / Vetor de Eventos
            </p>
            <div className="flex flex-wrap gap-2">
              {VECTOR_PATTERNS.map((p) => {
                const Icon = p.icon;
                const active = pattern === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPattern(p.id);
                      persistStyle(selectedThemeId, p.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      active
                        ? "bg-[#b15edb] border-[#b15edb] text-white"
                        : isLight
                          ? "bg-[#FAF9F6] border-zinc-200 text-zinc-700 hover:border-zinc-400"
                          : "bg-white/5 border-white/10 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
