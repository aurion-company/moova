import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getHomeData } from "@/lib/home-data";
import { EDITORIAL_ARTICLES } from "@/lib/editorial-blog-data";
import { GENRE_CATEGORIES } from "@/lib/genres-data";

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1.0, changeFrequency: "hourly" },
  { path: "/gastronomia", priority: 0.9, changeFrequency: "daily" },
  { path: "/guias", priority: 0.85, changeFrequency: "weekly" },
  { path: "/para-produtores", priority: 0.9, changeFrequency: "weekly" },
  { path: "/moova-pass", priority: 0.8, changeFrequency: "weekly" },
  { path: "/fotos", priority: 0.75, changeFrequency: "daily" },
  { path: "/squads", priority: 0.7, changeFrequency: "daily" },
  { path: "/ajuda", priority: 0.6, changeFrequency: "monthly" },
  { path: "/cadastre-seu-negocio", priority: 0.7, changeFrequency: "monthly" },
];

const FEATURED_CITIES = [
  "brasilia",
  "sao-paulo",
  "rio-de-janeiro",
  "belo-horizonte",
  "goiania",
  "curitiba",
  "salvador",
  "fortaleza",
  "recife",
  "porto-alegre",
  "florianopolis",
];

const THEME_SLUGS = [
  "eventos-gratuitos",
  "festas-e-shows",
  "teatro-e-espetaculos",
  "stand-up-comedy",
  "cursos-e-workshops",
  "congressos-e-palestras",
  "esportes",
  "gastronomia",
  "infantil",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  try {
    const home = await getHomeData();

    for (const ev of home.events) {
      entries.push({
        url: `${SITE_URL}/eventos/${ev.slug}`,
        lastModified: now,
        changeFrequency: "hourly",
        priority: 0.95,
      });
    }

    for (const venue of home.venues) {
      entries.push({
        url: `${SITE_URL}/lugares/${venue.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  } catch {
    // Mantém entradas estáticas se houver falha inesperada
  }

  for (const city of FEATURED_CITIES) {
    entries.push({
      url: `${SITE_URL}/cidades/${city}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    });
  }

  for (const slug of THEME_SLUGS) {
    entries.push({
      url: `${SITE_URL}/temas/${slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    });
  }

  for (const genre of GENRE_CATEGORIES) {
    entries.push({
      url: `${SITE_URL}/temas/${genre.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.75,
    });
  }

  for (const article of EDITORIAL_ARTICLES) {
    entries.push({
      url: `${SITE_URL}/guias/${article.slug}`,
      lastModified: new Date(`${article.publishedAt}T12:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  return entries;
}
