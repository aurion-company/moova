import { Suspense } from "react";
import { getBarEventInfo } from "@/lib/bar-digital-data";
import { KdsBoardClient } from "@/components/KdsBoardClient";

async function KdsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const eventInfo = getBarEventInfo(slug);
  return <KdsBoardClient eventInfo={eventInfo} />;
}

export default function KdsBoardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-amber-400 flex items-center justify-center text-sm font-bold">
          Carregando KDS — Fila de Cozinha &amp; Bar ao Vivo...
        </div>
      }
    >
      <KdsContent params={params} />
    </Suspense>
  );
}
