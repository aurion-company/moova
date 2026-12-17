export interface EventFeverMeta {
  exclusiveBadge: string;
  rating: number;
  reviewsCount: number;
  duration: string;
  liveMusic: string;
  vibe: string;
  ageRating: string;
  venueType: string;
}

export interface EventOfficialLinks {
  officialSiteUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  pastPhotosAlbumUrl: string;
  whatsappGroupUrl: string;
  whatsappGroupLabel: string;
  telegramGroupUrl: string;
}

export interface PastEditionPhoto {
  id: string;
  imageUrl: string;
  caption: string;
  edition: string;
  credit?: string;
}

export interface VisitorReview {
  id: string;
  authorName: string;
  initials: string;
  dateLabel: string;
  rating: number;
  comment: string;
  verifiedTicket: boolean;
}

export interface MerchProduct {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  priceCents: number;
  originalPriceCents?: number;
  imageUrl: string;
  sizes: string[];
  badge?: string;
  isOrderBump?: boolean;
  stockRemaining: number;
}

export interface ProducerDeliveryConfig {
  allowEventPickup: boolean;
  pickupLabel: string;
  pickupInstructions: string;
  allowHomeDelivery: boolean;
  deliveryFeeCents: number;
  deliveryEtaLabel: string;
}

export interface EventExperienceData {
  meta: EventFeverMeta;
  links: EventOfficialLinks;
  pastGallery: PastEditionPhoto[];
  reviews: VisitorReview[];
  merchProducts: MerchProduct[];
  deliveryConfig: ProducerDeliveryConfig;
}

const DEFAULT_PAST_GALLERY: PastEditionPhoto[] = [
  {
    id: "gal-1",
    imageUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=85",
    caption: "Edição 2025 — Mainstage Lotado",
    edition: "Edição 2025",
    credit: "Foto: Cobertura Oficial Moova",
  },
  {
    id: "gal-2",
    imageUrl:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&q=85",
    caption: "Pista Sunset",
    edition: "Edição 2025",
    credit: "Foto: Cobertura Oficial Moova",
  },
  {
    id: "gal-3",
    imageUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&q=85",
    caption: "Backstage & VIP",
    edition: "Edição 2025",
    credit: "Foto: Studio Pulse",
  },
  {
    id: "gal-4",
    imageUrl:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&q=85",
    caption: "Show de Lasers & Iluminação Imersiva",
    edition: "Edição 2024",
    credit: "Foto: Cobertura Oficial Moova",
  },
  {
    id: "gal-5",
    imageUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=85",
    caption: "Momento Chuva de Confetes na Virada do Headliner",
    edition: "Edição 2024",
    credit: "Foto: Acervo Produtora",
  },
  {
    id: "gal-6",
    imageUrl:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&q=85",
    caption: "Energia da Galera até o Amanhecer",
    edition: "Edição 2024",
    credit: "Foto: Acervo Produtora",
  },
];

const DEFAULT_REVIEWS: VisitorReview[] = [
  {
    id: "rev-1",
    authorName: "Mariana S.",
    initials: "MS",
    dateLabel: "18 de nov. de 2025",
    rating: 5,
    comment:
      "Produção impecável do começo ao fim! A entrada com QR Code dinâmico da Moova foi super rápida, som cristalino e a pista sunset estava surreal.",
    verifiedTicket: true,
  },
  {
    id: "rev-2",
    authorName: "Lucas F.",
    initials: "LF",
    dateLabel: "16 de nov. de 2025",
    rating: 5,
    comment:
      "Já fui em três edições e essa superou todas. Retirei minha camiseta oficial na lojinha em menos de 2 minutos sem fila. Vale cada centavo!",
    verifiedTicket: true,
  },
  {
    id: "rev-3",
    authorName: "Camila R.",
    initials: "CR",
    dateLabel: "12 de nov. de 2025",
    rating: 5,
    comment:
      "Ambiente seguro, banheiros limpos, bares bem distribuídos e uma iluminação de outro mundo. Ainda ganhei Moovs de volta pra usar no restaurante depois.",
    verifiedTicket: true,
  },
  {
    id: "rev-4",
    authorName: "Rafael M.",
    initials: "RM",
    dateLabel: "09 de nov. de 2025",
    rating: 5,
    comment:
      "Line-up absurdamente bem curado e energia lá em cima. O grupo do WhatsApp oficial ajudou demais com dicas de estacionamento e horários.",
    verifiedTicket: true,
  },
  {
    id: "rev-5",
    authorName: "Beatriz A.",
    initials: "BA",
    dateLabel: "04 de nov. de 2025",
    rating: 5,
    comment:
      "Fui com a galera do Moova Squad e foi a melhor noite do ano. O kit brinde com copo eco e tirante é lindo demais!",
    verifiedTicket: true,
  },
];

