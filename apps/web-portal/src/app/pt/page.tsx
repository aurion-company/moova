import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function PtHomeContent() {
  const data = await getHomeData();
  return <HomeClient data={data} initialLang="pt-BR" />;
}

export default function PtHomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <PtHomeContent />
    </Suspense>
  );
}
