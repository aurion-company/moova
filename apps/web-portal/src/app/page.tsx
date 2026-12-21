import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function HomeContent() {
  const data = await getHomeData();
  return <HomeClient data={data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <HomeContent />
    </Suspense>
  );
}
