import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { MoovaLangProvider } from "@/lib/i18n";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function UsHomeContent() {
  const data = await getHomeData();
  return (
    <MoovaLangProvider initialLang="en">
      <HomeClient data={data} initialLang="en" />
    </MoovaLangProvider>
  );
}

export default function UsHomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <UsHomeContent />
    </Suspense>
  );
}
