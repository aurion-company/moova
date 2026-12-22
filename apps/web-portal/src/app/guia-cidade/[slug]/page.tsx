import { Suspense } from "react";
import { CityPlaceDetailClient } from "@/components/CityPlaceDetailClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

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
