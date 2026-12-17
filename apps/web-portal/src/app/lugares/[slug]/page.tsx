import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getVenueDetailBySlug } from "@/lib/detail-data";
import { VenueDetailClient } from "@/components/VenueDetailClient";

async function VenueContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const venue = await getVenueDetailBySlug(slug);
  if (!venue) notFound();
  return <VenueDetailClient venue={venue} />;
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
