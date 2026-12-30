"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BadgeCheck,
  Bookmark,
  Camera,
  Compass,
  Heart,
  LayoutGrid,
  List,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Sparkles,
  Ticket,
  UserCheck,
  UserPlus,
  Wallet,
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
import { useMoovaLang, type LangCode } from "@/lib/i18n";

const FEED_CAT_LABELS: Record<LangCode, Record<string, string>> = {
  "pt-BR": {},
  en: {
    Tudo: "All",
    "Virada de Lote": "Tier Change",
    "Line-up": "Line-up",
    Bastidores: "Backstage",
    Aftermovie: "Aftermovie",
    Promoção: "Promo",
  },
  es: {
    Tudo: "Todo",
    "Virada de Lote": "Cambio de Lote",
    "Line-up": "Line-up",
    Bastidores: "Backstage",
    Aftermovie: "Aftermovie",
    Promoção: "Promoción",
  },
};

const CATEGORIES: ("Tudo" | FeedPostCategory)[] = [
  "Tudo",
  "Virada de Lote",
  "Line-up",
  "Bastidores",
  "Aftermovie",
  "Promoção",
];

export function ProducerFeedClient() {
  const lang = useMoovaLang();
  const [isDark, setIsDark] = useState(false);
  const [posts, setPosts] = useState<ProducerFeedPost[]>([]);
  const [activeCategory, setActiveCategory] = useState<"Tudo" | FeedPostCategory>(
    "Tudo"
  );
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [feedScope, setFeedScope] = useState<"FOR_YOU" | "FOLLOWING">("FOR_YOU");
  const [viewMode, setViewMode] = useState<"TIMELINE" | "MOSAIC">("TIMELINE");
  const [followedHandles, setFollowedHandles] = useState<string[]>([
    "@bsbpulse.oficial",
    "@pontaoeventos",
  ]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [viewedStoryIds, setViewedStoryIds] = useState<string[]>([]);
  const [activeStory, setActiveStory] = useState<ProducerFeedPost | null>(null);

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
    try {
      const savedFollows = window.localStorage.getItem("moova-feed-follows");
      if (savedFollows) setFollowedHandles(JSON.parse(savedFollows));
      const savedBookmarks = window.localStorage.getItem("moova-feed-bookmarks");
      if (savedBookmarks) setSavedPostIds(JSON.parse(savedBookmarks));
      const savedViewedStories = window.localStorage.getItem("moova-feed-viewed-stories");
      if (savedViewedStories) setViewedStoryIds(JSON.parse(savedViewedStories));
    } catch {
      // ignora
    }
    window.addEventListener("moova-feed-change", sync);
    return () => {
      window.removeEventListener("moova-theme-change", onTheme);
      window.removeEventListener("moova-feed-change", sync);
    };
  }, []);

  function openStory(story: ProducerFeedPost) {
    setActiveStory(story);
    setViewedStoryIds((prev) => {
      if (prev.includes(story.id)) return prev;
      const next = [...prev, story.id];
      try {
        window.localStorage.setItem("moova-feed-viewed-stories", JSON.stringify(next));
      } catch {
        // ignora
      }
      return next;
    });
  }

  function toggleFollow(handle: string) {
    setFollowedHandles((prev) => {
      const next = prev.includes(handle)
        ? prev.filter((h) => h !== handle)
        : [...prev, handle];
      try {
        window.localStorage.setItem("moova-feed-follows", JSON.stringify(next));
      } catch {
        // ignora
      }
      return next;
    });
  }

  function toggleSave(postId: string) {
    setSavedPostIds((prev) => {
      const next = prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId];
      try {
        window.localStorage.setItem("moova-feed-bookmarks", JSON.stringify(next));
      } catch {
        // ignora
      }
      return next;
    });
  }

  const filteredPosts = useMemo(() => {
    let base = posts;
    if (feedScope === "FOLLOWING") {
      base = base.filter((p) => followedHandles.includes(p.producerHandle));
    }
    if (activeCategory !== "Tudo") {
      base = base.filter((p) => p.category === activeCategory);
    }
    return base;
  }, [posts, activeCategory, feedScope, followedHandles]);

  const storyPosts = useMemo(() => {
    const seen = new Set<string>();
    return posts.filter((p) => {
      if (seen.has(p.producerHandle)) return false;
      seen.add(p.producerHandle);
      return true;
    });
  }, [posts]);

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
          {/* FAIXA DE STORIES DOS PRODUTORES (ESTILO VIBEHIVE) */}
          {storyPosts.length > 0 && (
            <div className={`rounded-3xl border p-4 ${cardSurface}`}>
              <div className="flex items-center gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {storyPosts.map((st) => {
                  const viewed = viewedStoryIds.includes(st.id);
                  return (
                  <button
                    key={`story-${st.id}`}
                    type="button"
                    onClick={() => openStory(st)}
                    className="group shrink-0 flex flex-col items-center gap-1.5 w-[72px] cursor-pointer"
                  >
                    <div
                      className={`p-[2.5px] rounded-full transition-transform group-hover:scale-105 ${
                        viewed
                          ? isDark
                            ? "bg-zinc-700"
                            : "bg-zinc-300"
                          : "bg-gradient-to-tr from-[#b15edb] via-fuchsia-500 to-[#ebcb7f]"
                      }`}
                    >
                      <div className={`p-[2px] rounded-full ${isDark ? "bg-[#0A0A0C]" : "bg-white"}`}>
                        <img
                          src={st.producerAvatar}
                          alt={st.producerName}
                          className={`w-12 h-12 rounded-full object-cover transition-opacity ${
                            viewed ? "opacity-75" : ""
                          }`}
                        />
                      </div>
                    </div>
                    <span
                      className={`text-[10.5px] font-bold truncate w-full text-center ${
                        viewed ? (isDark ? "text-zinc-500" : "text-zinc-400") : ""
                      }`}
                    >
                      {st.producerName.split(" ")[0]}
                    </span>
                  </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cabeçalho da Mini Rede Social */}
          <div className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${cardSurface}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    isDark
                      ? "bg-[#b15edb]/20 text-[#ebcb7f]"
                      : "bg-[#b15edb]/15 text-[#6b21a8]"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />{" "}
                  {lang === "en"
                    ? "MOOVA Feed • Community"
                    : lang === "es"
                      ? "MOOVA Feed • Comunidad"
                      : "MOOVA Feed • Comunidade"}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight mt-1">
                  {lang === "en"
                    ? "Updates straight from Producers"
                    : lang === "es"
                      ? "Novedades directo de Productores"
                      : "Novidades direto dos Produtores"}
                </h1>
                <p className={`text-xs ${muted}`}>
                  {lang === "en"
                    ? "Only verified producers and venues can post. Like, comment and share with your squad!"
                    : lang === "es"
                      ? "Solo productores y locales verificados pueden publicar. ¡Dale like, comenta y comparte!"
                      : "Apenas produtores e casas verificadas podem postar. Curta, comente e compartilhe com sua galera!"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="shrink-0 self-start sm:self-center px-4 py-2.5 rounded-full bg-gradient-to-r from-[#b15edb] to-[#9239bd] hover:opacity-95 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                {lang === "en"
                  ? "Post (Producer)"
                  : lang === "es"
                    ? "Publicar (Productor)"
                    : "Postar (Produtor)"}
              </button>
            </div>

            {/* Abas Para Você / Seguindo + Alternador Lista / Mosaico */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-current/10">
              <div
                className={`inline-flex items-center gap-1 p-1 rounded-full border ${
                  isDark ? "bg-white/5 border-white/10" : "bg-[#FAF9F6] border-zinc-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setFeedScope("FOR_YOU")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-black cursor-pointer transition-all border border-transparent ${
                    feedScope === "FOR_YOU"
                      ? "bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] shadow-xs"
                      : muted
                  }`}
                >
                  {lang === "en" ? "For You" : lang === "es" ? "Para Ti" : "Para Você"}
                </button>
                <button
                  type="button"
                  onClick={() => setFeedScope("FOLLOWING")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-black cursor-pointer transition-all border border-transparent ${
                    feedScope === "FOLLOWING"
                      ? "bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] shadow-xs"
                      : muted
                  }`}
                >
                  {lang === "en" ? "Following" : lang === "es" ? "Siguiendo" : "Seguindo"} ({followedHandles.length})
                </button>
              </div>

              <div
                className={`inline-flex items-center gap-1 p-1 rounded-full border ${
                  isDark ? "bg-white/5 border-white/10" : "bg-[#FAF9F6] border-zinc-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setViewMode("TIMELINE")}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    viewMode === "TIMELINE"
                      ? isDark
                        ? "bg-white text-zinc-950"
                        : "bg-zinc-900 text-white"
                      : muted
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  {lang === "en" ? "List" : "Lista"}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("MOSAIC")}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    viewMode === "MOSAIC"
                      ? isDark
                        ? "bg-white text-zinc-950"
                        : "bg-zinc-900 text-white"
                      : muted
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  {lang === "en" ? "Grid" : "Mosaico"}
                </button>
              </div>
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
                        ? isDark
                          ? "bg-white text-zinc-950 border-white"
                          : "bg-zinc-900 text-white border-zinc-900"
                        : isDark
                          ? "bg-white/5 border-white/10 text-zinc-300 hover:border-violet-400"
                          : "bg-[#FAF9F6] border-zinc-200 text-zinc-700 hover:border-violet-500"
                    }`}
                  >
                    {FEED_CAT_LABELS[lang]?.[cat] ?? cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* LISTA DE POSTS OU MOSAICO (ESTILO STORYGRID) */}
          {filteredPosts.length === 0 ? (
            <div className={`rounded-3xl border p-10 text-center space-y-2 ${cardSurface}`}>
              <p className="font-bold text-sm">
                {lang === "en"
                  ? "No posts match this filter yet."
                  : lang === "es"
                    ? "Aún no hay publicaciones con este filtro."
                    : "Nenhum post encontrado para este filtro ainda."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setFeedScope("FOR_YOU");
                  setActiveCategory("Tudo");
                }}
                className="text-xs font-black text-[#b15edb] underline cursor-pointer"
              >
                {lang === "en" ? "Show all posts" : "Mostrar todos os posts"}
              </button>
            </div>
          ) : viewMode === "MOSAIC" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredPosts.map((post) => {
                const isFollowing = followedHandles.includes(post.producerHandle);
                const isSaved = savedPostIds.includes(post.id);
                return (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`group relative rounded-3xl overflow-hidden border ${cardSurface}`}
                  >
                    <div
                      onClick={() => setActiveStory(post)}
                      className="relative aspect-[4/5] bg-zinc-900 cursor-pointer"
                    >
                      <img
                        src={post.mediaUrl}
                        alt={post.producerName}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/35" />

                      {/* Topo: Avatar + Seguir */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={post.producerAvatar}
                            alt={post.producerName}
                            className="w-8 h-8 rounded-full object-cover ring-2 ring-[#ebcb7f] shrink-0"
                          />
                          <span className="text-xs font-black text-white truncate drop-shadow">
                            {post.producerName}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFollow(post.producerHandle);
                          }}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black cursor-pointer shrink-0 ${
                            isFollowing
                              ? "bg-white/20 backdrop-blur text-white border border-white/25"
                              : "bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C]"
                          }`}
                        >
                          {isFollowing ? (lang === "en" ? "Following" : "Seguindo") : (lang === "en" ? "Follow" : "Seguir")}
                        </button>
                      </div>

                      {/* Base: Legenda curta + Ações flutuantes */}
                      <div className="absolute bottom-3 left-3 right-3 space-y-2 text-white">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-[#b15edb]/80 text-[9.5px] font-black uppercase">
                          {FEED_CAT_LABELS[lang]?.[post.category] ?? post.category}
                        </span>
                        <p className="text-xs font-semibold line-clamp-2 leading-snug">
                          {post.caption}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-3 text-xs font-bold">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLike(post.id);
                              }}
                              className="inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  post.likedByMe ? "fill-rose-500 text-rose-500" : "text-white"
                                }`}
                              />
                              {post.likesCount}
                            </button>
                            <span className="inline-flex items-center gap-1 opacity-85">
                              <MessageCircle className="w-4 h-4" />
                              {post.comments.length}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSave(post.id);
                            }}
                            className="cursor-pointer"
                            aria-label="Salvar post"
                          >
                            <Bookmark
                              className={`w-4 h-4 ${isSaved ? "fill-[#ebcb7f] text-[#ebcb7f]" : "text-white/85"}`}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
          <div className="space-y-6">
            {filteredPosts.map((post) => {
              const commentsOpen =
                openCommentsId === post.id || post.comments.length > 0;
              const isFollowing = followedHandles.includes(post.producerHandle);
              const isSaved = savedPostIds.includes(post.id);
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

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFollow(post.producerHandle)}
                        className={`px-3 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1 cursor-pointer border transition-colors ${
                          isFollowing
                            ? isDark
                              ? "bg-white/10 border-white/20 text-zinc-200"
                              : "bg-zinc-100 border-zinc-300 text-zinc-800"
                            : "bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] border-transparent text-[#0A0A0C]"
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck className="w-3 h-3" />
                            {lang === "en" ? "Following" : lang === "es" ? "Siguiendo" : "Seguindo"}
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3 h-3" />
                            {lang === "en" ? "Follow" : lang === "es" ? "Seguir" : "Seguir"}
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSave(post.id)}
                        className={`p-1.5 rounded-full cursor-pointer border ${
                          isDark ? "bg-white/5 border-white/10" : "bg-zinc-100 border-zinc-200"
                        }`}
                        aria-label="Salvar post"
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            isSaved
                              ? "fill-[#b15edb] text-[#b15edb]"
                              : isDark
                                ? "text-zinc-300"
                                : "text-zinc-600"
                          }`}
                        />
                      </button>
                    </div>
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
          )}
        </div>

        {/* SIDEBAR DIREITA (4 COLS): REGRA PRODUTORES + DESTAQUES */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className={`rounded-3xl border p-6 space-y-3 ${cardSurface}`}>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                isDark
                  ? "bg-violet-500/20 text-violet-300"
                  : "bg-violet-100 text-violet-800"
              }`}
            >
              <Lock className="w-3 h-3" />{" "}
              {lang === "en"
                ? "Curated Feed • No Spam"
                : lang === "es"
                  ? "Feed Curado • Sin Spam"
                  : "Feed Curado • Sem Spam"}
            </div>
            <h3 className="text-base font-black">
              {lang === "en"
                ? "Only Verified Producers post here"
                : lang === "es"
                  ? "Solo Productores Verificados publican aquí"
                  : "Apenas Produtores Verificados publicam aqui"}
            </h3>
            <p className={`text-xs leading-relaxed ${muted}`}>
              {lang === "en"
                ? "Get backstage updates, tier changes, line-up reveals and flash promos directly from the official source."
                : lang === "es"
                  ? "Recibe backstage, cambios de lote, line-up y promos relámpago directo de la fuente oficial."
                  : "Você recebe bastidores, viradas de lote, anúncios de line-up e promos relâmpago direto da fonte oficial — e interage curtindo, comentando e compartilhando."}
            </p>
            <Link
              href="/parceiro"
              className={`block w-full py-2.5 rounded-xl text-center text-xs font-black hover:opacity-90 transition-opacity ${
                isDark ? "bg-white text-zinc-950" : "bg-zinc-900 text-white"
              }`}
            >
              {lang === "en"
                ? "I'm a Producer • Open Dashboard →"
                : lang === "es"
                  ? "Soy Productor • Ir al Panel →"
                  : "Sou Produtor • Acessar Painel →"}
            </Link>
          </div>

          <div className={`rounded-3xl border p-6 space-y-4 ${cardSurface}`}>
            <h3 className="text-sm font-black uppercase tracking-wider text-violet-500">
              {lang === "en"
                ? "Trending Producers"
                : lang === "es"
                  ? "Productores Destacados"
                  : "Produtores em Alta"}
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
                  <button
                    type="button"
                    onClick={() => toggleFollow(prod.handle)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black cursor-pointer transition-colors ${
                      followedHandles.includes(prod.handle)
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : "bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C]"
                    }`}
                  >
                    {followedHandles.includes(prod.handle)
                      ? lang === "en"
                        ? "Following"
                        : lang === "es"
                          ? "Siguiendo"
                          : "Seguindo"
                      : lang === "en"
                        ? "Follow"
                        : "Seguir"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* MODAL STORY DO PRODUTOR */}
      <AnimatePresence>
        {activeStory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative w-full max-w-sm aspect-[9/15] rounded-3xl overflow-hidden bg-zinc-950 border border-white/20 shadow-2xl flex flex-col justify-between p-5 text-white"
            >
              <img
                src={activeStory.mediaUrl}
                alt={activeStory.producerName}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/90" />

              {/* Barra de Progresso + Header */}
              <div className="relative z-10 space-y-3">
                <div className="h-1 w-full rounded-full bg-white/25 overflow-hidden">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 6, ease: "linear" }}
                    className="h-full bg-gradient-to-r from-[#b15edb] to-[#ebcb7f]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={activeStory.producerAvatar}
                      alt={activeStory.producerName}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-[#ebcb7f]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-black truncate flex items-center gap-1">
                        {activeStory.producerName}
                        <BadgeCheck className="w-3.5 h-3.5 text-[#ebcb7f]" />
                      </p>
                      <p className="text-[10px] text-white/75">{activeStory.createdAtLabel}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveStory(null)}
                    className="p-1.5 rounded-full bg-black/50 hover:bg-black/70 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Base: Legenda + CTA Evento */}
              <div className="relative z-10 space-y-3">
                <p className="text-xs font-semibold leading-relaxed drop-shadow">
                  {activeStory.caption}
                </p>
                {activeStory.eventSlug && (
                  <Link
                    href={`/eventos/${activeStory.eventSlug}`}
                    onClick={() => setActiveStory(null)}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-xl"
                  >
                    <Ticket className="w-4 h-4" />
                    {lang === "en"
                      ? "View Event & Tickets"
                      : lang === "es"
                        ? "Ver Evento y Entradas"
                        : "Ver Evento & Ingressos"}
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DOCK FLUTUANTE MOBILE (GLASSMORPHISM) */}
      <nav
        aria-label="Navegação rápida do Feed"
        className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 px-3 py-2 rounded-full bg-zinc-950/85 backdrop-blur-xl border border-white/15 shadow-2xl flex items-center gap-4 text-white"
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="p-2 rounded-full bg-white/15 text-[#ebcb7f] cursor-pointer"
          aria-label="Feed"
        >
          <Sparkles className="w-4 h-4" />
        </button>
        <Link href="/" className="p-2 rounded-full text-zinc-300 hover:text-white" aria-label="Explorar">
          <Compass className="w-4 h-4" />
        </Link>
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="p-2.5 rounded-full bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] shadow-lg cursor-pointer"
          aria-label="Postar"
        >
          <Plus className="w-4 h-4" />
        </button>
        <Link href="/ingressos" className="p-2 rounded-full text-zinc-300 hover:text-white" aria-label="Ingressos">
          <Ticket className="w-4 h-4" />
        </Link>
        <Link href="/wallet" className="p-2 rounded-full text-zinc-300 hover:text-white" aria-label="Wallet">
          <Wallet className="w-4 h-4" />
        </Link>
      </nav>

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
                      {FEED_CAT_LABELS[lang]?.[cat] ?? cat}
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
