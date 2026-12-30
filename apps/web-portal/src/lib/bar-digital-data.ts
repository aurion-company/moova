export type BarCategory =
  | "Cervejas"
  | "Drinks"
  | "Combos"
  | "Sem Álcool"
  | "Comidas";

export const BAR_CATEGORIES: readonly ("Todos" | BarCategory)[] = [
  "Todos",
  "Combos",
  "Cervejas",
  "Drinks",
  "Sem Álcool",
  "Comidas",
] as const;

export interface BarMenuItem {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: BarCategory;
  /** Preço padrão no dia do evento (mantido como priceCents para compatibilidade) */
  priceCents: number;
  /** Preço oficial no balcão do evento */
  onSitePriceCents: number;
  /** Preço promocional antecipado na plataforma */
  presalePriceCents: number;
  /** Percentual de desconto antecipado (ex: 17 = 17% OFF) */
  presaleDiscountPercent: number;
  presaleEnabled: boolean;
  stockQty: number;
  available: boolean;
  isAlcoholic: boolean;
  isCombo: boolean;
  badge?: string;
  pickupStation: string;
  photoUrl: string;
}

export interface BarEventInfo {
  slug: string;
  eventName: string;
  venueName: string;
  neighborhood: string;
  cashlessBalanceCents: number;
  moovsBalanceCents: number;
  avgPickupMinutes: number;
  presaleEndsLabel: string;
  unusedPolicyLabel: string;
}

export interface BarPresaleCartItem {
  menuItemId: string;
  name: string;
  category: BarCategory;
  pickupStation: string;
  photoUrl: string;
  qty: number;
  onSitePriceCents: number;
  presalePriceCents: number;
  discountPercent: number;
}

export interface WalletBarVoucherItem {
  id: string;
  menuItemId: string;
  itemName: string;
  pickupStation: string;
  photoUrl?: string;
  unitPriceCents: number;
  onSitePriceCents: number;
  qtyPurchased: number;
  qtyRedeemed: number;
  transferredTo?: string | null;
}

export interface WalletBarVoucherOrder {
  id: string;
  eventSlug: string;
  eventTitle: string;
  pickupCode: string;
  isPresale: boolean;
  totalCents: number;
  subtotalOnSiteCents: number;
  savingsCents: number;
  unusedPolicy: "CONVERT_MOOVS" | "PIX_REFUND";
  status: "PAID" | "PARTIALLY_REDEEMED" | "REDEEMED" | "REFUNDED";
  createdAt: string;
  items: WalletBarVoucherItem[];
}

export const BAR_WALLET_STORAGE_KEY = "moova_wallet_bar_vouchers_v1";
export const BAR_EVENT_MENU_STORAGE_PREFIX = "moova_bar_menu_";

function makeBarItem(
  base: Omit<
    BarMenuItem,
    "priceCents" | "presaleDiscountPercent" | "presaleEnabled"
  >
): BarMenuItem {
  const discount =
    base.onSitePriceCents > 0
      ? Math.max(
          0,
          Math.round(
            ((base.onSitePriceCents - base.presalePriceCents) /
              base.onSitePriceCents) *
              100
          )
        )
      : 0;
  return {
    ...base,
    priceCents: base.onSitePriceCents,
    presaleDiscountPercent: discount,
    presaleEnabled: base.presalePriceCents < base.onSitePriceCents,
  };
}

