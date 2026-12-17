import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import { getHomeData } from "@/lib/home-data";
import { EventCard } from "@/components/EventCard";
import { VenueCard } from "@/components/VenueCard";

const REGION_LABELS: Record<string, string> = {
  "asa-sul": "Asa Sul",
  "asa-norte": "Asa Norte",
  "lago-sul": "Lago Sul & Pontão",
  "setor-de-clubes": "Setor de Clubes",
  sudoeste: "Sudoeste & Noroeste",
};

async function RegionContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const label = REGION_LABELS[slug] ?? "Brasília - DF";
  const data = await getHomeData();

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-zinc-600">
            <MapPin className="w-3.5 h-3.5 text-violet-600" /> {label}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 space-y-10">
        <section className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
            Guia Regional • Brasília - DF
          </p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            O melhor de {label}
          </h1>
          <p className="text-sm text-zinc-600">
            Eventos, festas, teatros e restaurantes verificados perto de {label}.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-black">Eventos em Destaque</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.events.map((ev) => (
              <EventCard key={ev.id} event={ev} isEditorial />
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-black">Onde Comer & Esquenta</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.venues.map((v) => (
              <VenueCard key={v.id} venue={v} isEditorial />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function RegionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm font-bold">
          Carregando região...
        </div>
      }
    >
      <RegionContent params={params} />
    </Suspense>
  );
}
