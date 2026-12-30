import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { getServerLang } from "@/lib/server-lang";
import { MoovaLangProvider } from "@/lib/i18n";
import { PartnerDashboardClient } from "@/components/PartnerDashboardClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function PartnerContent() {
  const [data, lang] = await Promise.all([getHomeData(), getServerLang()]);
  return (
    <MoovaLangProvider initialLang={lang}>
      <PartnerDashboardClient data={data} />
    </MoovaLangProvider>
  );
}

export default function PartnerPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <PartnerContent />
    </Suspense>
  );
}