export const DEFAULT_BAR_MENU: BarMenuItem[] = [
  makeBarItem({
    id: "bar-combo-balde-heineken",
    sku: "CMB-001",
    name: "Balde 6x Heineken Long Neck",
    description:
      "6 Heineken 330ml estupidamente geladas — retire todas de uma vez ou de 1 em 1 sem fila.",
    category: "Combos",
    onSitePriceCents: 10800,
    presalePriceCents: 8400,
    stockQty: 85,
    available: true,
    isAlcoholic: true,
    isCombo: true,
    badge: "Mais vendido • Retirada parcial",
    pickupStation: "Bar Pista Central",
    photoUrl:
      "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-combo-esquenta-gin",
    sku: "CMB-002",
    name: "Combo Duplo 2x Gin Tônica + Água",
    description:
      "Dois Gin Tônica Tanqueray + 1 água mineral 500ml no balcão expresso.",
    category: "Combos",
    onSitePriceCents: 7600,
    presalePriceCents: 5900,
    stockQty: 60,
    available: true,
    isAlcoholic: true,
    isCombo: true,
    badge: "Combo Squad",
    pickupStation: "Bar Mixologia",
    photoUrl:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-combo-camarote-absolut",
    sku: "CMB-003",
    name: "Combo Garrafa Absolut 1L + 5 Red Bull",
    description:
      "Garrafa lacrada com balde de gelo, copos e 5 energéticos à escolha.",
    category: "Combos",
    onSitePriceCents: 42000,
    presalePriceCents: 33900,
    stockQty: 20,
    available: true,
    isAlcoholic: true,
    isCombo: true,
    badge: "Camarote VIP",
    pickupStation: "Bar VIP / Backstage",
    photoUrl:
      "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-heineken-ln",
    sku: "CRV-001",
    name: "Heineken Long Neck 330ml",
    description: "Estupidamente gelada, servida aberta no balcão expresso.",
    category: "Cervejas",
    onSitePriceCents: 1800,
    presalePriceCents: 1490,
    stockQty: 320,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    badge: "Mais pedido",
    pickupStation: "Bar Pista Central",
    photoUrl:
      "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-corona-ln",
    sku: "CRV-002",
    name: "Corona Extra 330ml + Limão",
    description: "Long neck gelada com fatia de limão tahiti fresco.",
    category: "Cervejas",
    onSitePriceCents: 2000,
    presalePriceCents: 1650,
    stockQty: 185,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    pickupStation: "Bar Pista Central",
    photoUrl:
      "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-spaten-lata",
    sku: "CRV-003",
    name: "Spaten Puro Malte Lata 350ml",
    description: "Puro malte estilo Munich Helles, leve e refrescante.",
    category: "Cervejas",
    onSitePriceCents: 1400,
    presalePriceCents: 1150,
    stockQty: 260,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    pickupStation: "Bar Pista Central",
    photoUrl:
      "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-chopp-ipa",
    sku: "CRV-004",
    name: "Chopp IPA Artesanal 400ml",
    description: "Notas cítricas de maracujá e lúpulo americano, tirado na hora.",
    category: "Cervejas",
    onSitePriceCents: 2200,
    presalePriceCents: 1790,
    stockQty: 95,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    badge: "Artesanal",
    pickupStation: "Tap House BSB",
    photoUrl:
      "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-gin-tonica",
    sku: "DRK-001",
    name: "Gin Tônica Tanqueray Clássico",
    description: "Gin Tanqueray, tônica premium, limão siciliano e alecrim.",
    category: "Drinks",
    onSitePriceCents: 3400,
    presalePriceCents: 2790,
    stockQty: 140,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    badge: "Favorito",
    pickupStation: "Bar Mixologia",
    photoUrl:
      "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-moscow-mule",
    sku: "DRK-002",
    name: "Moscow Mule com Espuma de Gengibre",
    description:
      "Vodka importada, xarope artesanal de gengibre, limão e espuma cítrica.",
    category: "Drinks",
    onSitePriceCents: 3600,
    presalePriceCents: 2990,
    stockQty: 88,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    pickupStation: "Bar Mixologia",
    photoUrl:
      "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-redbull-vodka",
    sku: "DRK-003",
    name: "Vodka Absolut + Red Bull Tropical",
    description:
      "Dose dupla de Absolut com lata de Red Bull Tropical e gelo cristal.",
    category: "Drinks",
    onSitePriceCents: 3800,
    presalePriceCents: 3150,
    stockQty: 112,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    badge: "Energia",
    pickupStation: "Bar Mixologia",
    photoUrl:
      "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-caipiroska-siciliano",
    sku: "DRK-004",
    name: "Caipiroska de Limão Siciliano",
    description:
      "Vodka premium macerada com limão siciliano e açúcar demerara.",
    category: "Drinks",
    onSitePriceCents: 2800,
    presalePriceCents: 2290,
    stockQty: 74,
    available: true,
    isAlcoholic: true,
    isCombo: false,
    pickupStation: "Bar Mixologia",
    photoUrl:
      "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-agua-sem-gas",
    sku: "NAL-001",
    name: "Água Mineral Sem Gás 500ml",
    description: "Hidratação rápida e gelada para manter o ritmo da noite.",
    category: "Sem Álcool",
    onSitePriceCents: 800,
    presalePriceCents: 650,
    stockQty: 500,
    available: true,
    isAlcoholic: false,
    isCombo: false,
    pickupStation: "Todos os Bares",
    photoUrl:
      "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-redbull-lata",
    sku: "NAL-002",
    name: "Red Bull Energy Drink 250ml",
    description: "Lata 250ml nas versões Tradicional, Sugar Free ou Tropical.",
    category: "Sem Álcool",
    onSitePriceCents: 1800,
    presalePriceCents: 1450,
    stockQty: 210,
    available: true,
    isAlcoholic: false,
    isCombo: false,
    pickupStation: "Todos os Bares",
    photoUrl:
      "https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-heineken-zero",
    sku: "NAL-003",
    name: "Heineken 0.0 Long Neck 330ml",
    description: "Todo o sabor da Heineken com 0.0% de álcool.",
    category: "Sem Álcool",
    onSitePriceCents: 1600,
    presalePriceCents: 1290,
    stockQty: 64,
    available: true,
    isAlcoholic: false,
    isCombo: false,
    badge: "Zero Álcool",
    pickupStation: "Bar Pista Central",
    photoUrl:
      "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-smash-burger",
    sku: "CMD-001",
    name: "Smash Burger Duplo Bacon",
    description:
      "Dois blends 90g, queijo cheddar derretido, bacon crocante e molho da casa no brioche.",
    category: "Comidas",
    onSitePriceCents: 3600,
    presalePriceCents: 2990,
    stockQty: 62,
    available: true,
    isAlcoholic: false,
    isCombo: false,
    badge: "Sai em 5 min",
    pickupStation: "Food Park — Box 02",
    photoUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80",
  }),
  makeBarItem({
    id: "bar-batata-cheddar",
    sku: "CMD-002",
    name: "Batata Frita com Cheddar & Bacon",
    description:
      "Porção crocante individual com creme de cheddar quente e farofa de bacon.",
    category: "Comidas",
    onSitePriceCents: 2800,
    presalePriceCents: 2290,
    stockQty: 78,
    available: true,
    isAlcoholic: false,
    isCombo: false,
    pickupStation: "Food Park — Box 02",
    photoUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80",
  }),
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
    presaleEndsLabel: "Até 2h antes da abertura dos portões",
    unusedPolicyLabel:
      "Itens não retirados viram 100% de saldo Moovs ou estorno via Pix",
  },
  "eclipse-techno-setor-de-clubes": {
    slug: "eclipse-techno-setor-de-clubes",
    eventName: "ECLIPSE // Open Air Techno",
    venueName: "Orla Clube do Lago",
    neighborhood: "Setor de Clubes Sul",
    cashlessBalanceCents: 18500,
    moovsBalanceCents: 4500,
    avgPickupMinutes: 2,
    presaleEndsLabel: "Até 2h antes da abertura dos portões",
    unusedPolicyLabel:
      "Itens não retirados viram 100% de saldo Moovs ou estorno via Pix",
  },
  "baile-da-capital-vol-4": {
    slug: "baile-da-capital-vol-4",
    eventName: "Baile da Capital Vol. 4",
    venueName: "Complexo Na Praia",
    neighborhood: "Setor de Clubes Norte",
    cashlessBalanceCents: 12000,
    moovsBalanceCents: 3200,
    avgPickupMinutes: 3,
    presaleEndsLabel: "Até 2h antes da abertura dos portões",
    unusedPolicyLabel:
      "Itens não retirados viram 100% de saldo Moovs ou estorno via Pix",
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
    presaleEndsLabel: "Até 2h antes da abertura dos portões",
    unusedPolicyLabel:
      "Itens não retirados viram 100% de saldo Moovs ou estorno via Pix",
  };
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function loadWalletBarVouchers(): WalletBarVoucherOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BAR_WALLET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWalletBarVoucher(order: WalletBarVoucherOrder): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadWalletBarVouchers();
    const filtered = current.filter((o) => o.pickupCode !== order.pickupCode);
    window.localStorage.setItem(
      BAR_WALLET_STORAGE_KEY,
      JSON.stringify([order, ...filtered])
    );
  } catch {
    // ignore storage errors
  }
}

export function updateWalletBarVouchers(orders: WalletBarVoucherOrder[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BAR_WALLET_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage errors
  }
}
