import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { GenreThemePageClient } from "@/components/GenreThemePageClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";
import { findGenreBySlug, filterEventsByGenre } from "@/lib/genres-data";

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
  const [{ slug }, data] = await Promise.all([params, getHomeData()]);

  const genre = findGenreBySlug(slug);
  if (genre) {
    const matchingEvents = filterEventsByGenre(data.events, genre);
    return <GenreThemePageClient genre={genre} events={matchingEvents} />;
  }

  if (KNOWN_FILTER_SLUGS.has(slug)) {
    return <HomeClient data={data} initialThemeSlug={slug} />;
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
