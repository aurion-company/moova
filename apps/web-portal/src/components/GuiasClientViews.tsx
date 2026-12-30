"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Ticket,
  Utensils,
} from "lucide-react";
import {
  getEditorialArticleBySlug,
  getLocalizedEditorialArticles,
} from "@/lib/editorial-blog-data";
import { ApprovedAgentBlogSection } from "@/components/ApprovedAgentBlogSection";
import { toIntlLocale, useMoovaLang, type LangCode } from "@/lib/i18n";

const BLOG_UI_I18N: Record<
  LangCode,
  {
    backToMoova: string;
    promoteEvent: string;
    eyebrow: string;
    heading: string;
    leadBefore: string;
    leadAfter: string;
    readFullGuide: string;
    latestHeading: string;
    readArticle: string;
    allGuides: string;
    exploreTickets: string;
    guidesCrumb: string;
    bookOrBuyEyebrow: string;
    mentionedHeading: string;
    eventBadge: string;
    restaurantBadge: string;
    openCta: string;
    keepReading: string;
    viewAllArticles: string;
  }
> = {
  "pt-BR": {
    backToMoova: "Voltar para MOOVA",
    promoteEvent: "Anuncie seu evento →",
    eyebrow: "Revista Digital MOOVA • Curadoria Local & SEO",
    heading: "Guias Editoriais & Roteiros da Cidade",
    leadBefore:
      "Listas curadas pela nossa equipe com os melhores shows, peças de teatro, stand-up comedy, rooftops e restaurantes — com botões diretos para garantir ingresso ou reservar mesa usando seus ",
    leadAfter: ".",
    readFullGuide: "Ler guia completo",
    latestHeading: "Últimos Guias & Listas Publicadas",
    readArticle: "Ler artigo",
    allGuides: "Todos os Guias MOOVA",
    exploreTickets: "Explorar Ingressos →",
    guidesCrumb: "Guias MOOVA",
    bookOrBuyEyebrow: "Reserve ou Garanta Agora",
    mentionedHeading: "Experiências citadas neste guia",
    eventBadge: "EVENTO",
    restaurantBadge: "RESTAURANTE",
    openCta: "Acessar",
    keepReading: "Continue lendo na Revista MOOVA",
    viewAllArticles: "Ver todos os artigos →",
  },
  en: {
    backToMoova: "Back to MOOVA",
    promoteEvent: "Promote your event →",
    eyebrow: "MOOVA Digital Magazine • Local Curation & Guides",
    heading: "Editorial Guides & City Itineraries",
    leadBefore:
      "Curated lists by our editorial team covering the best concerts, theater runs, stand-up comedy, sunset rooftops, and verified dining — with one-tap ticket checkout or table reservations using your ",
    leadAfter: ".",
    readFullGuide: "Read full guide",
    latestHeading: "Latest Published Guides & Lists",
    readArticle: "Read article",
    allGuides: "All MOOVA Guides",
    exploreTickets: "Explore Tickets →",
    guidesCrumb: "MOOVA Guides",
    bookOrBuyEyebrow: "Book or Get Tickets Now",
    mentionedHeading: "Experiences featured in this guide",
    eventBadge: "EVENT",
    restaurantBadge: "RESTAURANT",
    openCta: "Open",
    keepReading: "Keep reading on MOOVA Magazine",
    viewAllArticles: "View all articles →",
  },
  es: {
    backToMoova: "Volver a MOOVA",
    promoteEvent: "Anuncia tu evento →",
    eyebrow: "Revista Digital MOOVA • Curaduría Local y Rutas",
    heading: "Guías Editoriales y Rutas de la Ciudad",
    leadBefore:
      "Listas curadas por nuestro equipo con los mejores conciertos, obras de teatro, stand-up comedy, rooftops y restaurantes verificados — con botones directos para asegurar entradas o reservar mesa usando tus ",
    leadAfter: ".",
    readFullGuide: "Leer guía completa",
    latestHeading: "Últimas Guías y Listas Publicadas",
    readArticle: "Leer artículo",
    allGuides: "Todas las Guías MOOVA",
    exploreTickets: "Explorar Entradas →",
    guidesCrumb: "Guías MOOVA",
    bookOrBuyEyebrow: "Reserva o Compra Ahora",
    mentionedHeading: "Experiencias mencionadas en esta guía",
    eventBadge: "EVENTO",
    restaurantBadge: "RESTAURANTE",
    openCta: "Abrir",
    keepReading: "Sigue leyendo en la Revista MOOVA",
    viewAllArticles: "Ver todos los artículos →",
  },
};

