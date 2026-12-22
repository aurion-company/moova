"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Star,
  UserCheck,
  X,
} from "lucide-react";

export interface ModalReviewItem {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified?: boolean;
  photos?: string[];
  source?: "MOOVA" | "Google" | "TripAdvisor";
}

export interface ExternalReviewLinks {
  google?: string;
  tripadvisor?: string;
  foursquare?: string;
}

interface PlaceReviewsModalProps {
  open: boolean;
  onClose: () => void;
  placeName: string;
  cityLabel: string;
  ratingAvg: number;
  ratingCount: number;
  reviews: ModalReviewItem[];
  externalLinks?: ExternalReviewLinks;
  isDark?: boolean;
  onAddReview?: (review: {
    rating: number;
    comment: string;
    photos: string[];
  }) => void;
}

export function PlaceReviewsModal({
  open,
  onClose,
  placeName,
  cityLabel,
  ratingAvg,
  ratingCount,
  reviews,
  externalLinks,
  isDark = true,
  onAddReview,
}: PlaceReviewsModalProps) {
  const [starFilter, setStarFilter] = useState<number | "ALL">("ALL");
  const [onlyWithPhotos, setOnlyWithPhotos] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState<string | null>(null);

  // Form de nova avaliação com foto
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [newPhotos, setNewPhotos] = useState<string[]>([]);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (zoomPhoto) setZoomPhoto(null);
        else onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, zoomPhoto]);

  const query = encodeURIComponent(`${placeName} ${cityLabel}`);
  const googleUrl =
    externalLinks?.google ||
    `https://www.google.com/maps/search/?api=1&query=${query}`;
  const tripadvisorUrl =
    externalLinks?.tripadvisor ||
    `https://www.tripadvisor.com.br/Search?q=${query}`;
  const foursquareUrl =
    externalLinks?.foursquare ||
    `https://foursquare.com/explore?mode=url&q=${query}`;

  const allReviewPhotos = useMemo(() => {
    const imgs: { url: string; author: string; rating: number }[] = [];
    for (const r of reviews) {
      for (const p of r.photos ?? []) {
        imgs.push({ url: p, author: r.userName, rating: r.rating });
      }
    }
    return imgs;
  }, [reviews]);

  const starCounts = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const bucket = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[bucket] += 1;
    }
    return counts;
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (starFilter !== "ALL" && Math.round(r.rating) !== starFilter) {
        return false;
      }
      if (onlyWithPhotos && (!r.photos || r.photos.length === 0)) {
        return false;
      }
      return true;
    });
  }, [reviews, starFilter, onlyWithPhotos]);

  function handlePhotoFile(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files)
      .slice(0, 3)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setNewPhotos((prev) => [...prev.slice(0, 2), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;
    onAddReview?.({
      rating: newRating,
      comment: newComment.trim(),
      photos: newPhotos,
    });
    setNewComment("");
    setNewPhotos([]);
    setSubmittedNotice("Avaliação publicada com sucesso!");
    setTimeout(() => setSubmittedNotice(null), 2600);
  }

  const surface = isDark
    ? "bg-[#121217] text-[#FAFAFC] border-white/15"
    : "bg-white text-[#141416] border-zinc-200";
  const subCard = isDark
    ? "bg-[#191922] border-white/10"
    : "bg-[#FAF9F6] border-zinc-200";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl p-5 sm:p-7 space-y-6 ${surface}`}
          >
            {/* CABEÇALHO */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                  Avaliações &amp; Fotos da Comunidade
                </p>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                  {placeName}
                </h2>
                <p className={`text-xs ${muted}`}>{cityLabel}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar avaliações"
                className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                  isDark
                    ? "bg-white/5 border-white/15 hover:bg-white/15 text-white"
                    : "bg-zinc-100 border-zinc-200 hover:bg-zinc-200 text-zinc-900"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* RESUMO DE NOTA + BARRAS POR ESTRELA */}
            <div className={`rounded-2xl border p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center ${subCard}`}>
              <div className="sm:col-span-4 text-center sm:border-r sm:pr-4 border-white/10 space-y-1">
                <div className="text-4xl sm:text-5xl font-black tracking-tight text-amber-400">
                  {ratingAvg.toFixed(1)}
                </div>
                <div className="flex items-center justify-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        n <= Math.round(ratingAvg)
                          ? "text-amber-400 fill-amber-400"
                          : "text-zinc-500"
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-xs font-semibold ${muted}`}>
                  {ratingCount} avaliações totais
                </p>
              </div>

              <div className="sm:col-span-8 space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = starCounts[star] ?? 0;
                  const pct =
                    reviews.length > 0
                      ? Math.round((count / reviews.length) * 100)
                      : 0;
                  const isActive = starFilter === star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setStarFilter(isActive ? "ALL" : star)
                      }
                      className={`w-full flex items-center gap-2.5 text-xs group cursor-pointer rounded-lg px-2 py-0.5 transition-colors ${
                        isActive
                          ? "bg-amber-400/15"
                          : "hover:bg-white/5"
                      }`}
                    >
                      <span className="w-8 font-bold text-left inline-flex items-center gap-0.5">
                        {star}
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      </span>
                      <div
                        className={`flex-1 h-2 rounded-full overflow-hidden ${
                          isDark ? "bg-white/10" : "bg-zinc-200"
                        }`}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className={`w-8 text-right font-semibold ${muted}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* LINKS EXTERNOS: GOOGLE, TRIPADVISOR E OUTROS */}
            <div className="space-y-2">
              <p className={`text-[11px] font-black uppercase tracking-wider ${muted}`}>
                Avaliar ou conferir em outras plataformas
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all hover:border-blue-400 ${subCard}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-white text-blue-600 font-black text-xs flex items-center justify-center shadow-xs">
                      G
                    </span>
                    Google Avaliações
                  </span>
                  <ExternalLink className={`w-3.5 h-3.5 ${muted}`} />
                </a>

                <a
                  href={tripadvisorUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all hover:border-emerald-400 ${subCard}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-zinc-950 font-black text-[10px] flex items-center justify-center">
                      TA
                    </span>
                    TripAdvisor
                  </span>
                  <ExternalLink className={`w-3.5 h-3.5 ${muted}`} />
                </a>

                <a
                  href={foursquareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all hover:border-pink-400 ${subCard}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-600 text-white font-black text-[10px] flex items-center justify-center">
                      4S
                    </span>
                    Foursquare / Outros
                  </span>
                  <ExternalLink className={`w-3.5 h-3.5 ${muted}`} />
                </a>
              </div>
            </div>

            {/* FOTOS ENVIADAS PELOS CLIENTES */}
            {allReviewPhotos.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black inline-flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-fuchsia-400" />
                    Fotos enviadas por frequentadores ({allReviewPhotos.length})
                  </p>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {allReviewPhotos.map((item, idx) => (
                    <button
                      key={`${item.url}-${idx}`}
                      type="button"
                      onClick={() => setZoomPhoto(item.url)}
                      className="relative shrink-0 w-24 h-24 rounded-xl overflow-hidden border border-white/15 cursor-pointer group"
                    >
                      <img
                        src={item.url}
                        alt={`Foto de ${item.author}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-bold text-amber-300">
                        ★ {item.rating.toFixed(0)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* FILTROS POR ESTRELAS + COM FOTOS */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStarFilter("ALL")}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                  starFilter === "ALL"
                    ? "bg-amber-400 text-zinc-950 border-amber-400"
                    : isDark
                      ? "bg-white/5 border-white/10 text-zinc-200 hover:border-amber-400/50"
                      : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:border-amber-400"
                }`}
              >
                Todas ({reviews.length})
              </button>
              {[5, 4, 3, 2, 1].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStarFilter(starFilter === s ? "ALL" : s)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    starFilter === s
                      ? "bg-amber-400 text-zinc-950 border-amber-400"
                      : isDark
                        ? "bg-white/5 border-white/10 text-zinc-200 hover:border-amber-400/50"
                        : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:border-amber-400"
                  }`}
                >
                  {s}
                  <Star className="w-3 h-3 fill-current" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOnlyWithPhotos((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  onlyWithPhotos
                    ? "bg-violet-600 text-white border-violet-500"
                    : isDark
                      ? "bg-white/5 border-white/10 text-zinc-200 hover:border-violet-400"
                      : "bg-zinc-100 border-zinc-200 text-zinc-700 hover:border-violet-500"
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Com fotos ({allReviewPhotos.length})
              </button>
            </div>

            {/* ENVIAR NOVA AVALIAÇÃO COM FOTO */}
            {onAddReview && (
              <form
                onSubmit={handleSubmit}
                className={`rounded-2xl border p-4 space-y-3 ${subCard}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold inline-flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-violet-500" />
                    Escrever avaliação como <strong>Ana Clara Silva</strong>
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setNewRating(n)}
                        className="p-0.5 cursor-pointer"
                        aria-label={`Nota ${n}`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            n <= newRating
                              ? "text-amber-400 fill-amber-400"
                              : "text-zinc-500"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Conte como foi o som, atendimento, bebidas ou acesso..."
                    className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none focus:border-violet-500 ${
                      isDark
                        ? "bg-[#121217] border-white/15 text-white placeholder:text-zinc-500"
                        : "bg-white border-zinc-300 text-zinc-900"
                    }`}
                  />
                  <label
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                      isDark
                        ? "bg-white/5 border-white/15 hover:bg-white/10 text-zinc-200"
                        : "bg-white border-zinc-300 hover:bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5 text-fuchsia-400" />
                    Foto
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoFile}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-black cursor-pointer shrink-0"
                  >
                    Publicar
                  </button>
                </div>

                {newPhotos.length > 0 && (
                  <div className="flex items-center gap-2">
                    {newPhotos.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt="Preview"
                        className="w-12 h-12 rounded-lg object-cover border border-white/20"
                      />
                    ))}
                  </div>
                )}

                {submittedNotice && (
                  <p className="text-xs font-bold text-emerald-400">
                    {submittedNotice}
                  </p>
                )}
              </form>
            )}

            {/* LISTA DE AVALIAÇÕES FILTRADAS */}
            <div className="space-y-3">
              {filteredReviews.length === 0 ? (
                <div className={`rounded-2xl border p-6 text-center text-xs ${subCard} ${muted}`}>
                  Nenhuma avaliação encontrada com este filtro. Tente selecionar
                  outra quantidade de estrelas.
                </div>
              ) : (
                filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className={`rounded-2xl border p-4 space-y-2 ${subCard}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-violet-600/20 text-violet-400 font-black text-xs flex items-center justify-center">
                          {rev.userName.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-xs font-bold leading-none">
                            {rev.userName}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            {rev.verified && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-400">
                                <CheckCircle2 className="w-3 h-3" />
                                Check-in Verificado
                              </span>
                            )}
                            {rev.source && (
                              <span className={`text-[10px] ${muted}`}>
                                • Via {rev.source}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400 text-xs font-black">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < Math.round(rev.rating)
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-600"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isDark ? "text-zinc-300" : "text-zinc-700"
                      }`}
                    >
                      {rev.comment}
                    </p>

                    {rev.photos && rev.photos.length > 0 && (
                      <div className="flex gap-2 pt-1">
                        {rev.photos.map((photoUrl, pIdx) => (
                          <button
                            key={`${photoUrl}-${pIdx}`}
                            type="button"
                            onClick={() => setZoomPhoto(photoUrl)}
                            className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 cursor-pointer"
                          >
                            <img
                              src={photoUrl}
                              alt="Foto da avaliação"
                              className="w-full h-full object-cover hover:scale-110 transition-transform"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>

          {/* ZOOM DE FOTO DA AVALIAÇÃO */}
          {zoomPhoto && (
            <div
              onClick={() => setZoomPhoto(null)}
              className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4"
            >
              <button
                type="button"
                onClick={() => setZoomPhoto(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={zoomPhoto}
                alt="Foto ampliada da avaliação"
                className="max-h-[85vh] max-w-full rounded-2xl object-contain"
              />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
