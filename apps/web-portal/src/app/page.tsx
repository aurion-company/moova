import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { getServerLang } from "@/lib/server-lang";
import { MoovaLangProvider } from "@/lib/i18n";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function HomeContent() {
  const [data, lang] = await Promise.all([getHomeData(), getServerLang()]);
  return (
    <MoovaLangProvider initialLang={lang}>
      <HomeClient data={data} initialLang={lang} />
    </MoovaLangProvider>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <HomeContent />
    </Suspense>
  );
}