export function GuiasBlogClientView() {
  const lang = useMoovaLang();
  const bt = BLOG_UI_I18N[lang];
  const intlLocale = toIntlLocale(lang);
  const articles = getLocalizedEditorialArticles(lang);
  const [featured, ...others] = articles;
  const tags = Array.from(new Set(articles.map((a) => a.tag)));

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-transparent text-[#141416] dark:text-white">
      <header className="border-b border-[#E7E5E0] dark:border-white/10 bg-white/80 dark:bg-[#0A0A0C]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-violet-600"
          >
            <ArrowLeft className="w-4 h-4" />
            {bt.backToMoova}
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
            {bt.promoteEvent}
          </Link>
        </div>
      </header>

      <main className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 py-10 space-y-12">
        <section className="space-y-4 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            <BookOpen className="w-4 h-4" />
            {bt.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {bt.heading}
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {bt.leadBefore}
            <strong>Moovs</strong>
            {bt.leadAfter}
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
                  {bt.readFullGuide}{" "}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          </Link>
        )}

        <ApprovedAgentBlogSection />

        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            {bt.latestHeading}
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
                      {new Date(`${article.publishedAt}T12:00:00`).toLocaleDateString(
                        intlLocale
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-violet-600 dark:text-violet-400">
                      {bt.readArticle} <ArrowRight className="w-3.5 h-3.5" />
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

export function GuiaArticleClientView({ slug }: { slug: string }) {
  const lang = useMoovaLang();
  const bt = BLOG_UI_I18N[lang];
  const intlLocale = toIntlLocale(lang);
  const article = getEditorialArticleBySlug(slug, lang);

  if (!article) return null;

  const related = getLocalizedEditorialArticles(lang)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-transparent text-[#141416] dark:text-white">
      <header className="border-b border-[#E7E5E0] dark:border-white/10 bg-white/85 dark:bg-[#0A0A0C]/85 backdrop-blur-md sticky top-0 z-40">
        <div className="w-full lg:w-[75%] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/guias"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-violet-600"
          >
            <ArrowLeft className="w-4 h-4" />
            {bt.allGuides}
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
            href="/"
            className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline hidden sm:inline"
          >
            {bt.exploreTickets}
          </Link>
        </div>
      </header>

      <article className="w-full lg:w-[75%] max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-zinc-500 flex items-center gap-2"
        >
          <Link href="/" className="hover:text-violet-600">
            Home
          </Link>
          <span>/</span>
          <Link href="/guias" className="hover:text-violet-600">
            {bt.guidesCrumb}
          </Link>
          <span>/</span>
          <span className="text-zinc-800 dark:text-zinc-300 font-semibold truncate">
            {article.title}
          </span>
        </nav>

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
            <span className="font-bold text-zinc-800 dark:text-zinc-200">
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-violet-500" />
              {article.city}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(`${article.publishedAt}T12:00:00`).toLocaleDateString(
                intlLocale
              )}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime}
            </span>
          </div>
        </header>

        <div className="aspect-[16/9] rounded-[2rem] overflow-hidden border border-[#E7E5E0] dark:border-white/10 shadow-lg bg-zinc-900">
          <img
            src={article.coverUrl}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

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

        {article.linkedCtas.length > 0 && (
          <section className="rounded-3xl bg-[#141416] text-white p-6 sm:p-8 space-y-5 border border-white/10">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-400">
                {bt.bookOrBuyEyebrow}
              </p>
              <h3 className="text-xl sm:text-2xl font-black mt-1">
                {bt.mentionedHeading}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {article.linkedCtas.map((cta) => (
                <Link
                  key={cta.href + cta.title}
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
                      {cta.type === "EVENTO" ? bt.eventBadge : bt.restaurantBadge}
                    </span>
                    <p className="font-bold text-base text-white group-hover:text-amber-300 transition-colors">
                      {cta.title}
                    </p>
                    <p className="text-xs text-zinc-400">{cta.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <span className="font-bold text-emerald-400">{cta.badge}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-white">
                      {bt.openCta} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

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

        <section className="pt-8 border-t border-[#E7E5E0] dark:border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-black">{bt.keepReading}</h3>
            <Link
              href="/guias"
              className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline"
            >
              {bt.viewAllArticles}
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
