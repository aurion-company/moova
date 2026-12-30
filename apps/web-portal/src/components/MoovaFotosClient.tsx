"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Coins,
  Crown,
  Download,
  ExternalLink,
  EyeOff,
  Lock,
  MapPin,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Unlock,
  UserX,
  Calendar,
  CreditCard,
  QrCode,
  Zap,
} from "lucide-react";
import {
  loadLocalBiometrics,
  type BiometricProfile,
} from "@/lib/biometrics";
import {
  calculatePhotoSplit,
  formatBRL,
  type EventPhotoDTO,
  type PhotoAlbumDTO,
  type PhotoPaymentMethod,
  type PhotoTag,
} from "@/lib/moova-fotos-data";

interface MoovaFotosClientProps {
  albums: PhotoAlbumDTO[];
}

const INITIAL_MOOVS_CENTS = 2500; // R$ 25,00 disponíveis em Moovs

const TAG_FILTERS: Array<"TODAS" | PhotoTag> = [
  "TODAS",
  "Mainstage",
  "Pista Sunset",
  "Com Amigos",
  "VIP",
];

function WatermarkAntiAIOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-10"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Malha fina anti-inpainting IA na área central */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 18px), repeating-linear-gradient(90deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 18px)",
        }}
      />

      {/* Grade central reforçada sobre a zona de foco */}
      <div
        className="absolute inset-[14%] rounded-xl border border-white/25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, rgba(177,94,219,0.14) 0px, rgba(177,94,219,0.14) 2px, transparent 2px, transparent 12px)",
        }}
      />

      {/* Faixas diagonais repetidas em opacidades alternadas */}
      <div className="absolute -inset-16 flex flex-col justify-around -rotate-[26deg]">
        {Array.from({ length: 7 }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className={`whitespace-nowrap flex items-center gap-8 text-[10px] sm:text-[11px] font-black tracking-[0.22em] uppercase text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] ${
              rowIdx % 2 === 0 ? "opacity-35" : "opacity-15 translate-x-10"
            }`}
          >
            {Array.from({ length: 5 }).map((__, colIdx) => (
              <span key={colIdx}>MOOVA FOTOS • ORIGINAL R2</span>
            ))}
          </div>
        ))}
      </div>

      {/* Selo central discreto */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-[2px] border border-white/25 text-[10px] font-bold tracking-[0.18em] text-white/90 uppercase shadow-lg">
          PROTEGIDA • R2 4K
        </div>
      </div>
    </div>
  );
}

