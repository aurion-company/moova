import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  isValidLangCode,
  LANG_COOKIE_NAME,
  resolveEntityTranslation,
  toIntlLocale,
  type LangCode,
} from "@moova/i18n";
import { getEventDetailBySlug } from "@/lib/detail-data";
import { EventDetailClient } from "@/components/EventDetailClient";
import { MoovaLangProvider } from "@/lib/i18n";
import { getServerLang } from "@/lib/server-lang";
import {
  absoluteUrl,
  buildEventBreadcrumbJsonLd,
  buildEventFaqJsonLd,
  buildEventJsonLd,
} from "@/lib/seo";

async function readServerLang(): Promise<LangCode> {
  try {
    const store = await cookies();
    const val = store.get(LANG_COOKIE_NAME)?.value;
    if (isValidLangCode(val)) return val;
  } catch {
    // fallback pt-BR
  }
  return "pt-BR";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, lang] = await Promise.all([params, readServerLang()]);
  const rawEvent = await getEventDetailBySlug(slug);
  if (!rawEvent) {
    return {
      title:
        lang === "en"
          ? "Event not found"
          : lang === "es"
            ? "Evento no encontrado"
            : "Evento não encontrado",
      robots: { index: false, follow: false },
    };
  }

  const event = resolveEntityTranslation(rawEvent, lang);
  const intlLocale = toIntlLocale(lang);

  const minPrice =
    event.tiers.length > 0
      ? Math.min(...event.tiers.map((t) => t.priceCents))
      : 0;
  const formattedMin = (minPrice / 100).toLocaleString(intlLocale, {
    style: "currency",
    currency: "BRL",
  });
  const priceText =
    minPrice > 0
      ? lang === "en"
        ? `from ${formattedMin}`
        : lang === "es"
          ? `desde ${formattedMin}`
          : `a partir de ${formattedMin}`
      : lang === "en"
        ? "official tickets"
        : lang === "es"
          ? "entradas oficiales"
          : "ingressos oficiais";

  const dateText = new Date(event.startAt).toLocaleDateString(intlLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const titleSuffix =
    lang === "en"
      ? "Tickets, Pre-sale Bar & Parking"
      : lang === "es"
        ? "Entradas, Bar y Estacionamiento"
        : "Ingressos, Bar e Estacionamento";

  const title = `${event.title} (${dateText}) — ${titleSuffix}`;
  const description =
    lang === "en"
      ? `${event.title} at ${event.venueName} (${event.neighborhood ?? "Brasília"}). Tickets ${priceText} with ${event.cashbackPercent}% Moovs cashback, discounted pre-sale bar menu, and reserved parking map.`
      : lang === "es"
        ? `${event.title} en ${event.venueName} (${event.neighborhood ?? "Brasilia"}). Entradas ${priceText} con ${event.cashbackPercent}% de cashback Moovs, bar anticipado con descuento y estacionamiento reservado.`
        : `${event.title} em ${event.venueName} (${event.neighborhood ?? "Brasília"}). Ingressos ${priceText} com ${event.cashbackPercent}% de cashback Moovs, cardápio do bar com desconto antecipado e reserva no mapa de estacionamento.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/eventos/${event.slug}`,
      languages: {
        "pt-BR": `/eventos/${event.slug}`,
        en: `/us/eventos/${event.slug}`,
        es: `/es/eventos/${event.slug}`,
      },
    },
    openGraph: {
      type: "website",
      url: absoluteUrl(`/eventos/${event.slug}`),
      title,
      description,
      locale: lang === "en" ? "en_US" : lang === "es" ? "es_ES" : "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function EventContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, lang] = await Promise.all([params, getServerLang()]);
  const event = await getEventDetailBySlug(slug);
  if (!event) notFound();

  const jsonLd = [
    buildEventJsonLd(event),
    buildEventBreadcrumbJsonLd(event),
    buildEventFaqJsonLd(event),
  ];

  return (
    <MoovaLangProvider initialLang={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EventDetailClient event={event} />
    </MoovaLangProvider>
  );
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
