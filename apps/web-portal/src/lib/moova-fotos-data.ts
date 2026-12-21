// MOOVA Fotos — Dados, Tipos e Motor de Split Financeiro (Cloudflare R2 + IA Facial 128d)

export type PhotoTag = "Mainstage" | "Pista Sunset" | "Com Amigos" | "VIP";

export type PhotoPaymentMethod = "PIX" | "CARD";

export interface PhotoSplitBreakdown {
  grossCents: number;
  paymentMethod: PhotoPaymentMethod;
  gatewayFeePercent: number;
  gatewayFeeCents: number;
  netAfterGatewayCents: number;
  creatorPercent: number;
  moovaPercent: number;
  creatorPayoutCents: number;
  moovaRevenueCents: number;
}

export interface EventPhotoDTO {
  id: string;
  albumId: string;
  title: string;
  matchScore: number;
  photographer: string;
  takenAt: string;
  r2OriginalKey: string;
  previewUrl: string;
  originalDownloadUrl: string;
  resolution: string;
  fileSizeMb: number;
  tag: PhotoTag;
}

export interface PhotoAlbumPricing {
  singleCents: number;
  combo3Cents: number;
  allPhotosCents: number;
}

export interface PhotoAlbumDTO {
  id: string;
  slug: string;
  eventName: string;
  venue: string;
  city: string;
  dateLabel: string;
  coverUrl: string;
  totalEventPhotos: number;
  photographerTeam: string;
  r2Bucket: string;
  creatorSplitPercent: number;
  pricing: PhotoAlbumPricing;
  photos: EventPhotoDTO[];
}

export const DEFAULT_PHOTO_PRICING: PhotoAlbumPricing = {
  singleCents: 1200, // R$ 12,00
  combo3Cents: 2490, // R$ 24,90
  allPhotosCents: 3990, // R$ 39,90
};

/**
 * Formata valores em centavos para Real Brasileiro (BRL).
 */
