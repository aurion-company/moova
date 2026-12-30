import type {
  EntityFieldTranslations,
  LangCode,
  StoredTranslationsMap,
} from "./types";

/**
 * Termos protegidos da marca, meios de pagamento e bairros/locais próprios
 * que NUNCA devem ser alterados por tradução automática.
 */
export const PROTECTED_BRAND_TERMS: ReadonlyArray<string> = [
  "MOOVA",
  "Moova",
  "Moova Pass",
  "Moova Squad",
  "Moova Squads",
  "Moova Pay",
  "Moovs",
  "Pix",
  "TOTP",
  "CPF",
  "CNPJ",
  "NFC-e",
  "NFC",
  "Asa Sul",
  "Asa Norte",
  "Lago Sul",
  "Lago Norte",
  "Setor de Clubes Sul",
  "Setor de Clubes",
  "Sudoeste",
  "Noroeste",
  "Águas Claras",
  "Plano Piloto",
  "Pontão",
  "SHTN",
  "Brasília",
  "BSB",
];

type TargetLang = Exclude<LangCode, "pt-BR">;

/**
 * Dicionário determinístico de categorias, lotes, termos de eventos,
 * gastronomia e frases recorrentes (usado instantaneamente no cliente/mobile
 * e como fallback offline quando GEMINI_API_KEY não estiver configurada).
 */
const EXACT_PHRASE_MAP: Record<string, Record<TargetLang, string>> = {
  // Categorias
  Eletrônica: { en: "Electronic", es: "Electrónica" },
  "Música Eletrônica": { en: "Electronic Music", es: "Música Electrónica" },
  "Stand-up": { en: "Stand-up Comedy", es: "Stand-up Comedy" },
  "Stand-up Comedy": { en: "Stand-up Comedy", es: "Stand-up Comedy" },
  Teatro: { en: "Theater", es: "Teatro" },
  "Teatro & Cultura": { en: "Theater & Culture", es: "Teatro y Cultura" },
  "Shows & Festas": { en: "Concerts & Parties", es: "Shows y Fiestas" },
  "Festa / Show": { en: "Party / Concert", es: "Fiesta / Show" },
  "Festas & Shows": { en: "Parties & Shows", es: "Fiestas y Shows" },
  Sertanejo: { en: "Sertanejo", es: "Sertanejo" },
  "Pagode & Samba": { en: "Pagode & Samba", es: "Pagode y Samba" },
  Pagode: { en: "Pagode", es: "Pagode" },
  Gastronomia: { en: "Gastronomy", es: "Gastronomía" },
  "Palestras & Congressos": { en: "Talks & Conferences", es: "Charlas y Congresos" },
  "Esportes & Experiências": { en: "Sports & Experiences", es: "Deportes y Experiencias" },
  Esportes: { en: "Sports", es: "Deportes" },
  Contemporânea: { en: "Contemporary", es: "Contemporánea" },
  Italiana: { en: "Italian", es: "Italiana" },
  Japonesa: { en: "Japanese", es: "Japonesa" },
   Parrilla: { en: "Steakhouse & Grill", es: "Parrilla" },
  "Drinks & Tapas": { en: "Cocktails & Tapas", es: "Cócteles y Tapas" },

  // Lotes e badges comuns
  "1º Lote": { en: "Tier 1 (Early Bird)", es: "1.er Lote" },
  "2º Lote": { en: "Tier 2", es: "2.º Lote" },
  "3º Lote": { en: "Tier 3", es: "3.er Lote" },
  "Lote Promocional": { en: "Promo Batch", es: "Lote Promocional" },
  "Lote Extra": { en: "Extra Batch", es: "Lote Extra" },
  "Últimos Ingressos": { en: "Final Tickets", es: "Últimas Entradas" },
  Esgotado: { en: "Sold Out", es: "Agotado" },
  "Sessão Principal": { en: "Main Session", es: "Sesión Principal" },
  "SÓ NA MOOVA": { en: "ONLY ON MOOVA", es: "SOLO EN MOOVA" },
  Livre: { en: "All Ages", es: "Todo Público" },
  Interior: { en: "Indoor Venue", es: "Espacio Interior" },
  "Ar Livre / Open Air": { en: "Outdoor / Open Air", es: "Aire Libre / Open Air" },
  "Coberto & Climatizado": { en: "Indoor & Air-Conditioned", es: "Cubierto y Climatizado" },
  "Espetáculo Ao Vivo & Convidados": {
    en: "Live Show & Special Guests",
    es: "Espectáculo en Vivo e Invitados",
  },
  "Line-up Internacional & Visual Laser": {
    en: "International Lineup & Laser Visuals",
    es: "Line-up Internacional y Visuales Láser",
  },
  "DJs Residentes & Live Set": {
    en: "Resident DJs & Live Set",
    es: "DJs Residentes y Live Set",
  },
  "Teatro Acústico / Poltronas Numeradas": {
    en: "Acoustic Theater / Assigned Seating",
    es: "Teatro Acústico / Butacas Numeradas",
  },
  "Sunset & Pista Open Air": {
    en: "Sunset & Open-Air Dancefloor",
    es: "Sunset y Pista Open Air",
  },
  "Pista Club & Lounge VIP": {
    en: "Club Dancefloor & VIP Lounge",
    es: "Pista Club y Lounge VIP",
  },
};

