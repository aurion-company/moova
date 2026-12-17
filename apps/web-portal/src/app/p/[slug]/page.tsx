import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getWhiteLabelProducerBySlug,
  WHITE_LABEL_PRODUCERS,
} from "@/lib/b2b-growth-data";
import { WhiteLabelStoreClient } from "@/components/WhiteLabelStoreClient";

async function WhiteLabelStoreContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const producer = getWhiteLabelProducerBySlug(slug);

  if (!producer) {
    notFound();
  }

  return (
    <WhiteLabelStoreClient
      producer={producer}
      allProducers={WHITE_LABEL_PRODUCERS}
    />
  );
}

export default function WhiteLabelStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#08080B] text-white flex items-center justify-center text-sm font-bold text-violet-400">
          Carregando vitrine do produtor...
        </div>
      }
    >
      <WhiteLabelStoreContent params={params} />
    </Suspense>
  );
}
