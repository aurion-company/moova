"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  X,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import {
  HELP_CATEGORIES,
  HELP_ARTICLES,
  type HelpArticle,
} from "@/lib/help-center-data";

export default function AjudaPage() {
  const [query, setQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [helpfulVote, setHelpfulVote] = useState<"YES" | "NO" | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return HELP_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(normalizedQuery) ||
        a.body.some((p) => p.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const featuredArticles = useMemo(
    () => HELP_ARTICLES.filter((a) => a.featured),
    []
  );

  function openArticle(article: HelpArticle) {
    setSelectedArticle(article);
    setHelpfulVote(null);
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-24">
      {/* Header Central de Suporte (estilo Guichê Web / Intercom Dark) */}
      <header className="sticky top-0 z-40 h-16 bg-[#0F0F12]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Link href="/" className="shrink-0">
              <img
                src="/brand/White.svg"
                alt="MOOVA"
                className="h-6 w-auto object-contain"
              />
            </Link>
            <span className="h-4 w-px bg-white/15 hidden sm:inline-block" />
            <span className="text-xs sm:text-sm font-bold text-zinc-200">
              Central de Suporte ao Cliente
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-zinc-400">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Site</span>
            </Link>
            <Link
              href="/contato"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <span>Contato</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 space-y-8">
        {/* Hero + Busca */}
        <section className="space-y-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Olá 👋, bem-vindo(a) à Central de Suporte ao Cliente.
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">
              Pesquise os artigos aqui ou navegue pelas categorias abaixo.
            </p>
          </div>

          <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-[#111114] border border-white/10 focus-within:border-white/30 transition-colors">
            <Search className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar por artigo por título ou corpo (ex: Pix, 3 cartões, TOTP, Moovs, reembolso)..."
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Resultados da Busca */}
        {normalizedQuery ? (
          <section className="rounded-2xl bg-[#111114] border border-white/10 p-6 space-y-4">
            <h2 className="text-sm font-bold text-zinc-300">
              {searchResults.length}{" "}
              {searchResults.length === 1
                ? "artigo encontrado"
                : "artigos encontrados"}{" "}
              para &ldquo;{query}&rdquo;
            </h2>
            {searchResults.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4">
                Nenhum artigo encontrado. Tente outro termo ou fale conosco pelo WhatsApp no canto inferior direito.
              </p>
            ) : (
              <div className="divide-y divide-white/5">
                {searchResults.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => openArticle(art)}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left text-sm text-zinc-200 hover:text-white cursor-pointer group"
                  >
                    <span className="group-hover:underline">{art.title}</span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Artigos em Destaque (2 colunas) */}
            <section className="rounded-2xl bg-[#111114] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold text-white">
                Artigos em Destaque
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                {featuredArticles.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => openArticle(art)}
                    className="py-2.5 flex items-center justify-between gap-4 text-left text-xs sm:text-sm text-zinc-200 hover:text-white cursor-pointer group border-b border-white/[0.04]"
                  >
                    <span className="group-hover:underline leading-snug">
                      {art.title}
                    </span>
                    <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0" />
                  </button>
                ))}
              </div>
            </section>

            {/* Grid 2 Colunas de Categorias */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {HELP_CATEGORIES.map((cat) => {
                const catArticles = HELP_ARTICLES.filter(
                  (a) => a.categoryId === cat.id
                );
                const isExpanded = Boolean(expandedCategories[cat.id]);
                const visibleArticles = isExpanded
                  ? catArticles
                  : catArticles.slice(0, 5);

                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl bg-[#111114] border border-white/10 p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <h2 className="text-lg font-bold text-white">
                          {cat.title}
                        </h2>
                        {cat.description && (
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            {cat.description}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1">
                        {visibleArticles.map((art) => (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => openArticle(art)}
                            className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-xs sm:text-sm text-zinc-200 hover:text-white cursor-pointer group"
                          >
                            <span className="group-hover:underline leading-snug">
                              {art.title}
                            </span>
                            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-zinc-400">
                      <span>
                        {catArticles.length}{" "}
                        {catArticles.length === 1 ? "artigo" : "artigos"}
                      </span>
                      {catArticles.length > 5 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCategories((prev) => ({
                              ...prev,
                              [cat.id]: !prev[cat.id],
                            }))
                          }
                          className="font-semibold text-zinc-200 hover:text-white cursor-pointer"
                        >
                          {isExpanded ? "Mostrar menos" : "Visualizar tudo"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            catArticles[0] && openArticle(catArticles[0])
                          }
                          className="font-semibold text-zinc-200 hover:text-white cursor-pointer"
                        >
                          Visualizar tudo
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* Modal Leitor de Artigo */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setSelectedArticle(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />
          <article className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#141418] border border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
                  {HELP_CATEGORIES.find(
                    (c) => c.id === selectedArticle.categoryId
                  )?.title ?? "Central de Ajuda"}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                  {selectedArticle.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-2 rounded-full bg-white/5 hover:bg-white/15 cursor-pointer shrink-0"
                aria-label="Fechar artigo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-zinc-300 leading-relaxed">
              {selectedArticle.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {selectedArticle.actionLink && (
              <Link
                href={selectedArticle.actionLink.href}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black transition-colors"
              >
                <span>{selectedArticle.actionLink.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
              <span className="text-zinc-400">Esse artigo foi útil?</span>
              {helpfulVote ? (
                <span className="text-lime-300 font-bold">
                  Obrigado pelo seu feedback!
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHelpfulVote("YES")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> Sim
                  </button>
                  <button
                    type="button"
                    onClick={() => setHelpfulVote("NO")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" /> Não
                  </button>
                </div>
              )}
            </div>
          </article>
        </div>
      )}

      {/* Botão Flutuante WhatsApp (canto inferior direito, igual ao print) */}
      <a
        href="https://wa.me/5561999990000?text=Ol%C3%A1!%20Preciso%20de%20ajuda%20na%20Central%20de%20Suporte%20MOOVA."
        target="_blank"
        rel="noreferrer"
        aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-50 w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-105"
      >
        <MessageCircle className="w-6 h-6 fill-current" />
      </a>
    </div>
  );
}
