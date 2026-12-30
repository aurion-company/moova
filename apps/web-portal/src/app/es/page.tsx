import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { MoovaLangProvider } from "@/lib/i18n";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function EsHomeContent() {
  const data = await getHomeData();
  return (
    <MoovaLangProvider initialLang="es">
      <HomeClient data={data} initialLang="es" />
    </MoovaLangProvider>
  );
}

export default function EsHomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <EsHomeContent />
    </Suspense>
  );
}
