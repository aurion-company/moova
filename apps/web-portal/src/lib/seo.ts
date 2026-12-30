import type { EventDetailDTO, VenueDetailDTO } from "./detail-data";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://moovatickets.com.br";

export const SITE_NAME = "MOOVA";

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean}`;
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "MOOVA Tickets",
    alternateName: "Moova",
    url: SITE_URL,
    logo: absoluteUrl("/brand/Color.svg"),
    sameAs: [
      "https://www.instagram.com/moovatickets",
      "https://www.tiktok.com/@moovatickets",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      availableLanguage: ["Portuguese", "English", "Spanish"],
    },
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MOOVA — Ingressos, Gastronomia & Experiências",
    url: SITE_URL,
    inLanguage: "pt-BR",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildEventJsonLd(event: EventDetailDTO) {
  const prices = event.tiers
    .filter((t) => t.priceCents >= 0)
    .map((t) => t.priceCents / 100);
  const lowPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const highPrice = prices.length > 0 ? Math.max(...prices) : lowPrice;
  const hasStock = event.tiers.some((t) => t.remaining > 0);

  const cat = event.category.toLowerCase();
  const eventType = cat.includes("teatro")
    ? "TheaterEvent"
    : cat.includes("stand")
      ? "ComedyEvent"
      : cat.includes("esport")
        ? "SportsEvent"
        : "MusicEvent";

  const url = absoluteUrl(`/eventos/${event.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": eventType,
    name: event.title,
    description:
      event.description ||
      `Garanta ingressos oficiais para ${event.title} em ${event.venueName} com cashback Moovs, bar antecipado com desconto e estacionamento oficial.`,
    image: [absoluteUrl(event.coverImageUrl)],
    startDate: event.startAt,
    endDate: event.endAt,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url,
    location: {
      "@type": "Place",
      name: event.venueName,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.address,
        addressLocality: event.neighborhood || "Brasília",
        addressRegion: "DF",
        addressCountry: "BR",
      },
    },
    organizer: {
      "@type": "Organization",
      name: "MOOVA Tickets",
      url: SITE_URL,
    },
    performer: event.lineup.map((item) => ({
      "@type": "PerformingGroup",
      name: item.artist,
    })),
    offers: {
      "@type": "AggregateOffer",
      url,
      priceCurrency: "BRL",
      lowPrice: lowPrice.toFixed(2),
      highPrice: highPrice.toFixed(2),
      offerCount: event.tiers.length,
      availability: hasStock
        ? "https://schema.org/InStock"
        : "https://schema.org/SoldOut",
      validFrom: new Date(
        Math.min(Date.now(), new Date(event.startAt).getTime())
      ).toISOString(),
    },
  };
}

export function buildEventBreadcrumbJsonLd(event: EventDetailDTO) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Início",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: event.category,
        item: absoluteUrl("/temas/festas-e-shows"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: event.title,
        item: absoluteUrl(`/eventos/${event.slug}`),
      },
    ],
  };
}

export function buildEventFaqJsonLd(event: EventDetailDTO) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Posso comprar bebidas do bar antecipado com desconto para ${event.title}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sim! Você pode ver todo o cardápio e valores do bar oficial direto na página do evento, comprar com desconto antecipado junto com o ingresso e retirar item por item sem fila usando o QR Code na sua Wallet MOOVA.",
        },
      },
      {
        "@type": "Question",
        name: `O evento ${event.title} possui reserva antecipada de estacionamento no mapa?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "Sim! É possível escolher sua vaga ou bolsão no mapa interativo de estacionamento com tarifa antecipada reduzida, cadastrar a placa do veículo e acessar a cancela com QR Code.",
        },
      },
      {
        "@type": "Question",
        name: "Como funciona a transferência e a segurança do ingresso na MOOVA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Todos os ingressos utilizam QR Code dinâmico TOTP antifraude (renovado a cada 15 segundos) e podem ser transferidos gratuitamente para outra pessoa pela Wallet MOOVA.",
        },
      },
    ],
  };
}

export function buildVenueJsonLd(venue: VenueDetailDTO) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: venue.name,
    url: absoluteUrl(`/lugares/${venue.slug}`),
    servesCuisine: venue.cuisineType,
    priceRange: "$".repeat(Math.max(1, Math.min(4, venue.priceRange))),
    image: venue.gallery.slice(0, 3).map(absoluteUrl),
    address: {
      "@type": "PostalAddress",
      streetAddress: venue.address,
      addressLocality: venue.neighborhood || "Brasília",
      addressRegion: "DF",
      addressCountry: "BR",
    },
    ...(venue.verifiedReviewsCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: venue.avgRating.toFixed(1),
            reviewCount: venue.verifiedReviewsCount,
            bestRating: "5",
            worstRating: "1",
          },
        }
      : {}),
  };
}
