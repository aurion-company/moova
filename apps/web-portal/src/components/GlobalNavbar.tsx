"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import type {
  ActiveUserDTO,
  HomeEventDTO,
  HomeGuideDTO,
  HomeVenueDTO,
} from "@/lib/home-data";
import { EDITORIAL_ARTICLES } from "@/lib/editorial-blog-data";

// Rotas onde HomeClient já renderiza a Navbar própria (com filtros da Home)
const HOME_OWNED_PREFIXES = ["/pt", "/us", "/es"];

const HOME_FILTER_TEMA_PATHS = new Set([
  "/temas/eventos-gratuitos",
  "/temas/festas-e-shows",
  "/temas/teatro-e-espetaculos",
  "/temas/stand-up-comedy",
  "/temas/cursos-e-workshops",
  "/temas/congressos-e-palestras",
  "/temas/esportes",
  "/temas/passeios-e-tours",
  "/temas/gastronomia",
  "/temas/saude-e-bem-estar",
  "/temas/infantil",
  "/temas/religiao-e-espiritualidade",
  "/temas/arte-cultura-e-lazer",
  "/temas/games-e-geek",
  "/temas/moda-e-beleza",
]);

// Rotas de sistemas/painéis/auth/white-label que não usam a Navbar B2C
const SYSTEM_OR_AUTH_PREFIXES = [
  "/admin",
  "/mestre",
  "/parceiro",
  "/portaria",
  "/promoter",
  "/totem",
  "/kds",
  "/p/",
  "/bar/",
  "/login",
  "/cadastro",
  "/recuperar-senha",
];

// Páginas com fundo escuro nativo
const DARK_NATIVE_PREFIXES = ["/wallet", "/conta", "/sorteios"];

const FALLBACK_USER: ActiveUserDTO = {
  id: "seed-user-ana",
  name: "Ana Clara Silva",
  email: "ana.clara@moova.app",
  passTier: "PASS_MONTHLY",
  moovsBalanceCents: 2500,
};

const FALLBACK_EVENTS: HomeEventDTO[] = [
  {
    id: "nav-ev-1",
    title: "ECLIPSE // Open Air Techno",
    slug: "eclipse-techno-setor-de-clubes",
    description: null,
    category: "Eletrônica",
    venueName: "Orla Club — Setor de Clubes Sul",
    neighborhood: "Setor de Clubes Sul",
    startAt: "2026-12-24T22:00:00-03:00",
    coverImageUrl: "/events/eclipse.jpg",
    coverVideoUrl: null,
    minPriceCents: 10000,
    batchBadge: "1º Lote",
    cashbackPercent: 5,
    goingAvatars: [],
  },
  {
    id: "nav-ev-2",
    title: "Afonso Padilha — Como Nossos Pais",
    slug: "afonso-padilha-como-nossos-pais",
    description: null,
    category: "Stand-up",
    venueName: "Teatro Royal Tulip",
    neighborhood: "SHTN",
    startAt: "2026-12-26T20:00:00-03:00",
    coverImageUrl: "/events/afonso-padilha.jpg",
    coverVideoUrl: null,
    minPriceCents: 6000,
    batchBadge: "Lote Promocional",
    cashbackPercent: 3,
    goingAvatars: [],
  },
];

const FALLBACK_VENUES: HomeVenueDTO[] = [
  {
    id: "nav-v-1",
    name: "Casa Cerrado Cozinha Contemporânea",
    slug: "casa-cerrado-contemporaneo-asa-sul",
    cuisineType: "Contemporânea",
    priceRange: 3,
    neighborhood: "Asa Sul",
    coverImageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    tags: [],
    avgRating: 4.9,
    verifiedReviewsCount: 142,
    acceptsMoovsDiscount: true,
    maxMoovsDiscountCents: 3000,
    benefitTitle: "Welcome Drink Moova Pass",
  },
];

const FALLBACK_GUIDES: HomeGuideDTO[] = EDITORIAL_ARTICLES.slice(0, 3).map(
  (g) => ({
    id: g.id,
    title: g.title,
    slug: g.slug,
    summary: g.summary,
    coverUrl: g.coverUrl,
    tag: g.tag,
    readTime: g.readTime,
  })
);

export function GlobalNavbar() {
  const pathname = usePathname() || "";
  const router = useRouter();
  const [globalTheme, setGlobalTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "dark" || saved === "light") {
        setGlobalTheme(saved);
      }
    } catch {
      // WebView restrito
    }
    function onThemeChange(e: Event) {
      const next = (e as CustomEvent<"light" | "dark">).detail;
      if (next === "light" || next === "dark") {
        setGlobalTheme(next);
      }
    }
    window.addEventListener("moova-theme-change", onThemeChange);
    return () => window.removeEventListener("moova-theme-change", onThemeChange);
  }, []);

  // Normaliza prefixo de idioma (/us, /es, /pt) para verificar a rota real corretamente
  const normalizedPath =
    pathname.replace(/^\/(pt|us|es)(?=\/|$)/, "") || "/";

  const isHomeOwned =
    normalizedPath === "/" || HOME_FILTER_TEMA_PATHS.has(normalizedPath);

  const isHiddenSystem = SYSTEM_OR_AUTH_PREFIXES.some(
    (p) =>
      normalizedPath === p ||
      normalizedPath.startsWith(`${p}/`) ||
      normalizedPath.startsWith(p)
  );

  if (isHomeOwned || isHiddenSystem) {
    return null;
  }

  const isDarkPage =
    globalTheme === "dark" ||
    DARK_NATIVE_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    );

  return (
    <Navbar
      isEditorial={!isDarkPage}
      activeUser={FALLBACK_USER}
      events={FALLBACK_EVENTS}
      venues={FALLBACK_VENUES}
      guides={FALLBACK_GUIDES}
      onSelectCategory={() => router.push("/")}
    />
  );
}
