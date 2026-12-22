import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function UsHomeContent() {
  const data = await getHomeData();
  return <HomeClient data={data} initialLang="en" />;
}

export default function UsHomePage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <UsHomeContent />
    </Suspense>
  );
}
