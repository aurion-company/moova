import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { absoluteUrl } from "@/lib/seo";
import { getEditorialArticleBySlug } from "@/lib/editorial-blog-data";
import { getServerLang } from "@/lib/server-lang";
import { MoovaLangProvider } from "@/lib/i18n";
import { GuiaArticleClientView } from "@/components/GuiasClientViews";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, lang] = await Promise.all([params, getServerLang()]);
  const article = getEditorialArticleBySlug(slug, lang);
  if (!article) {
    return {
      title:
        lang === "en"
          ? "Guide not found"
          : lang === "es"
            ? "Guía no encontrada"
            : "Guia não encontrado",
    };
  }

  return {
    title: article.title,
    description: article.summary,
    keywords: article.keywords,
    alternates: {
      canonical: `/guias/${article.slug}`,
      languages: {
        "pt-BR": `/guias/${article.slug}`,
        en: `/us/guias/${article.slug}`,
        es: `/es/guias/${article.slug}`,
      },
    },
    openGraph: {
      type: "article",
      url: absoluteUrl(`/guias/${article.slug}`),
      title: article.title,
      description: article.summary,
      images: [{ url: absoluteUrl(article.coverUrl) }],
    },
  };
}

async function GuideArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, lang] = await Promise.all([params, getServerLang()]);
  const article = getEditorialArticleBySlug(slug, lang);

  if (!article) {
    notFound();
  }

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
    <MoovaLangProvider initialLang={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <GuiaArticleClientView slug={slug} />
    </MoovaLangProvider>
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
