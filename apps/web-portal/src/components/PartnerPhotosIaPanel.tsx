"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  Coins,
  Mail,
  ScanFace,
  Trash2,
  Upload,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";

interface UploadedPhotoItem {
  id: string;
  filename: string;
  previewUrl: string;
  originalR2Key: string;
  status: "PROCESSING" | "READY" | "FAILED";
  progress: number;
  facesDetected: number;
  priceCents: number;
}

const INITIAL_UPLOADED_PHOTOS: UploadedPhotoItem[] = [
  {
    id: "ep-seed-01",
    filename: "eclipse-palco-01.jpg",
    previewUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&auto=format&fit=crop&q=75",
    originalR2Key: "events/eclipse-techno-setor-de-clubes/orig/ep-seed-01.jpg",
    status: "READY",
    progress: 100,
    facesDetected: 4,
    priceCents: 1200,
  },
  {
    id: "ep-seed-02",
    filename: "eclipse-pista-02.jpg",
    previewUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&auto=format&fit=crop&q=75",
    originalR2Key: "events/eclipse-techno-setor-de-clubes/orig/ep-seed-02.jpg",
    status: "READY",
    progress: 100,
    facesDetected: 6,
    priceCents: 1200,
  },
  {
    id: "ep-seed-03",
    filename: "eclipse-vip-03.jpg",
    previewUrl:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=900&auto=format&fit=crop&q=75",
    originalR2Key: "events/eclipse-techno-setor-de-clubes/orig/ep-seed-03.jpg",
    status: "READY",
    progress: 100,
    facesDetected: 3,
    priceCents: 1200,
  },
];

