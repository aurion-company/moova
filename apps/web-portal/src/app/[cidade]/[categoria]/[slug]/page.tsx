import { Suspense } from "react";
import type { Metadata } from "next";
import { CityPlaceDetailClient } from "@/components/CityPlaceDetailClient";
import { VenueDetailClient } from "@/components/VenueDetailClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";
import { PILLAR_META, SEED_CITY_PLACES } from "@/lib/content-agent-store";
import { getVenueDetailBySlug } from "@/lib/detail-data";

const CATEGORY_LABEL_MAP: Record<string, string> = {
  clb: "Cultura, Lazer e Bem-estar",
  cultura: "Cultura, Lazer e Bem-estar",
  gastro: "Gastronomia",
  gastronomia: "Gastronomia",
  hosp: "Hospedagem",
  hospedagem: "Hospedagem",
  tur: "Turismo",
  turismo: "Turismo",
};

function formatSlugTitle(raw: string): string {
  return raw
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cidade: string; categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { cidade, categoria, slug } = await params;
  const seedMatch = SEED_CITY_PLACES.find((p) => p.slug === slug);

  const cityName = seedMatch?.cityName ?? formatSlugTitle(cidade);
  const categoryLabel =
    (seedMatch ? PILLAR_META[seedMatch.pillar].label : null) ??
    CATEGORY_LABEL_MAP[categoria.toLowerCase()] ??
    formatSlugTitle(categoria);
  const placeName = seedMatch?.name ?? formatSlugTitle(slug);

  const title =
    seedMatch?.seoTitle ?? `${placeName} — ${categoryLabel} em ${cityName} | Guia MOOVA`;
  const description =
    seedMatch?.seoDescription ??
    `Confira endereço completo, WhatsApp, horários, fotos, mapa e avaliações de ${placeName} (${categoryLabel}) em ${cityName}.`;
  const keywords = seedMatch?.seoKeywords ?? [
    placeName,
    categoryLabel,
    cityName,
    "Guia MOOVA",
  ];

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      type: "article",
      images: seedMatch?.coverImageUrl ? [{ url: seedMatch.coverImageUrl }] : undefined,
    },
  };
}

async function CitySeoPlaceContent({
  params,
}: {
  params: Promise<{ cidade: string; categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const normalizedCat = categoria.toLowerCase();
  if (normalizedCat === "gastro" || normalizedCat === "gastronomia") {
    const registeredVenue = await getVenueDetailBySlug(slug);
    if (registeredVenue) {
      return <VenueDetailClient venue={registeredVenue} />;
    }
  }
  return <CityPlaceDetailClient slug={slug} />;
}

export default function CitySeoPlacePage({
  params,
}: {
  params: Promise<{ cidade: string; categoria: string; slug: string }>;
}) {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <CitySeoPlaceContent params={params} />
    </Suspense>
  );
}
