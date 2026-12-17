export type BarCategory =
  | "Cervejas"
  | "Drinks"
  | "Combos"
  | "Sem Álcool"
  | "Comidas";

export const BAR_CATEGORIES: readonly ("Todos" | BarCategory)[] = [
  "Todos",
  "Cervejas",
  "Drinks",
  "Combos",
  "Sem Álcool",
  "Comidas",
] as const;

export interface BarMenuItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: BarCategory;
  priceCents: number;
  stockQty: number;
  available: boolean;
  badge?: string;
  pickupStation: string;
}

export interface BarEventInfo {
  slug: string;
  eventName: string;
  venueName: string;
  neighborhood: string;
  cashlessBalanceCents: number;
  moovsBalanceCents: number;
  avgPickupMinutes: number;
}

export const DEFAULT_BAR_MENU: BarMenuItem[] = [
  {
    id: "bar-heineken-ln",
    sku: "CRV-001",
    name: "Heineken Long Neck 330ml",
    description: "Estupidamente gelada, servida aberta no balcão expresso.",
    category: "Cervejas",
    priceCents: 1800,
    stockQty: 320,
    available: true,
    badge: "Mais pedido",
    pickupStation: "Bar Pista Central",
  },
  {
    id: "bar-corona-ln",
    sku: "CRV-002",
    name: "Corona Extra 330ml + Limão",
    description: "Long neck gelada com fatia de limão tahiti fresco.",
    category: "Cervejas",
    priceCents: 2000,
    stockQty: 185,
    available: true,
    pickupStation: "Bar Pista Central",
  },
  {
    id: "bar-spaten-lata",
    sku: "CRV-003",
    name: "Spaten Puro Malte Lata 350ml",
    description: "Puro malte estilo Munich Helles, leve e refrescante.",
    category: "Cervejas",
    priceCents: 1400,
    stockQty: 260,
    available: true,
    pickupStation: "Bar Pista Central",
  },
  {
    id: "bar-chopp-ipa",
    sku: "CRV-004",
    name: "Chopp IPA Artesanal 400ml",
    description: "Notas cítricas de maracujá e lúpulo americano, tirado na hora.",
    category: "Cervejas",
    priceCents: 2200,
    stockQty: 95,
    available: true,
    badge: "Artesanal",
    pickupStation: "Tap House BSB",
  },
  {
    id: "bar-gin-tonica",
    sku: "DRK-001",
    name: "Gin Tônica Tanqueray Clássico",
    description: "Gin Tanqueray, tônica premium, limão siciliano e alecrim.",
    category: "Drinks",
    priceCents: 3400,
    stockQty: 140,
    available: true,
    badge: "Favorito",
    pickupStation: "Bar Mixologia",
  },
  {
    id: "bar-moscow-mule",
    sku: "DRK-002",
    name: "Moscow Mule com Espuma de Gengibre",
    description: "Vodka importada, xarope artesanal de gengibre, limão e espuma cítrica.",
    category: "Drinks",
    priceCents: 3600,
    stockQty: 88,
    available: true,
    pickupStation: "Bar Mixologia",
  },
  {
    id: "bar-redbull-vodka",
    sku: "DRK-003",
    name: "Vodka Absolut + Red Bull Tropical",
    description: "Dose dupla de Absolut com lata de Red Bull Tropical e gelo cristal.",
    category: "Drinks",
    priceCents: 3800,
    stockQty: 112,
    available: true,
    badge: "Energia",
    pickupStation: "Bar Mixologia",
  },
  {
    id: "bar-caipiroska-siciliano",
    sku: "DRK-004",
    name: "Caipiroska de Limão Siciliano",
    description: "Vodka premium macerada com limão siciliano e açúcar demerara.",
    category: "Drinks",
    priceCents: 2800,
    stockQty: 74,
    available: true,
    pickupStation: "Bar Mixologia",
  },
  {
    id: "bar-combo-balde-heineken",
    sku: "CMB-001",
    name: "Balde 6x Heineken Long Neck",
    description: "Balde térmico com gelo + 6 Heineken 330ml. Ideal para o squad.",
    category: "Combos",
    priceCents: 9600,
    stockQty: 45,
    available: true,
    badge: "Economize R$ 12",
    pickupStation: "Bar Pista Central",
  },
  {
    id: "bar-combo-esquenta-gin",
    sku: "CMB-002",
    name: "Combo Duplo 2x Gin Tônica + Água",
    description: "Dois Gin Tônica Tanqueray + 1 água mineral 500ml sem fila.",
    category: "Combos",
    priceCents: 6800,
    stockQty: 38,
    available: true,
    badge: "Combo Squad",
    pickupStation: "Bar Mixologia",
  },
  {
    id: "bar-combo-camarote-absolut",
    sku: "CMB-003",
    name: "Combo Garrafa Absolut 1L + 5 Red Bull",
    description: "Garrafa lacrada com balde de gelo, copos e 5 energéticos à escolha.",
    category: "Combos",
    priceCents: 39000,
    stockQty: 14,
    available: true,
    badge: "Camarote VIP",
    pickupStation: "Bar VIP / Backstage",
  },
  {
    id: "bar-agua-sem-gas",
    sku: "NAL-001",
    name: "Água Mineral Sem Gás 500ml",
    description: "Hidratação rápida e gelada para manter o ritmo da noite.",
    category: "Sem Álcool",
    priceCents: 800,
    stockQty: 500,
    available: true,
    pickupStation: "Todos os Bares",
  },
  {
    id: "bar-redbull-lata",
    sku: "NAL-002",
    name: "Red Bull Energy Drink 250ml",
    description: "Lata 250ml nas versões Tradicional, Sugar Free ou Tropical.",
    category: "Sem Álcool",
    priceCents: 1800,
    stockQty: 210,
    available: true,
    pickupStation: "Todos os Bares",
  },
  {
    id: "bar-heineken-zero",
    sku: "NAL-003",
    name: "Heineken 0.0 Long Neck 330ml",
    description: "Todo o sabor da Heineken com 0.0% de álcool.",
    category: "Sem Álcool",
    priceCents: 1600,
    stockQty: 64,
    available: true,
    badge: "Zero Álcool",
    pickupStation: "Bar Pista Central",
  },
  {
    id: "bar-smash-burger",
    sku: "CMD-001",
    name: "Smash Burger Duplo Bacon",
    description: "Dois blends 90g, queijo cheddar derretido, bacon crocante e molho da casa no brioche.",
    category: "Comidas",
    priceCents: 3600,
    stockQty: 62,
    available: true,
    badge: "Sai em 5 min",
    pickupStation: "Food Park — Box 02",
  },
  {
    id: "bar-batata-cheddar",
    sku: "CMD-002",
    name: "Batata Frita com Cheddar & Bacon",
    description: "Porção crocante individual com creme de cheddar quente e farofa de bacon.",
    category: "Comidas",
    priceCents: 2800,
    stockQty: 78,
    available: true,
    pickupStation: "Food Park — Box 02",
  },
  {
    id: "bar-hotdog-prensado",
    sku: "CMD-003",
    name: "Hot Dog Prensado Artesanal",
    description: "Salsicha frankfurt, purê cremoso, vinagrete, queijo maçaricado e batata palha.",
    category: "Comidas",
    priceCents: 2400,
    stockQty: 54,
    available: true,
    pickupStation: "Food Park — Box 01",
  },
];

