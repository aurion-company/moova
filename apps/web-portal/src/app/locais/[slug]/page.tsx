import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findPlaceHouseBySlug } from "@/lib/places-data";
import { PlaceShowcaseClient } from "@/components/PlaceShowcaseClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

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
