import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, MapPin } from "lucide-react";
import { EDITORIAL_ARTICLES } from "@/lib/editorial-blog-data";
import { ApprovedAgentBlogSection } from "@/components/ApprovedAgentBlogSection";

export const metadata: Metadata = {
  title: "Guias Editoriais & Blog MOOVA — O que fazer em Brasília e no Brasil",
  description:
    "Roteiros da semana, melhores rooftops, restaurantes com avaliações verificadas, agenda de stand-up, shows e dicas exclusivas da revista digital MOOVA.",
  keywords: [
    "o que fazer em brasília",
    "guias editoriais moova",
    "agenda cultural brasília",
    "melhores restaurantes brasília",
    "shows e stand up brasília",
  ],
  openGraph: {
    title: "Guias Editoriais MOOVA — Revista Digital & Roteiros",
    description:
      "Curadoria local de eventos, shows, teatros, stand-up e gastronomia com links diretos para ingressos e reservas.",
    type: "website",
  },
};

export default function GuiasBlogPage() {
  const [featured, ...others] = EDITORIAL_ARTICLES;
  const tags = Array.from(new Set(EDITORIAL_ARTICLES.map((a) => a.tag)));

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0A0A0C] text-[#141416] dark:text-white">
      {/* Header Editorial */}
      <header className="border-b border-[#E7E5E0] dark:border-white/10 bg-white/80 dark:bg-[#0A0A0C]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-violet-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para MOOVA
          </Link>
          <Link href="/" aria-label="MOOVA">
            <img
              src="/brand/Color.svg"
              alt="MOOVA"
              className="h-8 w-auto dark:hidden"
            />
            <img
              src="/brand/White.svg"
              alt="MOOVA"
              className="hidden dark:block h-8 w-auto"
            />
          </Link>
          <Link
            href="/para-produtores"
            className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline hidden sm:inline"
          >
            Anuncie seu evento →
          </Link>
        </div>
      </header>

      <main className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Título SEO */}
        <section className="space-y-4 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            <BookOpen className="w-4 h-4" />
            Revista Digital MOOVA • Curadoria Local & SEO
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Guias Editoriais & Roteiros da Cidade
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Listas curadas pela nossa equipe com os melhores shows, peças de teatro, stand-up
            comedy, rooftops e restaurantes — com botões diretos para garantir ingresso ou
            reservar mesa usando seus <strong>Moovs</strong>.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-white/5 border border-[#E7E5E0] dark:border-white/10 text-zinc-700 dark:text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </section>

        {/* Artigo em Destaque */}
        {featured && (
          <Link
            href={`/guias/${featured.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 rounded-[2rem] overflow-hidden bg-white dark:bg-[#141418] border border-[#E7E5E0] dark:border-white/10 shadow-sm hover:shadow-xl transition-all"
          >
            <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto overflow-hidden bg-zinc-900">
              <img
                src={featured.coverUrl}
                alt={featured.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    {featured.tag}
                  </span>
                  <span className="text-zinc-500 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {featured.readTime}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black leading-tight group-hover:text-violet-600 transition-colors">
                  {featured.title}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {featured.summary}
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-white/10 text-xs">
                <span className="inline-flex items-center gap-1.5 text-zinc-500 font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-violet-500" />
                  {featured.city}
                </span>
                <span className="inline-flex items-center gap-1.5 font-black text-violet-600 dark:text-violet-400">
                  Ler guia completo <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Artigos aprovados pelo Agente de Conteúdo */}
        <ApprovedAgentBlogSection />

        {/* Grade de Artigos do Blog */}
        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Últimos Guias & Listas Publicadas
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {others.map((article) => (
              <Link
                key={article.id}
                href={`/guias/${article.slug}`}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-[#141418] border border-[#E7E5E0] dark:border-white/10 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden bg-zinc-900">
                  <img
                    src={article.coverUrl}
                    alt={article.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                        {article.tag}
                      </span>
                      <span className="text-zinc-500">{article.readTime}</span>
                    </div>
                    <h3 className="font-extrabold text-lg leading-snug group-hover:text-violet-600 transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-white/10 text-xs">
                    <span className="inline-flex items-center gap-1 text-zinc-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(`${article.publishedAt}T12:00:00`).toLocaleDateString("pt-BR")}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-violet-600 dark:text-violet-400">
                      Ler artigo <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
