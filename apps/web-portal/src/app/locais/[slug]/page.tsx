import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findPlaceHouseBySlug } from "@/lib/places-data";
import { PlaceShowcaseClient } from "@/components/PlaceShowcaseClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";
import { absoluteUrl } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const house = findPlaceHouseBySlug(slug);
  if (!house) return { title: "Local não encontrado" };

  const title = `${house.name} — Ingressos, Bar & Programação`;
  const description = `Confira a agenda completa de ${house.name}, ingressos oficiais com cashback Moovs, mapa de estacionamento e bar antecipado.`;
  return {
    title,
    description,
    alternates: { canonical: `/locais/${house.slug}` },
    openGraph: {
      url: absoluteUrl(`/locais/${house.slug}`),
      title,
      description,
    },
  };
}

async function LocalDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const house = findPlaceHouseBySlug(slug);
  if (!house) notFound();
  return <PlaceShowcaseClient house={house} />;
}

export default function LocalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <LocalDetailContent params={params} />
    </Suspense>
  );
}