export function formatBRL(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return (safeCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * Calcula o split financeiro de vendas do MOOVA Fotos.
 * - Taxa de gateway: 1% no Pix | 3,5% no Cartão
 * - Repasse líquido padrão: 65% Fotógrafo/Produtora | 35% Receita MOOVA
 */
export function calculatePhotoSplit(
  grossCents: number,
  creatorPercent = 65,
  method: PhotoPaymentMethod = "PIX"
): PhotoSplitBreakdown {
  const safeGross = Math.max(0, Math.round(grossCents));
  const clampedCreator = Math.max(0, Math.min(100, creatorPercent));
  const moovaPercent = Number((100 - clampedCreator).toFixed(2));
  const gatewayFeePercent = method === "PIX" ? 1 : 3.5;

  const gatewayFeeCents = Math.round(safeGross * (gatewayFeePercent / 100));
  const netAfterGatewayCents = Math.max(0, safeGross - gatewayFeeCents);
  const creatorPayoutCents = Math.round(
    netAfterGatewayCents * (clampedCreator / 100)
  );
  const moovaRevenueCents = Math.max(
    0,
    netAfterGatewayCents - creatorPayoutCents
  );

  return {
    grossCents: safeGross,
    paymentMethod: method,
    gatewayFeePercent,
    gatewayFeeCents,
    netAfterGatewayCents,
    creatorPercent: clampedCreator,
    moovaPercent,
    creatorPayoutCents,
    moovaRevenueCents,
  };
}

export const MOOVA_PHOTO_ALBUMS: PhotoAlbumDTO[] = [
  {
    id: "alb-eclipse-bsb-2026",
    slug: "eclipse-open-air-setor-de-clubes",
    eventName: "Eclipse Open Air — Setor de Clubes",
    venue: "Setor de Clubes Esportivos Sul • Orla do Lago",
    city: "Brasília - DF",
    dateLabel: "Sábado, 14 Nov • 22h às 08h",
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=85",
    totalEventPhotos: 3480,
    photographerTeam: "Lente Cerrado Collective (6 fotógrafos)",
    r2Bucket: "moova-fotos-prod-bsb",
    creatorSplitPercent: 65,
    pricing: DEFAULT_PHOTO_PRICING,
    photos: [
      {
        id: "ph-ecl-01",
        albumId: "alb-eclipse-bsb-2026",
        title: "Drop Principal • Laser Neon",
        matchScore: 94.2,
        photographer: "Rafael Nogueira",
        takenAt: "01:42 • Mainstage",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/eclipse-open-air/4k/ECL_4021_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 11.4,
        tag: "Mainstage",
      },
      {
        id: "ph-ecl-02",
        albumId: "alb-eclipse-bsb-2026",
        title: "Energia da Grade • Frontstage",
        matchScore: 91.8,
        photographer: "Camila Duarte",
        takenAt: "02:15 • Mainstage",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/eclipse-open-air/4k/ECL_4188_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 10.8,
        tag: "Mainstage",
      },
      {
        id: "ph-ecl-03",
        albumId: "alb-eclipse-bsb-2026",
        title: "Brinde no Camarote Backstage",
        matchScore: 88.5,
        photographer: "Lucas Peixoto",
        takenAt: "03:04 • Área VIP",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/eclipse-open-air/4k/ECL_4310_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=2400&q=95",
        resolution: "5472 × 3648 px (4K)",
        fileSizeMb: 9.6,
        tag: "VIP",
      },
      {
        id: "ph-ecl-04",
        albumId: "alb-eclipse-bsb-2026",
        title: "Chuva de Confetes • Moova Squad",
        matchScore: 86.1,
        photographer: "Rafael Nogueira",
        takenAt: "03:48 • Pista Central",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/eclipse-open-air/4k/ECL_4492_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 12.1,
        tag: "Com Amigos",
      },
      {
        id: "ph-ecl-05",
        albumId: "alb-eclipse-bsb-2026",
        title: "Nascer do Sol no Lago Paranoá",
        matchScore: 83.4,
        photographer: "Beatriz Alencar",
        takenAt: "05:52 • Pista Sunset",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/eclipse-open-air/4k/ECL_4705_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 11.2,
        tag: "Pista Sunset",
      },
      {
        id: "ph-ecl-06",
        albumId: "alb-eclipse-bsb-2026",
        title: "Encerramento com a Galera",
        matchScore: 78.9,
        photographer: "Camila Duarte",
        takenAt: "06:35 • Pista Sunset",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/eclipse-open-air/4k/ECL_4899_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=2400&q=95",
        resolution: "5472 × 3648 px (4K)",
        fileSizeMb: 9.9,
        tag: "Com Amigos",
      },
    ],
  },
  {
    id: "alb-sunset-pontao-2026",
    slug: "sunset-pagode-pontao-do-lago-sul",
    eventName: "Sunset Pagode — Pontão do Lago Sul",
    venue: "Pontão do Lago Sul • Deck Beira-Lago",
    city: "Brasília - DF",
    dateLabel: "Domingo, 15 Nov • 16h às 23h",
    coverUrl:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1400&q=85",
    totalEventPhotos: 1920,
    photographerTeam: "Estúdio Paranoá (4 fotógrafos)",
    r2Bucket: "moova-fotos-prod-bsb",
    creatorSplitPercent: 65,
    pricing: DEFAULT_PHOTO_PRICING,
    photos: [
      {
        id: "ph-sun-01",
        albumId: "alb-sunset-pontao-2026",
        title: "Golden Hour na Roda de Pagode",
        matchScore: 95.4,
        photographer: "Thiago Vasconcelos",
        takenAt: "17:48 • Pista Sunset",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/sunset-pontao/4k/SUN_1102_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 10.5,
        tag: "Pista Sunset",
      },
      {
        id: "ph-sun-02",
        albumId: "alb-sunset-pontao-2026",
        title: "Brinde no Deck Beira-Lago",
        matchScore: 90.6,
        photographer: "Marina Tavares",
        takenAt: "18:22 • Com Amigos",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/sunset-pontao/4k/SUN_1244_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 9.8,
        tag: "Com Amigos",
      },
      {
        id: "ph-sun-03",
        albumId: "alb-sunset-pontao-2026",
        title: "Lounge VIP • Vista Ponte JK",
        matchScore: 87.2,
        photographer: "Thiago Vasconcelos",
        takenAt: "19:30 • VIP",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/sunset-pontao/4k/SUN_1390_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=2400&q=95",
        resolution: "5472 × 3648 px (4K)",
        fileSizeMb: 8.9,
        tag: "VIP",
      },
      {
        id: "ph-sun-04",
        albumId: "alb-sunset-pontao-2026",
        title: "Refrão ao Vivo • Palco 360°",
        matchScore: 81.5,
        photographer: "Marina Tavares",
        takenAt: "21:10 • Mainstage",
        r2OriginalKey:
          "r2://moova-fotos-prod-bsb/sunset-pontao/4k/SUN_1518_RAW.jpg",
        previewUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1100&q=80",
        originalDownloadUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=2400&q=95",
        resolution: "6000 × 4000 px (4K)",
        fileSizeMb: 11.0,
        tag: "Mainstage",
      },
    ],
  },
];