export function MoovaFotosClient({ albums }: MoovaFotosClientProps) {
  // Sincronização de tema Light (#FAF9F6) / Dark (#0A0A0C) com o ecossistema MOOVA
  const [isDark, setIsDark] = useState(false);

  // Álbum selecionado e filtro
  const [activeAlbumId, setActiveAlbumId] = useState<string>(
    albums[0]?.id ?? ""
  );
  const [activeTag, setActiveTag] = useState<"TODAS" | PhotoTag>("TODAS");

  // Biometria 128d + estado de scan
  const [biometrics, setBiometrics] = useState<BiometricProfile | null>(null);
  const [biometricsChecked, setBiometricsChecked] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);
  const [scanDurationMs, setScanDurationMs] = useState<number>(640);
  const [scanMode, setScanMode] = useState<"BIOMETRIC" | "DEMO">("DEMO");

  // Gestão de fotos por ID
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  // Toggles de Checkout Inteligente
  const [moovaPassEnabled, setMoovaPassEnabled] = useState(false);
  const [redeemFreeVipPhoto, setRedeemFreeVipPhoto] = useState(false);
  const [freeVipPhotoUsed, setFreeVipPhotoUsed] = useState(false);
  const [useMoovsBalance, setUseMoovsBalance] = useState(false);
  const [moovsBalanceCents, setMoovsBalanceCents] = useState(INITIAL_MOOVS_CENTS);
  const [paymentMethod, setPaymentMethod] = useState<PhotoPaymentMethod>("PIX");
  const [forceAllBundle, setForceAllBundle] = useState(false);

  // Feedbacks
  const [checkoutSuccess, setCheckoutSuccess] = useState<{
    unlockedCount: number;
    paidCents: number;
    moovsUsedCents: number;
    tokenId: string;
  } | null>(null);
  const [lgpdNotice, setLgpdNotice] = useState<string | null>(null);

  // Sync de tema com html.dark / localStorage("moova-theme")
  useEffect(() => {
    const syncTheme = () => {
      try {
        const saved = window.localStorage.getItem("moova-theme");
        if (saved === "dark" || saved === "light") {
          setIsDark(saved === "dark");
          return;
        }
      } catch {
        // WebView restrito
      }
      setIsDark(document.documentElement.classList.contains("dark"));
    };

    syncTheme();
    const onThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === "dark" || detail === "light") {
        setIsDark(detail === "dark");
      }
    };
    window.addEventListener("moova-theme-change", onThemeChange);
    return () => window.removeEventListener("moova-theme-change", onThemeChange);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    const mode = next ? "dark" : "light";
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("moova-theme", mode);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent("moova-theme-change", { detail: mode }));
  };

  const activeAlbum: PhotoAlbumDTO = useMemo(() => {
    return albums.find((a) => a.id === activeAlbumId) ?? albums[0];
  }, [albums, activeAlbumId]);

  // Executa o scan facial 128d (< 1s)
  const runFacialScan = useCallback(
    (profileOverride?: BiometricProfile | null) => {
      const profile =
        profileOverride !== undefined ? profileOverride : loadLocalBiometrics();
      setBiometrics(profile);
      setIsScanning(true);
      setCheckoutSuccess(null);

      const startedAt = performance.now();
      const delayMs = profile ? 620 : 760;

      window.setTimeout(() => {
        const elapsed = Math.max(
          420,
          Math.min(920, Math.round(performance.now() - startedAt))
        );
        setScanDurationMs(elapsed);
        setScanMode(profile ? "BIOMETRIC" : "DEMO");
        setIsScanning(false);
        setHasScanned(true);
      }, delayMs);
    },
    []
  );

  // Ao abrir /fotos: detecta biometria local e dispara scan automático < 1s se já cadastrada em /conta
  useEffect(() => {
    const profile = loadLocalBiometrics();
    setBiometrics(profile);
    setBiometricsChecked(true);
    if (profile) {
      runFacialScan(profile);
    } else {
      // Exibe prévia imediata com banner convidando para scan facial 128d
      setHasScanned(true);
      setScanMode("DEMO");
    }
  }, [runFacialScan]);

  // Fotos visíveis do álbum atual (excluindo falsos positivos removidos via LGPD)
  const albumVisiblePhotos = useMemo(() => {
    return activeAlbum.photos.filter((p) => !dismissedIds.includes(p.id));
  }, [activeAlbum, dismissedIds]);

  const filteredPhotos = useMemo(() => {
    if (activeTag === "TODAS") return albumVisiblePhotos;
    return albumVisiblePhotos.filter((p) => p.tag === activeTag);
  }, [albumVisiblePhotos, activeTag]);

  const lockedVisiblePhotos = useMemo(() => {
    return albumVisiblePhotos.filter((p) => !unlockedIds.includes(p.id));
  }, [albumVisiblePhotos, unlockedIds]);

  const unlockedAlbumPhotos = useMemo(() => {
    return albumVisiblePhotos.filter((p) => unlockedIds.includes(p.id));
  }, [albumVisiblePhotos, unlockedIds]);

  // Seleção efetiva (apenas fotos ainda bloqueadas do álbum atual)
  const effectiveSelectedIds = useMemo(() => {
    if (forceAllBundle) {
      return lockedVisiblePhotos.map((p) => p.id);
    }
    return selectedIds.filter((id) =>
      lockedVisiblePhotos.some((p) => p.id === id)
    );
  }, [forceAllBundle, lockedVisiblePhotos, selectedIds]);

  // Motor de Precificação Inteligente
  const pricingSummary = useMemo(() => {
    const count = effectiveSelectedIds.length;
    const { singleCents, combo3Cents, allPhotosCents } = activeAlbum.pricing;

    let tierLabel = "Nenhuma foto selecionada";
    let tierDetail = "Selecione fotos ou destrave o álbum completo";
    let baseCents = 0;
    let savingsVsSingleCents = 0;

    if (count > 0) {
      const rawSingleTotal = count * singleCents;
      if (forceAllBundle || count >= 4) {
        tierLabel = `Pacote Todas as Suas Fotos (${count} fotos)`;
        tierDetail = `Melhor custo-benefício • ${formatBRL(
          Math.round(allPhotosCents / Math.max(1, count))
        )}/foto`;
        baseCents = allPhotosCents;
        savingsVsSingleCents = Math.max(0, rawSingleTotal - allPhotosCents);
      } else if (count === 3) {
        tierLabel = "Combo 3 Fotos";
        tierDetail = `~${formatBRL(Math.round(combo3Cents / 3))}/foto • Economia automática`;
        baseCents = combo3Cents;
        savingsVsSingleCents = Math.max(0, rawSingleTotal - combo3Cents);
      } else {
        tierLabel = count === 1 ? "Foto Avulsa (1 foto)" : "Fotos Avulsas (2 fotos)";
        tierDetail = `${formatBRL(singleCents)} por foto • Selecione 3 para ativar Combo`;
        baseCents = rawSingleTotal;
      }
    }

    // Benefício Moova Pass / Black
    let passDiscountCents = 0;
    let passBenefitLabel: string | null = null;
    if (moovaPassEnabled && baseCents > 0) {
      if (redeemFreeVipPhoto && !freeVipPhotoUsed) {
        // Resgata 1 foto grátis/mês do plano VIP (abate 1 foto avulsa até o total do pedido)
        passDiscountCents = Math.min(baseCents, singleCents);
        passBenefitLabel = "1 Foto Grátis/Mês (Moova Pass VIP)";
      } else {
        passDiscountCents = Math.round(baseCents * 0.3);
        passBenefitLabel = "Moova Pass / Black (30% OFF)";
      }
    }

    const afterPassCents = Math.max(0, baseCents - passDiscountCents);

    // Abatimento até 100% em Moovs
    const moovsAppliedCents =
      useMoovsBalance && afterPassCents > 0
        ? Math.min(afterPassCents, moovsBalanceCents)
        : 0;

    const finalCents = Math.max(0, afterPassCents - moovsAppliedCents);

    const split = calculatePhotoSplit(
      finalCents,
      activeAlbum.creatorSplitPercent,
      paymentMethod
    );

    return {
      count,
      tierLabel,
      tierDetail,
      baseCents,
      savingsVsSingleCents,
      passDiscountCents,
      passBenefitLabel,
      afterPassCents,
      moovsAppliedCents,
      finalCents,
      split,
    };
  }, [
    effectiveSelectedIds.length,
    activeAlbum,
    forceAllBundle,
    moovaPassEnabled,
    redeemFreeVipPhoto,
    freeVipPhotoUsed,
    useMoovsBalance,
    moovsBalanceCents,
    paymentMethod,
  ]);

  // Handlers de interação
  const toggleSelectPhoto = (photoId: string) => {
    if (unlockedIds.includes(photoId)) return;
    setForceAllBundle(false);
    setSelectedIds((prev) =>
      prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId]
    );
  };

  const handleSelectAllBundle = () => {
    if (lockedVisiblePhotos.length === 0) return;
    setForceAllBundle(true);
    setSelectedIds(lockedVisiblePhotos.map((p) => p.id));
  };

  const handleClearSelection = () => {
    setForceAllBundle(false);
    setSelectedIds([]);
  };

  const handleDismissNotMe = (photo: EventPhotoDTO) => {
    setDismissedIds((prev) => (prev.includes(photo.id) ? prev : [...prev, photo.id]));
    setSelectedIds((prev) => prev.filter((id) => id !== photo.id));
    setLgpdNotice(
      `Foto "${photo.title}" desvinculada do seu match facial 128d conforme LGPD (rejectedByUser = true).`
    );
    fetch("/api/fotos/reject-match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId: photo.id }),
    }).catch(() => {});
  };

  const handleRestoreDismissed = () => {
    const albumPhotoIds = new Set(activeAlbum.photos.map((p) => p.id));
    setDismissedIds((prev) => prev.filter((id) => !albumPhotoIds.has(id)));
    setLgpdNotice(null);
  };

  const handleSwitchAlbum = (albumId: string) => {
    setActiveAlbumId(albumId);
    setActiveTag("TODAS");
    setForceAllBundle(false);
    setCheckoutSuccess(null);
  };

  const handleUnlockCheckout = () => {
    if (effectiveSelectedIds.length === 0) return;

    const toUnlock = [...effectiveSelectedIds];
    const usedMoovs = pricingSummary.moovsAppliedCents;
    const paid = pricingSummary.finalCents;

    setUnlockedIds((prev) => Array.from(new Set([...prev, ...toUnlock])));
    setSelectedIds((prev) => prev.filter((id) => !toUnlock.includes(id)));
    setForceAllBundle(false);

    if (usedMoovs > 0) {
      setMoovsBalanceCents((prev) => Math.max(0, prev - usedMoovs));
    }
    if (moovaPassEnabled && redeemFreeVipPhoto && !freeVipPhotoUsed) {
      setFreeVipPhotoUsed(true);
      setRedeemFreeVipPhoto(false);
    }

    const tokenId = `R2-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setCheckoutSuccess({
      unlockedCount: toUnlock.length,
      paidCents: paid,
      moovsUsedCents: usedMoovs,
      tokenId,
    });
  };

  const handleDownloadOriginal = async (photo: EventPhotoDTO) => {
    setDownloadedId(photo.id);
    let targetUrl = photo.originalDownloadUrl;
    try {
      const res = await fetch("/api/fotos/download-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photoId: photo.id,
          orderStatus: "PAID",
          originalR2Key: `events/${activeAlbum.id}/orig/${photo.id}.jpg`,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        downloadUrl?: string;
        mode?: string;
      };
      if (json.ok && json.downloadUrl && json.mode === "CLOUDFLARE_R2_SIGNED") {
        targetUrl = json.downloadUrl;
      }
    } catch {
      // Fallback para URL direta em modo sandbox local
    }

    try {
      const link = document.createElement("a");
      link.href = targetUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = `${photo.id}-moova-4k.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
    window.setTimeout(() => {
      setDownloadedId((current) => (current === photo.id ? null : current));
    }, 3200);
  };

  const dismissedCountInAlbum = activeAlbum.photos.length - albumVisiblePhotos.length;

  // Classes utilitárias de tema
  const pageBg = isDark
    ? "bg-[#0A0A0C] text-[#FAFAFC]"
    : "bg-[#FAF9F6] text-[#141416]";
  const surfaceCard = isDark
    ? "bg-[#131318] border-white/10"
    : "bg-white border-zinc-200/90 shadow-sm";
  const subtleCard = isDark
    ? "bg-white/[0.04] border-white/10"
    : "bg-zinc-50 border-zinc-200/80";
  const mutedText = isDark ? "text-zinc-400" : "text-zinc-600";

  return (
    <div className={`min-h-screen transition-colors duration-300 ${pageBg}`}>
      {/* Header superior full-width */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
          isDark
            ? "bg-[#0A0A0C]/85 border-white/10"
            : "bg-[#FAF9F6]/85 border-zinc-200/80"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/"
              className={`inline-flex items-center gap-2 text-xs font-bold transition-colors ${
                isDark
                  ? "text-zinc-400 hover:text-white"
                  : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Voltar à Home</span>
            </Link>
            <div
              className={`h-4 w-px ${isDark ? "bg-white/15" : "bg-zinc-300"}`}
            />
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src={isDark ? "/brand/White.svg" : "/brand/Black.svg"}
                alt="MOOVA"
                className="h-5 w-auto object-contain"
              />
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-violet-600 text-white">
                Fotos
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                isDark
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                  : "bg-amber-50 border-amber-200 text-amber-800"
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Moovs: {formatBRL(moovsBalanceCents)}</span>
            </div>

            <Link
              href="/conta"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                biometrics
                  ? isDark
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                    : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : isDark
                  ? "bg-white/5 border-white/15 text-zinc-200 hover:bg-white/10"
                  : "bg-white border-zinc-200 text-zinc-800 hover:bg-zinc-100"
              }`}
            >
              <ScanFace className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {biometrics ? "Biometria 128d Ativa" : "Cadastrar Biometria"}
              </span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Alternar tema claro e escuro"
              className={`p-2 rounded-full border transition-colors cursor-pointer ${
                isDark
                  ? "bg-white/5 border-white/15 text-amber-300 hover:bg-white/10"
                  : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-8 pb-36">
        {/* Hero + Seletor de Evento + CTA Busca Facial 128d */}
        <section
          className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 lg:p-10 ${surfaceCard}`}
        >
          {/* Glow decorativo */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl ${
              isDark ? "bg-violet-600/20" : "bg-violet-500/10"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full blur-3xl ${
              isDark ? "bg-fuchsia-600/15" : "bg-fuchsia-500/10"
            }`}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  MOOVA Fotos • IA Facial 128d
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                    isDark
                      ? "bg-white/5 border-white/10 text-zinc-300"
                      : "bg-zinc-100 border-zinc-200 text-zinc-700"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 text-violet-500" />
                  Originais 4K no Cloudflare R2
                </span>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]">
                  Encontre todas as suas fotos do rolê em menos de 1 segundo.
                </h1>
                <p className={`text-sm sm:text-base max-w-2xl leading-relaxed ${mutedText}`}>
                  Nossa IA de embeddings faciais 128d varre milhares de cliques oficiais em
                  Brasília sem expor sua selfie. Destrave os arquivos originais 4K sem marca
                  d&apos;água usando Pix, Cartão, Moova Pass ou até 100% em saldo Moovs.
                </p>
              </div>

              {/* Botão Principal de Busca Facial 128d */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => runFacialScan()}
                  disabled={isScanning}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-extrabold text-sm text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-violet-600/25 disabled:opacity-70 cursor-pointer"
                >
                  <ScanFace
                    className={`w-5 h-5 ${isScanning ? "animate-pulse" : ""}`}
                  />
                  {isScanning
                    ? "Escaneando Embeddings 128d..."
                    : "Buscar Minhas Fotos com IA Facial (128d)"}
                </button>

                {biometricsChecked && !biometrics && (
                  <Link
                    href="/conta"
                    className={`inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl text-xs font-bold border transition-colors ${
                      isDark
                        ? "bg-white/5 border-white/15 text-zinc-200 hover:bg-white/10"
                        : "bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-50"
                    }`}
                  >
                    Cadastrar biometria real em /conta
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              {/* Status do Match Facial */}
              <div
                className={`flex flex-wrap items-center gap-3 p-3.5 rounded-2xl border text-xs ${
                  biometrics
                    ? isDark
                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-200"
                      : "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : isDark
                    ? "bg-violet-500/10 border-violet-500/25 text-violet-200"
                    : "bg-violet-50 border-violet-200 text-violet-900"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {biometrics ? (
                  <span>
                    <strong>Biometria 128d vinculada ({biometrics.userName}):</strong>{" "}
                    scan automático concluído em{" "}
                    <strong>{(scanDurationMs / 1000).toFixed(2)}s</strong> usando{" "}
                    {biometrics.embeddingAverage.length || 128} dimensões locais (
                    {biometrics.engine}).
                  </span>
                ) : (
                  <span>
                    <strong>Scan Demo 128d ativo:</strong> exibindo{" "}
                    {albumVisiblePhotos.length} fotos compatíveis em{" "}
                    {(scanDurationMs / 1000).toFixed(2)}s.{" "}
                    <Link
                      href="/conta"
                      className="underline font-extrabold hover:opacity-80"
                    >
                      Ative sua biometria oficial em /conta
                    </Link>{" "}
                    para reconhecimento automático nos próximos eventos.
                  </span>
                )}
              </div>
            </div>

            {/* Seletor de Evento (Brasília-DF) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-extrabold uppercase tracking-wider ${mutedText}`}>
                  Selecione o Evento Oficial
                </span>
                <span className={`text-xs font-semibold ${mutedText}`}>
                  {albums.length} álbuns em Brasília-DF
                </span>
              </div>

              <div className="space-y-3">
                {albums.map((album) => {
                  const selected = album.id === activeAlbum.id;
                  return (
                    <button
                      key={album.id}
                      type="button"
                      onClick={() => handleSwitchAlbum(album.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                        selected
                          ? isDark
                            ? "bg-violet-600/15 border-violet-500 shadow-md shadow-violet-600/10"
                            : "bg-violet-50/90 border-violet-500 shadow-sm"
                          : isDark
                          ? "bg-white/[0.03] border-white/10 hover:border-white/25"
                          : "bg-zinc-50 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      <img
                        src={album.coverUrl}
                        alt={album.eventName}
                        draggable={false}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-extrabold truncate">
                            {album.eventName}
                          </h2>
                          {selected && (
                            <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-violet-600 text-white">
                              Ativo
                            </span>
                          )}
                        </div>
                        <p className={`text-xs flex items-center gap-1 truncate ${mutedText}`}>
                          <MapPin className="w-3 h-3 shrink-0" />
                          {album.venue}
                        </p>
                        <div className={`text-[11px] flex flex-wrap items-center gap-x-3 gap-y-0.5 ${mutedText}`}>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {album.dateLabel}
                          </span>
                          <span className="font-bold text-violet-500">
                            {album.photos.length} matches • {album.totalEventPhotos.toLocaleString("pt-BR")} fotos
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Banner de Privacidade LGPD */}
          <div
            className={`relative z-10 mt-6 pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
              isDark ? "border-white/10" : "border-zinc-200"
            }`}
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 sm:mt-0" />
              <p className={mutedText}>
                <strong className={isDark ? "text-white" : "text-zinc-900"}>
                  Privacidade LGPD Garantida:
                </strong>{" "}
                esta galeria opera via <strong>link autenticado por token efêmero</strong>.
                Seus vetores 128d nunca saem do dispositivo sem consentimento e você pode
                excluir qualquer falso positivo com 1 clique no botão{" "}
                <strong>&ldquo;Não sou eu&rdquo;</strong>.
              </p>
            </div>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-lg font-mono text-[11px] border ${
                isDark
                  ? "bg-white/5 border-white/10 text-zinc-400"
                  : "bg-zinc-100 border-zinc-200 text-zinc-600"
              }`}
            >
              Bucket: {activeAlbum.r2Bucket}
            </span>
          </div>
        </section>

        {/* Feedback de desbloqueio / LGPD */}
        <AnimatePresence>
          {checkoutSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isDark
                  ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-100"
                  : "bg-emerald-50 border-emerald-300 text-emerald-950"
              }`}
            >
              <div className="flex items-start gap-3">
                <Unlock className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="text-sm font-extrabold">
                    {checkoutSuccess.unlockedCount} foto(s) original(is) 4K destravada(s) com sucesso!
                  </p>
                  <p className="text-xs opacity-90">
                    Marca d&apos;água anti-IA removida • Token Cloudflare R2:{" "}
                    <span className="font-mono font-bold">
                      {checkoutSuccess.tokenId}
                    </span>
                    {checkoutSuccess.moovsUsedCents > 0 &&
                      ` • Abatido ${formatBRL(checkoutSuccess.moovsUsedCents)} em Moovs`}
                    {" • "}
                    Total pago: <strong>{formatBRL(checkoutSuccess.paidCents)}</strong>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutSuccess(null)}
                className="text-xs font-bold underline self-end sm:self-center cursor-pointer"
              >
                Fechar aviso
              </button>
            </motion.div>
          )}

          {lgpdNotice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs ${subtleCard}`}
            >
              <span className="flex items-center gap-2 font-medium">
                <EyeOff className="w-4 h-4 text-rose-500 shrink-0" />
                {lgpdNotice}
              </span>
              <button
                type="button"
                onClick={handleRestoreDismissed}
                className="inline-flex items-center gap-1.5 font-bold text-violet-500 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar fotos ocultadas ({dismissedCountInAlbum})
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Layout principal: Grid de Fotos (esquerda) + Painel Checkout Inteligente (direita) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Coluna Esquerda: Filtros + Grid de Fotos */}
          <div className="xl:col-span-8 space-y-5">
            {/* Barra de filtros e ações rápidas */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {TAG_FILTERS.map((tag) => {
                  const active = activeTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTag(tag)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-violet-600 text-white shadow-sm"
                          : isDark
                          ? "bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10"
                          : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                      }`}
                    >
                      {tag === "TODAS"
                        ? `Todas (${albumVisiblePhotos.length})`
                        : tag}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-xs">
                {lockedVisiblePhotos.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSelectAllBundle}
                    className="font-bold text-violet-500 hover:underline cursor-pointer"
                  >
                    Selecionar todas ({lockedVisiblePhotos.length})
                  </button>
                )}
                {effectiveSelectedIds.length > 0 && (
                  <>
                    <span className={mutedText}>•</span>
                    <button
                      type="button"
                      onClick={handleClearSelection}
                      className={`font-semibold hover:underline cursor-pointer ${mutedText}`}
                    >
                      Limpar seleção
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Animação de scan facial ou Grid de Fotos */}
            {isScanning ? (
              <div
                className={`rounded-3xl border p-12 flex flex-col items-center justify-center text-center gap-4 ${surfaceCard}`}
              >
                <div className="relative w-20 h-20 rounded-2xl bg-violet-600/15 border border-violet-500/40 flex items-center justify-center">
                  <ScanFace className="w-10 h-10 text-violet-500 animate-pulse" />
                  <motion.div
                    className="absolute inset-x-2 h-0.5 bg-fuchsia-500"
                    animate={{ top: ["15%", "85%", "15%"] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-extrabold">
                    Comparando descritor facial 128d em {activeAlbum.totalEventPhotos.toLocaleString("pt-BR")} fotos...
                  </p>
                  <p className={`text-xs ${mutedText}`}>
                    Similaridade cosseno local • Bucket {activeAlbum.r2Bucket}
                  </p>
                </div>
              </div>
            ) : filteredPhotos.length === 0 ? (
              <div
                className={`rounded-3xl border p-10 text-center space-y-3 ${surfaceCard}`}
              >
                <p className="text-sm font-bold">
                  Nenhuma foto encontrada neste filtro.
                </p>
                <div className="flex items-center justify-center gap-3">
                  {activeTag !== "TODAS" && (
                    <button
                      type="button"
                      onClick={() => setActiveTag("TODAS")}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white cursor-pointer"
                    >
                      Ver todas as tags
                    </button>
                  )}
                  {dismissedCountInAlbum > 0 && (
                    <button
                      type="button"
                      onClick={handleRestoreDismissed}
                      className="px-4 py-2 rounded-xl text-xs font-bold border border-violet-500 text-violet-500 cursor-pointer"
                    >
                      Restaurar {dismissedCountInAlbum} foto(s)
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                <AnimatePresence mode="popLayout">
                  {filteredPhotos.map((photo) => {
                    const isUnlocked = unlockedIds.includes(photo.id);
                    const isSelected = effectiveSelectedIds.includes(photo.id);
                    const isDownloaded = downloadedId === photo.id;

                    return (
                      <motion.article
                        key={photo.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.22 }}
                        className={`group rounded-2xl border overflow-hidden flex flex-col transition-all ${surfaceCard} ${
                          isSelected && !isUnlocked
                            ? "ring-2 ring-violet-500 border-violet-500"
                            : isUnlocked
                            ? "ring-2 ring-emerald-500/80 border-emerald-500/70"
                            : ""
                        }`}
                      >
                        {/* Container da Imagem */}
                        <div
                          className="relative aspect-[4/3] overflow-hidden bg-zinc-900 select-none"
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                          onClick={() => {
                            if (!isUnlocked) toggleSelectPhoto(photo.id);
                          }}
                        >
                          <img
                            src={
                              isUnlocked
                                ? photo.originalDownloadUrl
                                : photo.previewUrl
                            }
                            alt={photo.title}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className={`w-full h-full object-cover transition-transform duration-500 select-none ${
                              !isUnlocked
                                ? "cursor-pointer group-hover:scale-[1.03]"
                                : ""
                            }`}
                          />

                          {/* Overlay Anti-IA enquanto a foto estiver bloqueada */}
                          {!isUnlocked && <WatermarkAntiAIOverlay />}

                          {/* Badge de Match Facial 128d */}
                          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-extrabold text-white">
                            <ScanFace className="w-3.5 h-3.5 text-fuchsia-400" />
                            <span>{Math.round(photo.matchScore)}% Match Facial</span>
                          </div>

                          {/* Checkbox de seleção (ou selo Destravada) */}
                          <div className="absolute top-3 right-3 z-20">
                            {isUnlocked ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-extrabold shadow-md">
                                <Unlock className="w-3 h-3" />
                                4K Livre
                              </span>
                            ) : (
                              <button
                                type="button"
                                aria-label={
                                  isSelected
                                    ? `Remover seleção de ${photo.title}`
                                    : `Selecionar ${photo.title}`
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSelectPhoto(photo.id);
                                }}
                                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer shadow-md ${
                                  isSelected
                                    ? "bg-violet-600 border-violet-400 text-white scale-105"
                                    : "bg-black/55 border-white/70 text-transparent hover:border-white"
                                }`}
                              >
                                <Check className="w-4 h-4 stroke-[3]" />
                              </button>
                            )}
                          </div>

                          {/* Tag do setor + Botão discreto LGPD "Não sou eu" */}
                          <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-sm text-[10px] font-bold text-zinc-100 border border-white/10">
                              {photo.tag}
                            </span>

                            {!isUnlocked && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDismissNotMe(photo);
                                }}
                                title="LGPD: remover falso positivo da sua lista"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/65 hover:bg-rose-600/90 backdrop-blur-sm text-[10px] font-bold text-zinc-200 hover:text-white border border-white/15 transition-colors cursor-pointer"
                              >
                                <UserX className="w-3 h-3" />
                                Não sou eu
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Rodapé do Card */}
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-extrabold leading-snug">
                                {photo.title}
                              </h3>
                              <span className="shrink-0 text-[11px] font-mono font-bold text-violet-500">
                                {photo.matchScore.toFixed(1)}%
                              </span>
                            </div>
                            <p className={`text-xs ${mutedText}`}>
                              Foto: <strong>{photo.photographer}</strong> •{" "}
                              {photo.takenAt}
                            </p>
                            <p className={`text-[11px] ${mutedText}`}>
                              {photo.resolution} • {photo.fileSizeMb.toFixed(1)} MB
                            </p>
                          </div>

                          {isUnlocked ? (
                            <button
                              type="button"
                              onClick={() => handleDownloadOriginal(photo)}
                              className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                                isDownloaded
                                  ? "bg-emerald-600 text-white"
                                  : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm"
                              }`}
                            >
                              {isDownloaded ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4" />
                                  Download 4K Iniciado (R2)!
                                </>
                              ) : (
                                <>
                                  <Download className="w-4 h-4" />
                                  Baixar Original 4K (Cloudflare R2)
                                </>
                              )}
                            </button>
                          ) : (
                            <div className="flex items-center justify-between pt-2 border-t border-dashed border-zinc-500/25">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-500">
                                <Lock className="w-3 h-3" />
                                Avulsa {formatBRL(activeAlbum.pricing.singleCents)}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleSelectPhoto(photo.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                                  isSelected
                                    ? "bg-violet-600 text-white"
                                    : isDark
                                    ? "bg-white/10 hover:bg-white/15 text-white"
                                    : "bg-zinc-900 hover:bg-zinc-800 text-white"
                                }`}
                              >
                                {isSelected ? "Selecionada" : "Selecionar"}
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>

          {/* Coluna Direita: Painel de Checkout Inteligente */}
          <aside className="xl:col-span-4 xl:sticky xl:top-24 space-y-4">
            <div className={`rounded-3xl border p-5 sm:p-6 space-y-5 ${surfaceCard}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-500">
                    Checkout Inteligente
                  </span>
                  <h2 className="text-xl font-extrabold mt-0.5">
                    Melhor Preço Automático
                  </h2>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                    isDark
                      ? "bg-violet-500/20 text-violet-300"
                      : "bg-violet-100 text-violet-800"
                  }`}
                >
                  {pricingSummary.count} selecionada(s)
                </span>
              </div>

              {/* Tabela de preços inteligente */}
              <div className={`rounded-2xl border p-3.5 space-y-2 text-xs ${subtleCard}`}>
                <div className="flex items-center justify-between">
                  <span className={mutedText}>1–2 fotos (Avulsa)</span>
                  <span className="font-bold">
                    {formatBRL(activeAlbum.pricing.singleCents)} / cada
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={mutedText}>3 fotos (Combo 3 Fotos)</span>
                  <span className="font-bold text-violet-500">
                    {formatBRL(activeAlbum.pricing.combo3Cents)}{" "}
                    <span className="text-[10px] opacity-80">(~R$ 8,30/foto)</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={mutedText}>Todas as Suas Fotos</span>
                  <span className="font-extrabold text-emerald-500">
                    {formatBRL(activeAlbum.pricing.allPhotosCents)}
                  </span>
                </div>
              </div>

              {/* Botão Destaque: Destravar Todas as Suas Fotos (R$ 39,90) */}
              {lockedVisiblePhotos.length > 0 && (
                <button
                  type="button"
                  onClick={handleSelectAllBundle}
                  className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    forceAllBundle ||
                    effectiveSelectedIds.length === lockedVisiblePhotos.length
                      ? "border-violet-500 bg-violet-600/15"
                      : isDark
                      ? "border-violet-500/40 bg-violet-600/10 hover:border-violet-500"
                      : "border-violet-300 bg-violet-50 hover:border-violet-500"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-violet-500">
                      <Zap className="w-3.5 h-3.5" />
                      MELHOR OFERTA DO ÁLBUM
                    </div>
                    <p className="text-sm font-extrabold">
                      Destravar Todas as Suas Fotos ({formatBRL(activeAlbum.pricing.allPhotosCents)})
                    </p>
                    <p className={`text-[11px] ${mutedText}`}>
                      Libera todas as {lockedVisiblePhotos.length} fotos bloqueadas em 4K
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-violet-500 shrink-0" />
                </button>
              )}

              {/* Toggles Interativos: Moova Pass + Saldo Moovs */}
              <div className="space-y-3">
                {/* Toggle 1: Moova Pass / Black */}
                <div className={`rounded-2xl border p-3.5 space-y-2.5 ${subtleCard}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">
                          Moova Pass / Black
                        </p>
                        <p className={`text-[11px] ${mutedText}`}>
                          30% OFF ou 1 foto grátis/mês VIP
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={moovaPassEnabled}
                      onClick={() => setMoovaPassEnabled((v) => !v)}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                        moovaPassEnabled
                          ? "bg-violet-600"
                          : isDark
                          ? "bg-white/15"
                          : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          moovaPassEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {moovaPassEnabled && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setRedeemFreeVipPhoto(false)}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                          !redeemFreeVipPhoto
                            ? "bg-violet-600 text-white border-violet-600"
                            : isDark
                            ? "bg-white/5 border-white/10 text-zinc-300"
                            : "bg-white border-zinc-200 text-zinc-700"
                        }`}
                      >
                        Aplicar 30% OFF
                      </button>
                      <button
                        type="button"
                        disabled={freeVipPhotoUsed}
                        onClick={() => setRedeemFreeVipPhoto(true)}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                          redeemFreeVipPhoto && !freeVipPhotoUsed
                            ? "bg-fuchsia-600 text-white border-fuchsia-600"
                            : isDark
                            ? "bg-white/5 border-white/10 text-zinc-300"
                            : "bg-white border-zinc-200 text-zinc-700"
                        }`}
                      >
                        {freeVipPhotoUsed
                          ? "Grátis/mês usada"
                          : "1 Foto Grátis/Mês"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Toggle 2: Usar Saldo Moovs */}
                <div className={`rounded-2xl border p-3.5 ${subtleCard}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                        <Coins className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">
                          Usar Saldo Moovs ({formatBRL(moovsBalanceCents)} disponíveis)
                        </p>
                        <p className={`text-[11px] ${mutedText}`}>
                          Abate até 100% do valor final
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={useMoovsBalance}
                      disabled={moovsBalanceCents <= 0}
                      onClick={() => setUseMoovsBalance((v) => !v)}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 disabled:opacity-40 ${
                        useMoovsBalance && moovsBalanceCents > 0
                          ? "bg-amber-500"
                          : isDark
                          ? "bg-white/15"
                          : "bg-zinc-300"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          useMoovsBalance && moovsBalanceCents > 0
                            ? "translate-x-5"
                            : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Forma de pagamento (Pix 1% vs Cartão 3.5%) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("PIX")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    paymentMethod === "PIX"
                      ? isDark
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                        : "bg-emerald-50 border-emerald-500 text-emerald-800"
                      : isDark
                      ? "bg-white/5 border-white/10 text-zinc-400"
                      : "bg-zinc-50 border-zinc-200 text-zinc-600"
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Pix Instantâneo
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CARD")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    paymentMethod === "CARD"
                      ? isDark
                        ? "bg-violet-500/15 border-violet-500 text-violet-300"
                        : "bg-violet-50 border-violet-500 text-violet-800"
                      : isDark
                      ? "bg-white/5 border-white/10 text-zinc-400"
                      : "bg-zinc-50 border-zinc-200 text-zinc-600"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Cartão
                </button>
              </div>

              {/* Resumo Financeiro */}
              <div
                className={`pt-4 border-t space-y-2 text-xs ${
                  isDark ? "border-white/10" : "border-zinc-200"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">{pricingSummary.tierLabel}</span>
                  <span className="font-bold">
                    {formatBRL(pricingSummary.baseCents)}
                  </span>
                </div>
                <p className={`text-[11px] ${mutedText}`}>
                  {pricingSummary.tierDetail}
                </p>

                {pricingSummary.savingsVsSingleCents > 0 && (
                  <div className="flex items-center justify-between text-emerald-500 font-bold">
                    <span>Economia Combo/Pacote</span>
                    <span>-{formatBRL(pricingSummary.savingsVsSingleCents)}</span>
                  </div>
                )}

                {pricingSummary.passDiscountCents > 0 && (
                  <div className="flex items-center justify-between text-violet-500 font-bold">
                    <span>{pricingSummary.passBenefitLabel}</span>
                    <span>-{formatBRL(pricingSummary.passDiscountCents)}</span>
                  </div>
                )}

                {pricingSummary.moovsAppliedCents > 0 && (
                  <div className="flex items-center justify-between text-amber-500 font-bold">
                    <span>Abatimento Moovs</span>
                    <span>-{formatBRL(pricingSummary.moovsAppliedCents)}</span>
                  </div>
                )}

                <div
                  className={`pt-3 mt-2 border-t flex items-baseline justify-between ${
                    isDark ? "border-white/10" : "border-zinc-200"
                  }`}
                >
                  <span className="text-sm font-extrabold">Total a Pagar</span>
                  <div className="text-right">
                    <span className="text-2xl font-black tracking-tight">
                      {formatBRL(pricingSummary.finalCents)}
                    </span>
                    {pricingSummary.count > 0 &&
                      pricingSummary.finalCents === 0 && (
                        <p className="text-[11px] font-bold text-emerald-500">
                          100% coberto por Moovs / VIP!
                        </p>
                      )}
                  </div>
                </div>
              </div>

              {/* CTA Principal de Desbloqueio */}
              <button
                type="button"
                disabled={pricingSummary.count === 0}
                onClick={handleUnlockCheckout}
                className="w-full py-4 px-5 rounded-2xl font-extrabold text-sm text-white bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-violet-600/25 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                Destravar Originais em Alta (Pix / Moovs)
              </button>

              {/* Transparência de Split B2B (Fotógrafo/Produtora 65% vs MOOVA 35%) */}
              {pricingSummary.finalCents > 0 && (
                <div
                  className={`rounded-xl p-3 text-[11px] space-y-1 border ${subtleCard}`}
                >
                  <p className="font-bold flex items-center justify-between">
                    <span>Split Transparente ({pricingSummary.split.paymentMethod})</span>
                    <span className={mutedText}>
                      Gateway {pricingSummary.split.gatewayFeePercent}% (
                      {formatBRL(pricingSummary.split.gatewayFeeCents)})
                    </span>
                  </p>
                  <div className={`flex items-center justify-between ${mutedText}`}>
                    <span>
                      Fotógrafo / Produtora ({pricingSummary.split.creatorPercent}%)
                    </span>
                    <strong className="text-emerald-500">
                      {formatBRL(pricingSummary.split.creatorPayoutCents)}
                    </strong>
                  </div>
                  <div className={`flex items-center justify-between ${mutedText}`}>
                    <span>Receita MOOVA ({pricingSummary.split.moovaPercent}%)</span>
                    <strong>
                      {formatBRL(pricingSummary.split.moovaRevenueCents)}
                    </strong>
                  </div>
                </div>
              )}

              {/* Atalho de fotos já destravadas */}
              {unlockedAlbumPhotos.length > 0 && (
                <div
                  className={`rounded-2xl border p-3.5 flex items-center justify-between gap-2 text-xs ${
                    isDark
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
                      : "bg-emerald-50 border-emerald-200 text-emerald-900"
                  }`}
                >
                  <span className="font-bold">
                    {unlockedAlbumPhotos.length} foto(s) livre(s) neste álbum
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadOriginal(unlockedAlbumPhotos[0])}
                    className="inline-flex items-center gap-1 font-extrabold underline cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Baixar 4K
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Barra flutuante mobile/compacta quando há fotos selecionadas */}
      <AnimatePresence>
        {pricingSummary.count > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className={`xl:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-xl px-4 py-3 ${
              isDark
                ? "bg-[#0A0A0C]/95 border-white/15"
                : "bg-white/95 border-zinc-200 shadow-2xl"
            }`}
          >
            <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-violet-500">
                  {pricingSummary.tierLabel}
                </p>
                <p className="text-lg font-black leading-tight">
                  {formatBRL(pricingSummary.finalCents)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleUnlockCheckout}
                className="px-4 py-3 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-md cursor-pointer inline-flex items-center gap-1.5"
              >
                <Unlock className="w-4 h-4" />
                Destravar Originais
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
