import { NextResponse } from "next/server";
import {
  CURATED_NATIONAL_TOURS,
  type NationalTourPoster,
  type TourTicketSource,
} from "@/lib/national-tours-data";

const RSS_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=900&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=900&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=900&auto=format&fit=crop&q=80",
];

function detectSourcePlatform(text: string): TourTicketSource {
  const lower = text.toLowerCase();
  if (lower.includes("ticketmaster")) return "Ticketmaster";
  if (lower.includes("eventim")) return "Eventim";
  if (lower.includes("baladapp")) return "BaladAPP";
  if (lower.includes("ingresse")) return "Ingresse";
  return "Sympla";
}

function stripCdata(raw: string): string {
  return raw
    .replace(/^<!\[CDATA\[/, "")
    .replace(/\]\]>$/, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

async function fetchLiveBrazilToursFromRss(): Promise<NationalTourPoster[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3200);
    const rssUrl =
      "https://news.google.com/rss/search?q=turn%C3%AA+OR+show+Brasil+ingressos+Eventim+OR+Ticketmaster+OR+Sympla&hl=pt-BR&gl=BR&ceid=BR:pt-419";
    const res = await fetch(rssUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "MOOVA-Tour-Radar/1.0" },
    });
    clearTimeout(timeout);
    if (!res.ok) return [];
    const xml = await res.text();

    const items: NationalTourPoster[] = [];
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
    let idx = 0;
    for (const match of itemMatches) {
      if (items.length >= 4) break;
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/);
      if (!titleMatch || !linkMatch) continue;

      const rawTitle = stripCdata(titleMatch[1]);
      const cleanHeadline = rawTitle.split(" - ")[0]?.trim() || rawTitle;
      const sourceName = sourceMatch ? stripCdata(sourceMatch[1]) : "Radar Brasil";
      const platform = detectSourcePlatform(`${rawTitle} ${sourceName}`);

      items.push({
        id: `live-tour-${idx}`,
        kicker: `RADAR WEB • ${sourceName.toUpperCase().slice(0, 18)}`,
        headline: cleanHeadline.slice(0, 56),
        subline: `Descoberto na web • Ingressos via ${platform}`,
        dateLabel: "TURNÊ BRASIL • AGENDA ATIVA",
        venueLabel: "Várias cidades • Brasil",
        cityState: "Brasil",
        image: RSS_FALLBACK_IMAGES[idx % RSS_FALLBACK_IMAGES.length],
        accentClass: "from-violet-700/45 via-black/35 to-[#09090D]",
        tagColor: "text-cyan-300",
        sourcePlatform: platform,
        href: stripCdata(linkMatch[1]),
        isExternal: true,
      });
      idx += 1;
    }
    return items;
  } catch {
    return [];
  }
}

export async function GET() {
  const liveTours = await fetchLiveBrazilToursFromRss();

  // Combina turnês curadas reais do Brasil + descobertas ao vivo da internet
  const combined = [...CURATED_NATIONAL_TOURS, ...liveTours];

  return NextResponse.json({
    ok: true,
    total: combined.length,
    liveDiscoveredCount: liveTours.length,
    tours: combined,
  });
}
