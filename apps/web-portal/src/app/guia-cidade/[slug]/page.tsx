import { Suspense } from "react";
import type { Metadata } from "next";
import { CityPlaceDetailClient } from "@/components/CityPlaceDetailClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";
import { absoluteUrl } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const label = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const title = `${label} — Guia MOOVA da Cidade`;
  const description = `Descubra ${label} com avaliações verificadas, ingressos e dicas curadas no Guia MOOVA.`;
  return {
    title,
    description,
    alternates: { canonical: `/guia-cidade/${slug}` },
    openGraph: {
      url: absoluteUrl(`/guia-cidade/${slug}`),
      title,
      description,
    },
  };
}

async function CityPlaceContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CityPlaceDetailClient slug={slug} />;
}

export default function CityPlaceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <CityPlaceContent params={params} />
    </Suspense>
  );
}
