import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";

async function HomeContent() {
  const data = await getHomeData();
  return <HomeClient data={data} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center">
          <div className="animate-pulse text-sm font-bold tracking-widest uppercase text-violet-400">
            Carregando MOOVA...
          </div>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
