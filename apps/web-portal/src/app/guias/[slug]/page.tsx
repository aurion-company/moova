import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Utensils,
} from "lucide-react";
import {
  EDITORIAL_ARTICLES,
  getEditorialArticleBySlug,
} from "@/lib/editorial-blog-data";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function GuideArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getEditorialArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const related = EDITORIAL_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    image: article.coverUrl,
    datePublished: article.publishedAt,
    author: {
      "@type": "Organization",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: "MOOVA Tickets",
    },
    keywords: article.keywords.join(", "),
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0A0A0C] text-[#141416] dark:text-white">
      {/* JSON-LD Structured Data para SEO Google Rich Results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Bar */}
      <header className="border-b border-[#E7E5E0] dark:border-white/10 bg-white/85 dark:bg-[#0A0A0C]/85 backdrop-blur-md sticky top-0 z-40">
        <div className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/guias"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-violet-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Todos os Guias MOOVA
          </Link>
          <Link href="/" aria-label="MOOVA">
            <img src="/brand/Color.svg" alt="MOOVA" className="h-8 w-auto dark:hidden" />
            <img src="/brand/White.svg" alt="MOOVA" className="hidden dark:block h-8 w-auto" />
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline hidden sm:inline"
          >
            Explorar Ingressos →
          </Link>
        </div>
      </header>

      <article className="w-full lg:w-[75%] max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Breadcrumb SEO */}
        <nav aria-label="Breadcrumb" className="text-xs text-zinc-500 flex items-center gap-2">
          <Link href="/" className="hover:text-violet-600">
            Home
          </Link>
          <span>/</span>
          <Link href="/guias" className="hover:text-violet-600">
            Guias MOOVA
          </Link>
          <span>/</span>
          <span className="text-zinc-800 dark:text-zinc-300 font-semibold truncate">
            {article.title}
          </span>
        </nav>

        {/* Cabeçalho do Artigo */}
        <header className="space-y-4">
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            {article.tag}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
            {article.title}
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {article.summary}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 pt-2 border-t border-zinc-200 dark:border-white/10">
            <span className="font-bold text-zinc-800 dark:text-zinc-200">{article.author}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-violet-500" />
              {article.city}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(`${article.publishedAt}T12:00:00`).toLocaleDateString("pt-BR")}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime}
            </span>
          </div>
        </header>

        {/* Capa */}
        <div className="aspect-[16/9] rounded-[2rem] overflow-hidden border border-[#E7E5E0] dark:border-white/10 shadow-lg bg-zinc-900">
          <img
            src={article.coverUrl}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Corpo Editorial */}
        <div className="space-y-8">
          {article.sections.map((section) => (
            <section key={section.heading} className="space-y-3.5">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed"
                >
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2 rounded-2xl bg-white dark:bg-[#141418] border border-[#E7E5E0] dark:border-white/10 p-5 text-sm text-zinc-700 dark:text-zinc-200">
                  {section.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-violet-600 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Cards de Conversão Direta (Compra / Reserva) */}
        {article.linkedCtas.length > 0 && (
          <section className="rounded-3xl bg-[#141416] text-white p-6 sm:p-8 space-y-5 border border-white/10">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-400">
                Reserve ou Garanta Agora
              </p>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                Experiências citadas neste guia
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {article.linkedCtas.map((cta) => (
                <Link
                  key={cta.title}
                  href={cta.href}
                  className="group rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-violet-300">
                      {cta.type === "EVENTO" ? (
                        <Ticket className="w-3.5 h-3.5" />
                      ) : (
                        <Utensils className="w-3.5 h-3.5" />
                      )}
                      {cta.type}
                    </span>
                    <p className="font-bold text-base text-white group-hover:text-amber-300 transition-colors">
                      {cta.title}
                    </p>
                    <p className="text-xs text-zinc-400">{cta.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <span className="font-bold text-emerald-400">{cta.badge}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-white">
                      Acessar <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Tags SEO */}
        <div className="flex flex-wrap gap-2 pt-2">
          {article.keywords.map((kw) => (
            <span
              key={kw}
              className="px-3 py-1 rounded-full text-[11px] font-semibold bg-zinc-200/70 dark:bg-white/5 text-zinc-600 dark:text-zinc-400"
            >
              #{kw}
            </span>
          ))}
        </div>

        {/* Artigos Relacionados */}
        <section className="pt-8 border-t border-[#E7E5E0] dark:border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-black">Continue lendo na Revista MOOVA</h3>
            <Link
              href="/guias"
              className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline"
            >
              Ver todos os artigos →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/guias/${item.slug}`}
                className="group rounded-2xl overflow-hidden bg-white dark:bg-[#141418] border border-[#E7E5E0] dark:border-white/10 hover:shadow-lg transition-all flex flex-col"
              >
                <div className="aspect-[16/9] overflow-hidden bg-zinc-900">
                  <img
                    src={item.coverUrl}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                    {item.tag}
                  </p>
                  <p className="font-bold text-sm leading-snug group-hover:text-violet-600 transition-colors">
                    {item.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

export default function GuiaArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <GuideArticleContent params={params} />
    </Suspense>
  );
}
