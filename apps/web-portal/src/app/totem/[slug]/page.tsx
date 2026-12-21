import { Suspense } from "react";
import { getBarEventInfo } from "@/lib/bar-digital-data";
import { TotemKioskClient } from "@/components/TotemKioskClient";

async function TotemContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const eventInfo = getBarEventInfo(slug);
  return <TotemKioskClient eventInfo={eventInfo} />;
}

export default function TotemKioskPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-lime-400 flex items-center justify-center text-sm font-bold">
          Iniciando Totem de Autoatendimento Moova...
        </div>
      }
    >
      <TotemContent params={params} />
    </Suspense>
  );
}
