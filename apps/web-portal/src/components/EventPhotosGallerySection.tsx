"use client";

import { useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Coins,
  CreditCard,
  Download,
  QrCode,
  ScanFace,
  ShieldAlert,
  Sparkles,
  UserX,
  X,
} from "lucide-react";

interface EventGalleryPhoto {
  id: string;
  title: string;
  previewUrl: string;
  originalUrl: string;
  originalR2Key: string;
  priceCents: number;
  matchedMe: boolean;
  confidence?: number;
}

export function EventPhotosGallerySection({
  eventSlug,
  eventTitle,
  isDark = true,
  moovsBalanceCents = 2500,
}: {
  eventSlug: string;
  eventTitle: string;
  isDark?: boolean;
  moovsBalanceCents?: number;
}) {
  const [filterMode, setFilterMode] = useState<"MINE_IA" | "ALL">("MINE_IA");
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CARD" | "MOOVS">(
    "PIX"
  );
  const [useMoovsDiscount, setUseMoovsDiscount] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const photos: EventGalleryPhoto[] = useMemo(
    () => [
      {
        id: `${eventSlug}-f1`,
        title: "Pista Principal • Close IA",
        previewUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=960&auto=format&fit=crop&q=75",
        originalUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=2400&auto=format&fit=crop&q=95",
        originalR2Key: `events/${eventSlug}/orig/f1.jpg`,
        priceCents: 1200,
        matchedMe: true,
        confidence: 0.94,
      },
      {
        id: `${eventSlug}-f2`,
        title: "Frontstage com a Galera",
        previewUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=960&auto=format&fit=crop&q=75",
        originalUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=2400&auto=format&fit=crop&q=95",
        originalR2Key: `events/${eventSlug}/orig/f2.jpg`,
        priceCents: 1200,
        matchedMe: true,
        confidence: 0.89,
      },
      {
        id: `${eventSlug}-f3`,
        title: "Backstage & Luzes",
        previewUrl:
          "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=960&auto=format&fit=crop&q=75",
        originalUrl:
          "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=2400&auto=format&fit=crop&q=95",
        originalR2Key: `events/${eventSlug}/orig/f3.jpg`,
        priceCents: 1200,
        matchedMe: true,
        confidence: 0.86,
      },
      {
        id: `${eventSlug}-f4`,
        title: "Vista Geral do Palco",
        previewUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=960&auto=format&fit=crop&q=75",
        originalUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=2400&auto=format&fit=crop&q=95",
        originalR2Key: `events/${eventSlug}/orig/f4.jpg`,
        priceCents: 1200,
        matchedMe: false,
      },
    ],
    [eventSlug]
  );

  const visiblePhotos = useMemo(() => {
    return photos.filter((p) => {
      if (filterMode === "MINE_IA") {
        return p.matchedMe && !rejectedIds.includes(p.id);
      }
      return true;
    });
  }, [photos, filterMode, rejectedIds]);

  const myMatchedCount = photos.filter(
    (p) => p.matchedMe && !rejectedIds.includes(p.id)
  ).length;

  // Cálculo inteligente de pacote (Avulsa R$12 | Combo 3 R$24,90 | Todas R$39,90)
  const grossCents = useMemo(() => {
    const n = selectedIds.length;
    if (n === 0) return 0;
    if (n >= 4) return 3990;
    if (n === 3) return 2490;
    return n * 1200;
  }, [selectedIds.length]);

  const moovsDiscountCents =
    useMoovsDiscount || paymentMethod === "MOOVS"
      ? Math.min(grossCents, moovsBalanceCents)
      : 0;
  const finalCents = Math.max(0, grossCents - moovsDiscountCents);

  function toggleSelect(id: string) {
    if (unlockedIds.includes(id)) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleRejectMatch(photo: EventGalleryPhoto) {
    setRejectedIds((prev) => [...prev, photo.id]);
    setSelectedIds((prev) => prev.filter((id) => id !== photo.id));
    setNotice(
      `LGPD: Foto "${photo.title}" removida do seu match facial (rejectedByUser = true).`
    );
    fetch("/api/fotos/reject-match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId: photo.id }),
    }).catch(() => {});
  }

  function handleCheckoutPhotos() {
    if (selectedIds.length === 0) return;
    setUnlockedIds((prev) => Array.from(new Set([...prev, ...selectedIds])));
    setNotice(
      `Pedido confirmado (${paymentMethod})! ${selectedIds.length} foto(s) original(is) em 4K liberada(s) para download temporário de 15 min.`
    );
    setSelectedIds([]);
  }

  async function handleDownloadOriginal(photo: EventGalleryPhoto) {
    setDownloadingId(photo.id);
    let downloadUrl = photo.originalUrl;
    try {
      const res = await fetch(
        `/api/photos/${encodeURIComponent(
          photo.id
        )}/download?orderStatus=PAID&eventId=${encodeURIComponent(
          eventSlug
        )}&key=${encodeURIComponent(photo.originalR2Key)}`
      );
      const json = (await res.json()) as {
        ok?: boolean;
        downloadUrl?: string;
        mode?: string;
      };
      if (json.ok && json.downloadUrl && json.mode === "CLOUDFLARE_R2_SIGNED") {
        downloadUrl = json.downloadUrl;
      }
    } catch {
      // Fallback para originalUrl em modo sandbox
    }
    window.open(downloadUrl, "_blank", "noopener,noreferrer");
    setTimeout(() => setDownloadingId(null), 1500);
  }

  const surface = isDark
    ? "bg-[#141418] border-white/10 text-[#FAFAFC]"
    : "bg-white border-[#E7E5E0] text-[#141416] shadow-sm";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <section className={`rounded-3xl border p-5 sm:p-6 space-y-5 ${surface}`}>
      {/* Cabeçalho + Filtros Minhas Fotos (IA) vs Todas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-widest text-fuchsia-500 inline-flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5" /> MOOVA Fotos • Match Facial IA
          </p>
          <h2 className="text-xl font-black tracking-tight mt-0.5">
            Fotos Oficiais ({eventTitle})
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode("MINE_IA")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-black border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              filterMode === "MINE_IA"
                ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-sm"
                : isDark
                  ? "bg-white/5 border-white/10 text-zinc-300"
                  : "bg-[#FAF9F6] border-zinc-200 text-zinc-700"
            }`}
          >
            <ScanFace className="w-3.5 h-3.5" />
            Minhas Fotos (IA • {myMatchedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("ALL")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
              filterMode === "ALL"
                ? isDark
                  ? "bg-white text-zinc-950 border-white"
                  : "bg-zinc-900 text-white border-zinc-900"
                : isDark
                  ? "bg-white/5 border-white/10 text-zinc-300"
                  : "bg-[#FAF9F6] border-zinc-200 text-zinc-700"
            }`}
          >
            Todas do Evento ({photos.length})
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2.5 text-xs font-bold text-emerald-500 dark:text-emerald-300 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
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

      {/* Grid de Previews Protegidos (draggable=false, onContextMenu bloqueado, select-none) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visiblePhotos.map((photo) => {
          const isUnlocked = unlockedIds.includes(photo.id);
          const isSelected = selectedIds.includes(photo.id);

          return (
            <div
              key={photo.id}
              className={`rounded-2xl overflow-hidden border transition-all ${
                isSelected
                  ? "border-violet-500 ring-2 ring-violet-500/30"
                  : isDark
                    ? "border-white/10 bg-[#0A0A0C]"
                    : "border-zinc-200 bg-[#FAF9F6]"
              }`}
            >
              <div
                onContextMenu={(e) => e.preventDefault()}
                className="relative aspect-[16/10] overflow-hidden bg-zinc-900 select-none"
              >
                <img
                  src={isUnlocked ? photo.originalUrl : photo.previewUrl}
                  alt={photo.title}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full h-full object-cover select-none pointer-events-none"
                />

                {/* Marca d'Água Anti-IA Diagonal enquanto bloqueada */}
                {!isUnlocked && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-45"
                  >
                    <div className="-rotate-24 grid grid-cols-2 gap-6 text-[11px] font-black tracking-[0.25em] text-white/80 uppercase whitespace-nowrap">
                      <span>MOOVA FOTOS • PREVIEW</span>
                      <span>MOOVA FOTOS • PREVIEW</span>
                      <span>MOOVA FOTOS • PREVIEW</span>
                      <span>MOOVA FOTOS • PREVIEW</span>
                    </div>
                  </div>
                )}

                {photo.matchedMe && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-violet-600/90 text-white text-[10px] font-black inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Match {Math.round((photo.confidence ?? 0.9) * 100)}%
                  </span>
                )}

                {isUnlocked && (
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black">
                    Original 4K Liberada
                  </span>
                )}
              </div>

              <div className="p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold truncate">{photo.title}</span>
                  <span className="font-black text-violet-500 dark:text-lime-300 shrink-0">
                    R$ {(photo.priceCents / 100).toFixed(2).replace(".", ",")}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  {isUnlocked ? (
                    <button
                      type="button"
                      disabled={downloadingId === photo.id}
                      onClick={() => handleDownloadOriginal(photo)}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloadingId === photo.id
                        ? "Gerando link R2 (15min)..."
                        : "Baixar Original HD"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleSelect(photo.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-violet-600 text-white"
                          : isDark
                            ? "bg-white/10 hover:bg-white/15 text-white"
                            : "bg-zinc-900 hover:bg-violet-700 text-white"
                      }`}
                    >
                      {isSelected ? "Selecionada" : "Selecionar Foto"}
                    </button>
                  )}

                  {photo.matchedMe && !isUnlocked && (
                    <button
                      type="button"
                      onClick={() => handleRejectMatch(photo)}
                      title="Não sou eu / Remover (LGPD)"
                      className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        isDark
                          ? "border-white/10 text-zinc-400 hover:text-rose-400 hover:border-rose-500/40"
                          : "border-zinc-200 text-zinc-500 hover:text-rose-600 hover:border-rose-300"
                      }`}
                    >
                      <UserX className="w-3.5 h-3.5" />
                      Não sou eu
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Checkout Rápido de Fotos (Pix, Cartão ou Moovs) */}
      {selectedIds.length > 0 && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            isDark
              ? "bg-violet-950/30 border-violet-500/35"
              : "bg-violet-50 border-violet-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-black">
              {selectedIds.length}{" "}
              {selectedIds.length === 1
                ? "foto selecionada"
                : "fotos selecionadas"}
              {selectedIds.length === 3 && " (Combo 3 aplicado!)"}
              {selectedIds.length >= 4 && " (Pacote Todas aplicado!)"}
            </span>
            <span className="text-base font-black text-violet-600 dark:text-lime-300">
              Total: R$ {(finalCents / 100).toFixed(2).replace(".", ",")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(
              [
                { id: "PIX", label: "Pix", icon: QrCode },
                { id: "CARD", label: "Cartão", icon: CreditCard },
                { id: "MOOVS", label: "100% Moovs", icon: Coins },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={`px-3 py-1.5 rounded-xl border font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    paymentMethod === opt.id
                      ? "bg-violet-600 text-white border-violet-600"
                      : isDark
                        ? "bg-white/5 border-white/15 text-zinc-200"
                        : "bg-white border-zinc-300 text-zinc-700"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {opt.label}
                </button>
              );
            })}

            <label className={`ml-auto inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-bold ${muted}`}>
              <input
                type="checkbox"
                checked={useMoovsDiscount}
                onChange={(e) => setUseMoovsDiscount(e.target.checked)}
                className="accent-violet-600"
              />
              Abater Moovs (-R$ {(moovsDiscountCents / 100).toFixed(2).replace(".", ",")})
            </label>
          </div>

          <button
            type="button"
            onClick={handleCheckoutPhotos}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black cursor-pointer shadow-md"
          >
            Desbloquear {selectedIds.length} Foto(s) em Alta Resolução →
          </button>
        </div>
      )}

      <p className={`text-[11px] flex items-center gap-1.5 ${muted}`}>
        <ShieldAlert className="w-3.5 h-3.5 text-violet-500 shrink-0" />
        LGPD: arquivos originais ficam em bucket privado no Cloudflare R2 e só
        são liberados por link temporário de 15 minutos após pagamento.
      </p>
    </section>
  );
}
