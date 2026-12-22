import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function EsHomeContent() {
  const data = await getHomeData();
  return <HomeClient data={data} initialLang="es" />;
}

export default function EsHomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <EsHomeContent />
    </Suspense>
  );
}