const PATTERN_REPLACEMENTS: ReadonlyArray<{
  pattern: RegExp;
  en: string;
  es: string;
}> = [
  {
    pattern: /Últimos\s+(\d+)\s+do\s+1º\s+Lote/gi,
    en: "Last $1 left in Tier 1",
    es: "Últimas $1 del 1.er Lote",
  },
  {
    pattern: /Últimos\s+(\d+)\s+do\s+(\d+)º\s+Lote/gi,
    en: "Last $1 left in Tier $2",
    es: "Últimas $1 del $2.º Lote",
  },
  {
    pattern: /Últimos\s+(\d+)\s+ingressos/gi,
    en: "Last $1 tickets",
    es: "Últimas $1 entradas",
  },
  {
    pattern: /(\d+)\s+minutos/gi,
    en: "$1 minutes",
    es: "$1 minutos",
  },
  {
    pattern: /(\d+)\s+horas/gi,
    en: "$1 hours",
    es: "$1 horas",
  },
  {
    pattern: /(\d+)\s+min\s+de\s+leitura/gi,
    en: "$1 min read",
    es: "$1 min de lectura",
  },
  {
    pattern: /\bPista\s*—\s*1º\s*Lote\s*\(Promocional\)/gi,
    en: "General Admission — Tier 1 (Early Bird)",
    es: "Pista — 1.er Lote (Promocional)",
  },
  {
    pattern: /\bPista\s*—\s*(\d+)º\s*Lote/gi,
    en: "General Admission — Tier $1",
    es: "Pista — $1.º Lote",
  },
  {
    pattern: /\b1º\s*Lote\b/gi,
    en: "Tier 1",
    es: "1.er Lote",
  },
  {
    pattern: /\b2º\s*Lote\b/gi,
    en: "Tier 2",
    es: "2.º Lote",
  },
  {
    pattern: /\b3º\s*Lote\b/gi,
    en: "Tier 3",
    es: "3.er Lote",
  },
  {
    pattern: /\bLote\s+Promocional\b/gi,
    en: "Early-Bird Batch",
    es: "Lote Promocional",
  },
  {
    pattern: /\bCamarote\s+VIP\s+Open\s+Bar\b/gi,
    en: "VIP Open Bar Box",
    es: "Palco VIP Open Bar",
  },
  {
    pattern: /\bCamarotes?\s+VIP\b/gi,
    en: "VIP Boxes",
    es: "Palcos VIP",
  },
  {
    pattern: /\bCamarote\b/gi,
    en: "VIP Box",
    es: "Palco",
  },
  {
    pattern: /\bÁrea\s+VIP\b/gi,
    en: "VIP Area",
    es: "Área VIP",
  },
  {
    pattern: /\bMeia[- ]Entrada\b/gi,
    en: "Half-Price",
    es: "Media Entrada",
  },
  {
    pattern: /\bInteira\b/gi,
    en: "Full Price",
    es: "Entrada General",
  },
  {
    pattern: /\bPista\s+Premium\b/gi,
    en: "Premium Floor",
    es: "Pista Premium",
  },
  {
    pattern: /^Pista$/g,
    en: "General Admission",
    es: "Pista General",
  },
  {
    pattern: /\bPista\s+(?=—|-|•|\d|VIP|Open)/g,
    en: "General Admission ",
    es: "Pista ",
  },
  {
    pattern: /\bPlateia\b/gi,
    en: "Orchestra Seating",
    es: "Platea",
  },
  {
    pattern: /\bStand-up Comedy com\s+/gi,
    en: "Stand-up Comedy with ",
    es: "Stand-up Comedy con ",
  },
  {
    pattern: /\bPalco Principal\b/gi,
    en: "Main Stage",
    es: "Escenario Principal",
  },
  {
    pattern: /\bRoteiro da Semana\b/gi,
    en: "Weekly Guide",
    es: "Ruta de la Semana",
  },
  {
    pattern: /\bGastronomia & Drinks\b/gi,
    en: "Dining & Cocktails",
    es: "Gastronomía y Cócteles",
  },
  {
    pattern: /\bGuia Moova\b/gi,
    en: "Moova Guide",
    es: "Guía Moova",
  },
];