const DEFAULT_MERCH_PRODUCTS: MerchProduct[] = [
  {
    id: "merch-combo-ticket-tee",
    name: "Combo Ingresso + Camiseta Oficial",
    subtitle: "Order Bump Exclusivo • Economize R$ 30,00",
    description:
      "Leve sua Camiseta Oficial Edição 2026 junto no mesmo pedido com desconto exclusivo de pré-venda e retirada prioritária.",
    priceCents: 16990,
    originalPriceCents: 19990,
    imageUrl:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&q=80",
    sizes: ["P", "M", "G", "GG"],
    badge: "MAIS PEDIDO • -15%",
    isOrderBump: true,
    stockRemaining: 42,
  },
  {
    id: "merch-tshirt-2026",
    name: "Camiseta Oficial Edição 2026",
    subtitle: "Algodão 100% Premium • Modelagem Streetwear",
    description:
      "Estampa exclusiva nas costas com o line-up oficial 2026 e toque macio. Edição numerada da produtora.",
    priceCents: 7990,
    imageUrl:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80",
    sizes: ["P", "M", "G", "GG"],
    badge: "EDIÇÃO LIMITADA",
    stockRemaining: 64,
  },
  {
    id: "merch-trucker-cap",
    name: "Boné Oficial Trucker",
    subtitle: "Bordado em Alto Relevo • Ajuste Snapback",
    description:
      "Boné trucker respirável com logo bordado da festa e acabamento interno personalizado.",
    priceCents: 4990,
    imageUrl:
      "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80",
    sizes: ["Único"],
    stockRemaining: 38,
  },
  {
    id: "merch-eco-cup",
    name: "Copo Eco 500ml + Tirante Personalizado",
    subtitle: "Reutilizável • Obrigatório no Bar Sustentável",
    description:
      "Copo rígido colecionável 500ml com impressão UV neon e tirante com engate rápido de segurança.",
    priceCents: 2490,
    imageUrl:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80",
    sizes: ["Único"],
    badge: "SUSTENTÁVEL",
    stockRemaining: 120,
  },
  {
    id: "merch-vip-lanyard",
    name: "Tirante VIP Neoprene",
    subtitle: "Acabamento Premium • Engate Metálico",
    description:
      "Tirante em neoprene macio com mosquetão reforçado para copo, chave ou credencial do evento.",
    priceCents: 1990,
    imageUrl:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
    sizes: ["Único"],
    stockRemaining: 95,
  },
  {
    id: "merch-gift-kit",
    name: "Kit Brinde Oficial (Copo + Tirante + Óculos)",
    subtitle: "Pack Completo de Festival • Melhor Custo-Benefício",
    description:
      "Tudo pronto para curtir o rolê: Copo Eco 500ml + Tirante VIP Neoprene + Óculos UV400 edição especial.",
    priceCents: 5990,
    originalPriceCents: 7470,
    imageUrl:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80",
    sizes: ["Único"],
    badge: "KIT COMPLETO",
    stockRemaining: 29,
  },
];

const DEFAULT_DELIVERY_CONFIG: ProducerDeliveryConfig = {
  allowEventPickup: true,
  pickupLabel: "Retirar no Evento (Grátis)",
  pickupInstructions:
    "Gera voucher QR Code direto na sua carteira (/wallet) para retirada expressa na bilheteria ou lojinha oficial no dia do evento.",
  allowHomeDelivery: true,
  deliveryFeeCents: 1990,
  deliveryEtaLabel: "Entrega em até 5 dias úteis antes do evento",
};

function normalizeHandle(slug: string): string {
  return slug
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 22) || "moovaoficial";
}

export function getEventExperienceData(
  slug: string,
  category?: string,
  eventTitle?: string
): EventExperienceData {
  const catLower = (category ?? "").toLowerCase();
  const isTheaterOrSeated =
    catLower.includes("teatro") ||
    catLower.includes("theater") ||
    catLower.includes("stand") ||
    catLower.includes("comédia") ||
    catLower.includes("palestra");

  const isGastronomy =
    catLower.includes("gastro") ||
    catLower.includes("vinho") ||
    catLower.includes("festival gastronômico");

  const handle = normalizeHandle(slug);
  const titleQuery = encodeURIComponent(
    `Olá! Quero entrar no Grupo Oficial de Divulgação & Novidades do evento ${eventTitle ?? slug} na Moova!`
  );

  const meta: EventFeverMeta = isTheaterOrSeated
    ? {
        exclusiveBadge: "SÓ NA MOOVA",
        rating: 4.9,
        reviewsCount: 864,
        duration: "90 minutos",
        liveMusic: "Espetáculo Ao Vivo & Convidados",
        vibe: "Teatro Acústico / Poltronas Numeradas",
        ageRating: "14+",
        venueType: "Interior",
      }
    : isGastronomy
      ? {
          exclusiveBadge: "SÓ NA MOOVA",
          rating: 4.8,
          reviewsCount: 932,
          duration: "5h de experiência",
          liveMusic: "Jazz & Acoustic Live Sets",
          vibe: "Open Air / Estações Gourmet",
          ageRating: "Livre",
          venueType: "Área Externa",
        }
      : {
          exclusiveBadge: "SÓ NA MOOVA",
          rating: 4.8,
          reviewsCount: 1240,
          duration: "6h de festival",
          liveMusic: "DJs Internacionais & Line-up",
          vibe: "Open Air / Iluminação Imersiva",
          ageRating: "18+",
          venueType: "Área Externa",
        };

  const links: EventOfficialLinks = {
    officialSiteUrl: `https://moovatickets.com.br/eventos/${slug}`,
    instagramUrl: `https://instagram.com/${handle}`,
    instagramHandle: `@${handle}`,
    pastPhotosAlbumUrl: `https://moovatickets.com.br/galeria/${slug}`,
    whatsappGroupUrl: `https://wa.me/5561999990000?text=${titleQuery}`,
    whatsappGroupLabel: "Grupo Oficial de Divulgação & Novidades no WhatsApp",
    telegramGroupUrl: `https://t.me/moovatickets`,
  };

  return {
    meta,
    links,
    pastGallery: DEFAULT_PAST_GALLERY,
    reviews: DEFAULT_REVIEWS,
    merchProducts: DEFAULT_MERCH_PRODUCTS,
    deliveryConfig: DEFAULT_DELIVERY_CONFIG,
  };
}
