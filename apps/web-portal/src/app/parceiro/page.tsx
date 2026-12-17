import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { PartnerDashboardClient } from "@/components/PartnerDashboardClient";

async function PartnerContent() {
  const data = await getHomeData();
  return <PartnerDashboardClient data={data} />;
}

export default function PartnerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center text-sm font-bold text-violet-400">
          Carregando Painel do Organizador...
        </div>
      }
    >
      <PartnerContent />
    </Suspense>
  );
}
