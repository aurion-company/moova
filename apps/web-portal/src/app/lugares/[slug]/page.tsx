import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVenueDetailBySlug } from "@/lib/detail-data";
import { VenueDetailClient } from "@/components/VenueDetailClient";
import { absoluteUrl, buildVenueJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const venue = await getVenueDetailBySlug(slug);
  if (!venue) {
    return {
      title: "Local não encontrado",
      robots: { index: false, follow: false },
    };
  }

  const title = `${venue.name} — ${venue.cuisineType} em ${venue.neighborhood ?? "Brasília"}`;
  const description = `Reserve mesa em ${venue.name} (${venue.cuisineType}), confira avaliações verificadas (${venue.avgRating.toFixed(1)}★) e use cashback Moovs na conta.`;

  return {
    title,
    description,
    alternates: { canonical: `/lugares/${venue.slug}` },
    openGraph: {
      type: "website",
      url: absoluteUrl(`/lugares/${venue.slug}`),
      title,
      description,
      images: venue.gallery[0] ? [{ url: absoluteUrl(venue.gallery[0]) }] : undefined,
    },
  };
}

async function VenueContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const venue = await getVenueDetailBySlug(slug);
  if (!venue) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildVenueJsonLd(venue)),
        }}
      />
      <VenueDetailClient venue={venue} />
    </>
  );
}

export default function VenuePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] text-zinc-900 flex items-center justify-center text-sm font-bold">
          Carregando restaurante...
        </div>
      }
    >
      <VenueContent params={params} />
    </Suspense>
  );
}
