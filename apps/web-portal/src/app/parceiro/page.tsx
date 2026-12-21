import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { PartnerDashboardClient } from "@/components/PartnerDashboardClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function PartnerContent() {
  const data = await getHomeData();
  return <PartnerDashboardClient data={data} />;
}

export default function PartnerPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <PartnerContent />
    </Suspense>
  );
}
