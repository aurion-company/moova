import { Suspense } from "react";
import { getBarEventInfo } from "@/lib/bar-digital-data";
import { BarDigitalClient } from "@/components/BarDigitalClient";

async function BarContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const eventInfo = getBarEventInfo(slug);
  return <BarDigitalClient eventInfo={eventInfo} />;
}

export default function BarDigitalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-lime-300 flex items-center justify-center text-sm font-bold">
          Carregando Bar Digital sem Filas...
        </div>
      }
    >
      <BarContent params={params} />
    </Suspense>
  );
}