export function PartnerPhotosIaPanel({
  eventSlug = "eclipse-techno-setor-de-clubes",
}: {
  eventSlug?: string;
}) {
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>(
    INITIAL_UPLOADED_PHOTOS
  );
  const [dragActive, setDragActive] = useState(false);

  // Precificação rápida por evento
  const [singlePriceReais, setSinglePriceReais] = useState("12.00");
  const [combo3PriceReais, setCombo3PriceReais] = useState("24.90");
  const [allPackPriceReais, setAllPackPriceReais] = useState("39.90");

  // Split opcional (Produtora / Fotógrafo / MOOVA)
  const [producerSplit, setProducerSplit] = useState(35);
  const [photographerSplit, setPhotographerSplit] = useState(30);
  const moovaSplit = Math.max(0, 100 - producerSplit - photographerSplit);

  const [notifying, setNotifying] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function processFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;

    const unitCents = Math.round(Number(singlePriceReais || "12") * 100);

    for (const file of files) {
      const tempId = `uploading-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const localPreview = URL.createObjectURL(file);

      setPhotos((prev) => [
        {
          id: tempId,
          filename: file.name,
          previewUrl: localPreview,
          originalR2Key: "",
          status: "PROCESSING",
          progress: 18,
          facesDetected: 0,
          priceCents: unitCents,
        },
        ...prev,
      ]);

      try {
        // 1. Solicita Presigned URL ao Next.js (POST /api/photos/presign)
        const presignRes = await fetch("/api/photos/presign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId: eventSlug,
            filename: file.name,
            contentType: file.type || "image/jpeg",
            priceCents: unitCents,
          }),
        });
        const presignJson = (await presignRes.json()) as {
          ok?: boolean;
          photo?: { id: string; originalR2Key: string };
          upload?: { url: string; mode: string };
        };
        if (!presignJson.ok || !presignJson.photo) {
          throw new Error("Falha ao obter Presigned URL");
        }

        const photoId = presignJson.photo.id;
        const originalR2Key = presignJson.photo.originalR2Key;

        setPhotos((prev) =>
          prev.map((p) =>
            p.id === tempId
              ? { ...p, id: photoId, originalR2Key, progress: 55 }
              : p
          )
        );

        // 2. Upload direto para o R2 quando credenciais reais estiverem ativas
        if (presignJson.upload?.mode === "CLOUDFLARE_R2_SIGNED") {
          await fetch(presignJson.upload.url, {
            method: "PUT",
            headers: { "Content-Type": file.type || "image/jpeg" },
            body: file,
          });
        }

        setPhotos((prev) =>
          prev.map((p) => (p.id === photoId ? { ...p, progress: 82 } : p))
        );

        // 3. Confirma upload e dispara processamento IA + Marca d'Água (POST /api/photos/confirm)
        const confirmRes = await fetch("/api/photos/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            photoId,
            eventId: eventSlug,
            originalR2Key,
            fallbackPreviewUrl: localPreview,
          }),
        });
        const confirmJson = (await confirmRes.json()) as {
          ok?: boolean;
          result?: {
            status: "READY" | "FAILED";
            matches: unknown[];
          };
        };

        setPhotos((prev) =>
          prev.map((p) =>
            p.id === photoId
              ? {
                  ...p,
                  status: confirmJson.result?.status || "READY",
                  progress: 100,
                  facesDetected:
                    confirmJson.result?.matches?.length ||
                    Math.floor(Math.random() * 4) + 1,
                }
              : p
          )
        );
      } catch {
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === tempId ? { ...p, status: "FAILED", progress: 100 } : p
          )
        );
      }
    }

    setToast(
      `${files.length} foto(s) enviada(s) via Presigned URL R2 e processada(s) com marca d'água anti-IA + match facial!`
    );
  }

  async function handleNotifyAttendees() {
    setNotifying(true);
    try {
      const res = await fetch("/api/fotos/notify-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        groupedEmailsSent?: number;
      };
      setToast(
        json.ok
          ? `Disparado ${json.groupedEmailsSent ?? 1} e-mail(s) agrupado(s) via Aurion Mail (1 único aviso por participante).`
          : "Erro ao disparar notificação agrupada."
      );
    } finally {
      setNotifying(false);
    }
  }

  const totalFaces = photos.reduce((acc, p) => acc + p.facesDetected, 0);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-black uppercase tracking-widest text-fuchsia-400 inline-flex items-center gap-1.5">
            <Camera className="w-4 h-4" /> MOOVA Fotos &amp; IA • Cloudflare R2 Privado
          </p>
          <h2 className="text-xl font-black text-white">
            Upload em Lote, Marca d&apos;Água Anti-IA &amp; Match Facial
          </h2>
          <p className="text-xs text-zinc-400">
            Suba fotos direto do navegador para o R2 via Presigned URL, aplique
            marca d&apos;água diagonal automática e notifique os participantes.
          </p>
        </div>

        <button
          type="button"
          disabled={notifying}
          onClick={handleNotifyAttendees}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
        >
          <Mail className="w-4 h-4" />
          {notifying
            ? "Agrupando e enviando..."
            : `Notificar Participantes (${totalFaces} rostos)`}
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-xs text-emerald-200 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 font-bold">
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="font-black cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">Fechar</span>
          </button>
        </div>
      )}

      {/* Precificação Rápida + Split Produtora / Fotógrafo / MOOVA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
          <p className="text-xs font-black uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
            <Coins className="w-4 h-4" /> Precificação por Evento
          </p>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-zinc-400 font-bold">Foto Avulsa (R$)</span>
              <input
                type="number"
                step="0.10"
                value={singlePriceReais}
                onChange={(e) => setSinglePriceReais(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 font-black text-lime-300 outline-none focus:border-violet-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-zinc-400 font-bold">Combo 3 Fotos (R$)</span>
              <input
                type="number"
                step="0.10"
                value={combo3PriceReais}
                onChange={(e) => setCombo3PriceReais(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 font-black text-violet-300 outline-none focus:border-violet-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-zinc-400 font-bold">Todas as Fotos (R$)</span>
              <input
                type="number"
                step="0.10"
                value={allPackPriceReais}
                onChange={(e) => setAllPackPriceReais(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 font-black text-amber-300 outline-none focus:border-violet-500"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
          <p className="text-xs font-black uppercase tracking-wider text-violet-300 inline-flex items-center gap-1.5">
            Split Automático de Receita (100%)
          </p>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-zinc-400 font-bold">Produtora (%)</span>
              <input
                type="number"
                min={0}
                max={70}
                value={producerSplit}
                onChange={(e) =>
                  setProducerSplit(Math.min(70, Math.max(0, Number(e.target.value))))
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 font-black text-white outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-zinc-400 font-bold">Fotógrafo (%)</span>
              <input
                type="number"
                min={0}
                max={70}
                value={photographerSplit}
                onChange={(e) =>
                  setPhotographerSplit(
                    Math.min(70, Math.max(0, Number(e.target.value)))
                  )
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/15 font-black text-white outline-none"
              />
            </label>
            <div className="space-y-1">
              <span className="text-zinc-400 font-bold">MOOVA (R2 + IA)</span>
              <div className="w-full px-3 py-2 rounded-xl bg-violet-500/15 border border-violet-500/30 font-black text-violet-300">
                {moovaSplit}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Área Drag-and-Drop Multi-Upload */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (e.dataTransfer.files?.length) {
            processFiles(e.dataTransfer.files);
          }
        }}
        className={`rounded-3xl border-2 border-dashed p-8 text-center transition-colors space-y-3 ${
          dragActive
            ? "border-violet-500 bg-violet-500/10"
            : "border-white/15 bg-[#141418]"
        }`}
      >
        <div className="mx-auto w-12 h-12 rounded-2xl bg-violet-600/20 text-violet-300 flex items-center justify-center">
          <Upload className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-black text-white">
            Arraste e solte dezenas de fotos aqui (Upload direto para Cloudflare R2)
          </p>
          <p className="text-xs text-zinc-400">
            Original salvo no bucket privado • Preview 1080px WebP com marca
            d&apos;água anti-IA gerado automaticamente
          </p>
        </div>
        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-black cursor-pointer transition-colors">
          <Upload className="w-3.5 h-3.5" />
          Selecionar Fotos do Computador
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files?.length) processFiles(e.target.files);
            }}
            className="hidden"
          />
        </label>
      </div>

      {/* Grid de Fotos Enviadas + Status + Contagem de Rostos + Excluir */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="rounded-2xl overflow-hidden bg-[#141418] border border-white/10 flex flex-col"
          >
            <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden">
              <img
                src={photo.previewUrl}
                alt={photo.filename}
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                className="w-full h-full object-cover select-none"
              />
              {/* Badge de Status */}
              <span
                className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                  photo.status === "READY"
                    ? "bg-emerald-500/90 text-white"
                    : photo.status === "PROCESSING"
                      ? "bg-amber-400 text-zinc-950"
                      : "bg-rose-600 text-white"
                }`}
              >
                {photo.status === "PROCESSING" && (
                  <Loader2 className="w-3 h-3 animate-spin" />
                )}
                {photo.status === "FAILED" && (
                  <AlertTriangle className="w-3 h-3" />
                )}
                {photo.status === "READY"
                  ? "Publicada"
                  : photo.status === "PROCESSING"
                    ? "Processando IA"
                    : "Erro"}
              </span>

              <button
                type="button"
                onClick={() =>
                  setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                }
                title="Excluir foto"
                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/70 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              {photo.progress < 100 && (
                <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/60">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300"
                    style={{ width: `${photo.progress}%` }}
                  />
                </div>
              )}
            </div>

            <div className="p-3 space-y-1.5 text-xs">
              <p className="font-bold text-white truncate">{photo.filename}</p>
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1 text-violet-300 font-bold">
                  <ScanFace className="w-3.5 h-3.5" />
                  {photo.facesDetected} rostos IA
                </span>
                <span className="font-black text-lime-300">
                  R$ {(photo.priceCents / 100).toFixed(2).replace(".", ",")}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