const BAR_EVENTS_BY_SLUG: Record<string, BarEventInfo> = {
  "eclipse-open-air-bsb": {
    slug: "eclipse-open-air-bsb",
    eventName: "ECLIPSE Open Air — Edição Brasília",
    venueName: "Orla Clube do Lago",
    neighborhood: "Setor de Clubes Sul",
    cashlessBalanceCents: 18500,
    moovsBalanceCents: 4500,
    avgPickupMinutes: 2,
  },
  "baile-da-capital-vol-4": {
    slug: "baile-da-capital-vol-4",
    eventName: "Baile da Capital Vol. 4",
    venueName: "Complexo Na Praia",
    neighborhood: "Setor de Clubes Norte",
    cashlessBalanceCents: 12000,
    moovsBalanceCents: 3200,
    avgPickupMinutes: 3,
  },
};

export function getBarEventInfo(slug: string): BarEventInfo {
  const known = BAR_EVENTS_BY_SLUG[slug];
  if (known) return known;

  const formattedName = slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return {
    slug,
    eventName: formattedName || "Evento Moova Ao Vivo",
    venueName: "Arena Moova Brasília",
    neighborhood: "Plano Piloto, DF",
    cashlessBalanceCents: 15000,
    moovsBalanceCents: 4500,
    avgPickupMinutes: 2,
  };
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
