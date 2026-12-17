import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getEventDetailBySlug } from "@/lib/detail-data";
import { EventDetailClient } from "@/components/EventDetailClient";

async function EventContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventDetailBySlug(slug);
  if (!event) notFound();
  return <EventDetailClient event={event} />;
}

export default function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center text-sm font-bold text-violet-400">
          Carregando evento...
        </div>
      }
    >
      <EventContent params={params} />
    </Suspense>
  );
}
