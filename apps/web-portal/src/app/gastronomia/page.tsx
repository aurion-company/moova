import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { GastronomiaEditorialClient } from "@/components/GastronomiaEditorialClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function GastronomiaContent() {
  const data = await getHomeData();
  return <GastronomiaEditorialClient venues={data.venues} />;
}

export default function GastronomiaPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <GastronomiaContent />
    </Suspense>
  );
}
