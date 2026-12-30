import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { GenreThemePageClient } from "@/components/GenreThemePageClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";
import { findGenreBySlug, filterEventsByGenre } from "@/lib/genres-data";
import { getServerLang } from "@/lib/server-lang";
import { MoovaLangProvider } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/seo";

const THEME_LABELS: Record<string, string> = {
  "eventos-gratuitos": "Eventos Gratuitos",
  "festas-e-shows": "Festas e Shows",
  "teatro-e-espetaculos": "Teatro e Espetáculos",
  "stand-up-comedy": "Stand-up Comedy",
  "cursos-e-workshops": "Cursos e Workshops",
  "congressos-e-palestras": "Congressos e Palestras",
  esportes: "Esportes",
  "passeios-e-tours": "Passeios e Tours",
  gastronomia: "Gastronomia",
  "saude-e-bem-estar": "Saúde e Bem-estar",
  infantil: "Infantil",
  "religiao-e-espiritualidade": "Religião e Espiritualidade",
  "arte-cultura-e-lazer": "Arte, Cultura e Lazer",
  "games-e-geek": "Games e Geek",
  "moda-e-beleza": "Moda e Beleza",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const genre = findGenreBySlug(slug);
  const label = genre?.label ?? THEME_LABELS[slug];
  if (!label) return { title: "Categoria" };

  const title = `${label} — Ingressos, Agenda e Cashback Moovs`;
  const description = `Descubra os melhores eventos de ${label} com ingressos oficiais, bar antecipado com desconto, estacionamento reservado e cashback Moovs.`;
  return {
    title,
    description,
    alternates: { canonical: `/temas/${slug}` },
    openGraph: {
      url: absoluteUrl(`/temas/${slug}`),
      title,
      description,
    },
  };
}

const KNOWN_FILTER_SLUGS = new Set([
  "eventos-gratuitos",
  "festas-e-shows",
  "teatro-e-espetaculos",
  "stand-up-comedy",
  "cursos-e-workshops",
  "congressos-e-palestras",
  "esportes",
  "passeios-e-tours",
  "gastronomia",
  "saude-e-bem-estar",
  "infantil",
  "religiao-e-espiritualidade",
  "arte-cultura-e-lazer",
  "games-e-geek",
  "moda-e-beleza",
]);

async function ThemeContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, data, lang] = await Promise.all([
    params,
    getHomeData(),
    getServerLang(),
  ]);

  const genre = findGenreBySlug(slug);
  if (genre) {
    const matchingEvents = filterEventsByGenre(data.events, genre);
    return (
      <MoovaLangProvider initialLang={lang}>
        <GenreThemePageClient genre={genre} events={matchingEvents} />
      </MoovaLangProvider>
    );
  }

  if (KNOWN_FILTER_SLUGS.has(slug)) {
    return (
      <MoovaLangProvider initialLang={lang}>
        <HomeClient data={data} initialThemeSlug={slug} initialLang={lang} />
      </MoovaLangProvider>
    );
  }

  notFound();
}

export default function TemaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <ThemeContent params={params} />
    </Suspense>
  );
}
