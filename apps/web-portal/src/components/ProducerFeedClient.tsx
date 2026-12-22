"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BadgeCheck,
  Camera,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import {
  addFeedComment,
  createProducerPost,
  incrementFeedShare,
  loadProducerFeed,
  toggleFeedLike,
  type FeedPostCategory,
  type ProducerFeedPost,
} from "@/lib/producer-feed-store";

const CATEGORIES: ("Tudo" | FeedPostCategory)[] = [
  "Tudo",
  "Virada de Lote",
  "Line-up",
  "Bastidores",
  "Aftermovie",
  "Promoção",
];

export function ProducerFeedClient() {
  const [isDark, setIsDark] = useState(false);
  const [posts, setPosts] = useState<ProducerFeedPost[]>([]);
  const [activeCategory, setActiveCategory] = useState<"Tudo" | FeedPostCategory>(
    "Tudo"
  );
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Modal de publicação exclusiva para Produtores Verificados
  const [composerOpen, setComposerOpen] = useState(false);
  const [producerName, setProducerName] = useState("BSB Pulse Entretenimento");
  const [producerHandle, setProducerHandle] = useState("@bsbpulse.oficial");
  const [postCity, setPostCity] = useState("Brasília - DF");
  const [postCategory, setPostCategory] =
    useState<FeedPostCategory>("Line-up");
  const [postCaption, setPostCaption] = useState("");
  const [postMediaUrl, setPostMediaUrl] = useState("");
  const [postEventTitle, setPostEventTitle] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      setIsDark(
        saved === "dark" ||
          document.documentElement.classList.contains("dark")
      );
    } catch {
      setIsDark(document.documentElement.classList.contains("dark"));
    }
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<"light" | "dark">).detail;
      setIsDark(detail === "dark");
    };
    window.addEventListener("moova-theme-change", onTheme);

    const sync = () => setPosts(loadProducerFeed());
    sync();
    window.addEventListener("moova-feed-change", sync);
    return () => {
      window.removeEventListener("moova-theme-change", onTheme);
      window.removeEventListener("moova-feed-change", sync);
    };
  }, []);

  const filteredPosts = useMemo(() => {
    if (activeCategory === "Tudo") return posts;
    return posts.filter((p) => p.category === activeCategory);
  }, [posts, activeCategory]);

  function handleLike(postId: string) {
    setPosts(toggleFeedLike(postId));
  }

  function handleCommentSubmit(e: React.FormEvent, postId: string) {
    e.preventDefault();
    const text = commentDrafts[postId] ?? "";
    if (!text.trim()) return;
    setPosts(addFeedComment(postId, "Ana Clara Silva", text));
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    setOpenCommentsId(postId);
  }

  function handleShare(post: ProducerFeedPost) {
    setPosts(incrementFeedShare(post.id));
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/feed#${post.id}`
        : "";
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setShareToast(`Link do post de ${post.producerName} copiado!`);
    setTimeout(() => setShareToast(null), 2400);
  }

  function handleUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPostMediaUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handlePublishProducerPost(e: React.FormEvent) {
    e.preventDefault();
    if (!postCaption.trim()) return;
    setPosts(
      createProducerPost({
        producerName,
        producerHandle,
        city: postCity,
        category: postCategory,
        caption: postCaption,
        mediaUrl: postMediaUrl,
        eventTitle: postEventTitle || undefined,
        eventSlug: postEventTitle ? "eclipse-techno-setor-de-clubes" : undefined,
      })
    );
    setPostCaption("");
    setPostMediaUrl("");
    setPostEventTitle("");
    setComposerOpen(false);
    setShareToast("Publicação de Produtor Verificado no ar!");
    setTimeout(() => setShareToast(null), 2600);
  }

  const cardSurface = isDark
    ? "bg-[#131318] border-white/10"
    : "bg-white border-[#E7E5E0] shadow-sm";
  const muted = isDark ? "text-zinc-400" : "text-zinc-500";

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${
        isDark
          ? "bg-[#09090C] text-[#FAFAFC]"
          : "bg-[#FAF9F6] text-[#141416]"
      }`}
    >
      {/* Toast de compartilhamento / publicação */}
      <AnimatePresence>
        {shareToast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-zinc-950 text-white border border-violet-500/40 shadow-2xl text-xs font-bold"
          >
            {shareToast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* COLUNA CENTRAL: FEED DOS PRODUTORES (8 COLS) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cabeçalho da Mini Rede Social */}
          <div className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${cardSurface}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 text-[10px] font-black uppercase tracking-widest">
                  <Sparkles className="w-3 h-3" /> MOOVA Feed • Ao Vivo
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  Novidades direto dos Produtores
                </h1>
                <p className={`text-xs mt-0.5 ${muted}`}>
                  Apenas produtores e casas verificadas podem postar. Curta,
                  comente e compartilhe com sua galera!
                </p>
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="px-4 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Postar (Produtor)
              </button>
            </div>

            {/* Filtros de Categoria */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      active
                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white"
                        : isDark
                          ? "bg-white/5 border-white/10 text-zinc-300 hover:border-violet-400"
                          : "bg-[#FAF9F6] border-zinc-200 text-zinc-700 hover:border-violet-500"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* LISTA DE POSTS */}
          <div className="space-y-6">
            {filteredPosts.map((post) => {
              const commentsOpen =
                openCommentsId === post.id || post.comments.length > 0;
              return (
                <motion.article
                  key={post.id}
                  id={post.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-3xl border overflow-hidden ${cardSurface}`}
                >
                  {/* Topo do Post (Produtor Verificado) */}
                  <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={post.producerAvatar}
                        alt={post.producerName}
                        className="w-11 h-11 rounded-full object-cover border-2 border-violet-500 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="font-black text-sm truncate">
                            {post.producerName}
                          </h2>
                          <BadgeCheck className="w-4 h-4 text-violet-500 shrink-0" />
                        </div>
                        <p className={`text-[11px] flex items-center gap-1.5 ${muted}`}>
                          <span>{post.producerHandle}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5">
                            <MapPin className="w-3 h-3" />
                            {post.city}
                          </span>
                          <span>•</span>
                          <span>{post.createdAtLabel}</span>
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-black uppercase tracking-wider">
                      {post.category}
                    </span>
                  </div>

                  {/* Legenda */}
                  <div className="px-4 sm:px-5 pb-3.5">
                    <p
                      className={`text-sm leading-relaxed ${
                        isDark ? "text-zinc-200" : "text-zinc-800"
                      }`}
                    >
                      {post.caption}
                    </p>
                  </div>

                  {/* Mídia do Post */}
                  <div className="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
                    <img
                      src={post.mediaUrl}
                      alt={post.producerName}
                      className="w-full h-full object-cover"
                    />
                    {post.eventTitle && post.eventSlug && (
                      <Link
                        href={`/eventos/${post.eventSlug}`}
                        className="absolute bottom-3 left-3 right-3 sm:right-auto inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/20 text-white hover:bg-violet-700 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-bold truncate">
                          <Ticket className="w-4 h-4 text-lime-300 shrink-0" />
                          <span className="truncate">{post.eventTitle}</span>
                        </span>
                        <span className="text-[11px] font-black text-lime-300 shrink-0">
                          Ingressos →
                        </span>
                      </Link>
                    )}
                  </div>

                  {/* Barra de Ações (Like, Comentar, Compartilhar) */}
                  <div
                    className={`px-4 sm:px-5 py-3 flex items-center justify-between border-b ${
                      isDark ? "border-white/10" : "border-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() => handleLike(post.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors ${
                          post.likedByMe
                            ? "text-rose-500"
                            : isDark
                              ? "text-zinc-300 hover:text-rose-400"
                              : "text-zinc-700 hover:text-rose-500"
                        }`}
                      >
                        <Heart
                          className={`w-5 h-5 ${
                            post.likedByMe ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                        <span>{post.likesCount}</span>
                      </motion.button>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenCommentsId(
                            openCommentsId === post.id ? null : post.id
                          )
                        }
                        className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors ${
                          isDark
                            ? "text-zinc-300 hover:text-violet-400"
                            : "text-zinc-700 hover:text-violet-600"
                        }`}
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span>{post.comments.length}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShare(post)}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors ${
                          isDark
                            ? "text-zinc-300 hover:text-emerald-400"
                            : "text-zinc-700 hover:text-emerald-600"
                        }`}
                      >
                        <Share2 className="w-5 h-5" />
                        <span>{post.sharesCount}</span>
                      </button>
                    </div>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Olha essa novidade de ${post.producerName} na MOOVA: ${post.caption}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setPosts(incrementFeedShare(post.id))}
                      className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Enviar no WhatsApp ↗
                    </a>
                  </div>

                  {/* Comentários + Input para Comentar */}
                  {commentsOpen && (
                    <div className="p-4 sm:p-5 space-y-3">
                      {post.comments.length > 0 && (
                        <div className="space-y-2">
                          {post.comments.map((c) => (
                            <div
                              key={c.id}
                              className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                                isDark ? "bg-white/5" : "bg-[#FAF9F6]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold">{c.userName}</span>
                                <span className={`text-[10px] ${muted}`}>
                                  {c.createdAtLabel}
                                </span>
                              </div>
                              <p
                                className={`mt-0.5 ${
                                  isDark ? "text-zinc-300" : "text-zinc-700"
                                }`}
                              >
                                {c.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => handleCommentSubmit(e, post.id)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={commentDrafts[post.id] ?? ""}
                          onChange={(e) =>
                            setCommentDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder="Escreva um comentário como Ana Clara..."
                          className={`flex-1 px-3.5 py-2 rounded-full border text-xs outline-none focus:border-violet-500 ${
                            isDark
                              ? "bg-[#09090C] border-white/15 text-white placeholder:text-zinc-500"
                              : "bg-[#FAF9F6] border-zinc-200 text-zinc-900"
                          }`}
                        />
                        <button
                          type="submit"
                          className="w-9 h-9 rounded-full bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center cursor-pointer shrink-0"
                          aria-label="Enviar comentário"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </form>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* SIDEBAR DIREITA (4 COLS): REGRA PRODUTORES + DESTAQUES */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className={`rounded-3xl border p-6 space-y-3 ${cardSurface}`}>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-black uppercase tracking-wider">
              <Lock className="w-3 h-3" /> Feed Curado • Sem Spam
            </div>
            <h3 className="text-base font-black">
              Apenas Produtores Verificados publicam aqui
            </h3>
            <p className={`text-xs leading-relaxed ${muted}`}>
              Você recebe bastidores, viradas de lote, anúncios de line-up e
              promos relâmpago direto da fonte oficial — e interage curtindo,
              comentando e compartilhando.
            </p>
            <Link
              href="/parceiro"
              className="block w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-center text-xs font-black hover:opacity-90 transition-opacity"
            >
              Sou Produtor • Acessar Painel →
            </Link>
          </div>

          <div className={`rounded-3xl border p-6 space-y-4 ${cardSurface}`}>
            <h3 className="text-sm font-black uppercase tracking-wider text-violet-500">
              Produtores em Alta
            </h3>
            <div className="space-y-3">
              {[
                { name: "BSB Pulse Entretenimento", handle: "@bsbpulse.oficial" },
                { name: "Pontão Eventos", handle: "@pontaoeventos" },
                { name: "Beco Comedy Club", handle: "@becocomedy" },
                { name: "CCBB Cultura Brasília", handle: "@ccbbbrasilia" },
              ].map((prod) => (
                <div
                  key={prod.handle}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate inline-flex items-center gap-1">
                      {prod.name}
                      <BadgeCheck className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                    </p>
                    <p className={`text-[11px] ${muted}`}>{prod.handle}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-black">
                    Oficial
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* MODAL COMPOSITOR EXCLUSIVO PARA PRODUTORES VERIFICADOS */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setComposerOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handlePublishProducerPost}
              className={`w-full max-w-lg rounded-3xl border p-6 space-y-4 shadow-2xl ${
                isDark
                  ? "bg-[#121217] border-white/15 text-white"
                  : "bg-white border-zinc-200 text-zinc-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-violet-500">
                    Acesso Produtor Verificado
                  </p>
                  <h2 className="text-lg font-black">
                    Nova Publicação no Feed MOOVA
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={producerName}
                  onChange={(e) => setProducerName(e.target.value)}
                  placeholder="Nome da Produtora"
                  className={`px-3.5 py-2.5 rounded-xl border outline-none ${
                    isDark
                      ? "bg-[#09090C] border-white/15"
                      : "bg-[#FAF9F6] border-zinc-200"
                  }`}
                />
                <select
                  value={postCategory}
                  onChange={(e) =>
                    setPostCategory(e.target.value as FeedPostCategory)
                  }
                  className={`px-3.5 py-2.5 rounded-xl border outline-none ${
                    isDark
                      ? "bg-[#09090C] border-white/15"
                      : "bg-[#FAF9F6] border-zinc-200"
                  }`}
                >
                  {CATEGORIES.filter((c) => c !== "Tudo").map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={4}
                required
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
                placeholder="Anuncie virada de lote, line-up, bastidores ou promoção relâmpago..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none focus:border-violet-500 ${
                  isDark
                    ? "bg-[#09090C] border-white/15"
                    : "bg-[#FAF9F6] border-zinc-200"
                }`}
              />

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  value={postEventTitle}
                  onChange={(e) => setPostEventTitle(e.target.value)}
                  placeholder="Vincular evento (opcional)"
                  className={`flex-1 px-3.5 py-2.5 rounded-xl border outline-none ${
                    isDark
                      ? "bg-[#09090C] border-white/15"
                      : "bg-[#FAF9F6] border-zinc-200"
                  }`}
                />
                <label className="px-3.5 py-2.5 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-500 dark:text-violet-300 font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Camera className="w-4 h-4" />
                  Foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadImage}
                    className="hidden"
                  />
                </label>
              </div>

              {postMediaUrl && (
                <img
                  src={postMediaUrl}
                  alt="Preview"
                  className="w-full h-36 object-cover rounded-2xl border border-white/15"
                />
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xs font-black cursor-pointer shadow-md"
              >
                Publicar no Feed Oficial
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
