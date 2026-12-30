import { NextResponse } from "next/server";
import { getHomeData } from "@/lib/home-data";

export async function GET(req: Request) {
  const apiKey = req.headers.get("x-api-key") ?? "sandbox_public";
  const url = new URL(req.url);
  const category = url.searchParams.get("category")?.toLowerCase();
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 20)));

  const home = await getHomeData();
  let events = home.events;
  if (category) {
    events = events.filter((e) => e.category.toLowerCase().includes(category));
  }

  return NextResponse.json(
    {
      object: "list",
      apiVersion: "2026-12-v1",
      authenticatedWith: apiKey.startsWith("mv_") ? "ORG_API_KEY" : "SANDBOX_READONLY",
      count: Math.min(events.length, limit),
      data: events.slice(0, limit).map((e) => ({
        id: e.id,
        slug: e.slug,
        title: e.title,
        category: e.category,
        venueName: e.venueName,
        neighborhood: e.neighborhood,
        startAt: e.startAt,
        minPriceCents: e.minPriceCents,
        coverImageUrl: e.coverImageUrl,
        checkoutUrl: `https://moovatickets.com.br/eventos/${e.slug}`,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        "X-Moova-Api-Version": "v1",
      },
    }
  );
}