export function translateDynamicText(
  text: string | null | undefined,
  lang: LangCode
): string {
  if (!text) return "";
  if (lang === "pt-BR") return text;

  const trimmed = text.trim();
  const exact = EXACT_PHRASE_MAP[trimmed];
  if (exact) return exact[lang];

  let out = text;
  for (const rule of PATTERN_REPLACEMENTS) {
    out = out.replace(rule.pattern, lang === "en" ? rule.en : rule.es);
  }
  return out;
}

/**
 * Resolve campos traduzidos de uma entidade do banco (`translationsJson`),
 * com fallback automático para `translateDynamicText` caso ainda não haja
 * tradução persistida para aquele campo.
 */
export function resolveEntityTranslation<
  T extends {
    title?: string;
    name?: string;
    description?: string | null;
    summary?: string | null;
    category?: string;
    cuisineType?: string;
    batchBadge?: string;
    benefitTitle?: string | null;
    translationsJson?: StoredTranslationsMap | null;
  },
>(entity: T, lang: LangCode): T {
  if (lang === "pt-BR") return entity;

  const stored: EntityFieldTranslations | undefined =
    entity.translationsJson?.[lang];

  return {
    ...entity,
    ...(entity.title !== undefined
      ? { title: stored?.title || translateDynamicText(entity.title, lang) }
      : {}),
    ...(entity.name !== undefined
      ? { name: stored?.name || translateDynamicText(entity.name, lang) }
      : {}),
    ...(entity.description !== undefined && entity.description !== null
      ? {
          description:
            stored?.description ||
            translateDynamicText(entity.description, lang),
        }
      : {}),
    ...(entity.summary !== undefined && entity.summary !== null
      ? {
          summary:
            stored?.summary || translateDynamicText(entity.summary, lang),
        }
      : {}),
    ...(entity.category !== undefined
      ? {
          category:
            stored?.category || translateDynamicText(entity.category, lang),
        }
      : {}),
    ...(entity.cuisineType !== undefined
      ? {
          cuisineType:
            stored?.cuisineType ||
            translateDynamicText(entity.cuisineType, lang),
        }
      : {}),
    ...(entity.batchBadge !== undefined
      ? {
          batchBadge:
            stored?.batchBadge || translateDynamicText(entity.batchBadge, lang),
        }
      : {}),
    ...(entity.benefitTitle !== undefined && entity.benefitTitle !== null
      ? {
          benefitTitle:
            stored?.benefitTitle ||
            translateDynamicText(entity.benefitTitle, lang),
        }
      : {}),
  };
}
