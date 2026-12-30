import fs from "node:fs";
import path from "node:path";
import {
  PROTECTED_BRAND_TERMS,
  translateDynamicText,
  type EntityFieldTranslations,
  type LangCode,
  type StoredTranslationsMap,
} from "@moova/i18n";

type TargetLang = Exclude<LangCode, "pt-BR">;

const MEMORY_CACHE = new Map<string, string>();
const MAX_CACHE_ENTRIES = 6000;
const DISK_CACHE_PATH = path.join(
  process.cwd(),
  ".next",
  "cache",
  "moova-i18n-cache.json"
);
let diskCacheLoaded = false;

function ensureDiskCacheLoaded() {
  if (diskCacheLoaded) return;
  diskCacheLoaded = true;
  try {
    if (fs.existsSync(DISK_CACHE_PATH)) {
      const raw = fs.readFileSync(DISK_CACHE_PATH, "utf8");
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "string") MEMORY_CACHE.set(k, v);
      }
    }
  } catch {
    // Ignora falha de leitura de cache em ambiente somente-leitura
  }
}

function persistDiskCache() {
  try {
    const dir = path.dirname(DISK_CACHE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const entries = Array.from(MEMORY_CACHE.entries())
      .filter(([k]) => k.startsWith("ai:"))
      .slice(-3000);
    fs.writeFileSync(
      DISK_CACHE_PATH,
      JSON.stringify(Object.fromEntries(entries)),
      "utf8"
    );
  } catch {
    // Ignora em filesystem efêmero
  }
}

const SORTED_PROTECTED_TERMS = [...PROTECTED_BRAND_TERMS].sort(
  (a, b) => b.length - a.length
);

function maskBrandTerms(input: string): {
  masked: string;
  tokens: Array<{ token: string; original: string }>;
} {
  let masked = input;
  const tokens: Array<{ token: string; original: string }> = [];
  SORTED_PROTECTED_TERMS.forEach((term, idx) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}\\b`, "g");
    if (regex.test(masked)) {
      const token = `ZXQ${idx}QXZ`;
      masked = masked.replace(regex, token);
      tokens.push({ token, original: term });
    }
  });
  return { masked, tokens };
}

function unmaskBrandTerms(
  translated: string,
  tokens: Array<{ token: string; original: string }>
): string {
  let out = translated;
  for (const { token, original } of tokens) {
    out = out.replace(new RegExp(token, "gi"), original);
  }
  return out;
}

async function neuralGtxFallbackTranslateOne(
  text: string,
  targetLang: TargetLang
): Promise<string | null> {
  try {
    const { masked, tokens } = maskBrandTerms(text);
    const tl = targetLang === "en" ? "en" : "es";
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=pt&tl=${tl}&dt=t&q=${encodeURIComponent(
      masked
    )}`;
    const res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const joined = (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("")
      .trim();
    if (!joined) return null;
    return unmaskBrandTerms(joined, tokens);
  } catch {
    return null;
  }
}

function cacheSet(key: string, value: string) {
  if (MEMORY_CACHE.size >= MAX_CACHE_ENTRIES) {
    const firstKey = MEMORY_CACHE.keys().next().value;
    if (firstKey) MEMORY_CACHE.delete(firstKey);
  }
  MEMORY_CACHE.set(key, value);
}

/**
 * Glossário extenso de frases e termos do ecossistema Moova (B2C, Bar,
 * Estacionamento, Checkout, Parceiro B2B e Super Admin) para tradução
 * instantânea 0ms quando GEMINI_API_KEY não estiver definida.
 */
const EXTENDED_UI_GLOSSARY: ReadonlyArray<{
  pt: RegExp;
  en: string;
  es: string;
}> = [
  // Checkout, Bar & Estacionamento
  { pt: /^Cardápio Antecipado do Bar$/i, en: "Pre-sale Event Bar Menu", es: "Menú Anticipado del Bar" },
  { pt: /\bBar Antecipado\b/gi, en: "Pre-sale Bar", es: "Bar Anticipado" },
  { pt: /\bEstacionamento Oficial\b/gi, en: "Official Parking", es: "Estacionamiento Oficial" },
  { pt: /\bMapa de Estacionamento\b/gi, en: "Parking Map", es: "Mapa de Estacionamiento" },
  { pt: /\bReserva de Vaga\b/gi, en: "Parking Spot Reservation", es: "Reserva de Estacionamiento" },
  { pt: /\bVaga Numerada\b/gi, en: "Numbered Spot", es: "Plaza Numerada" },
  { pt: /\bSem fila no evento\b/gi, en: "Skip the line at the venue", es: "Sin filas en el evento" },
  { pt: /\bRetire com QR Code no balcão\b/gi, en: "Pick up with QR Code at the bar", es: "Retira con Código QR en barra" },
  { pt: /\bFinalizar Pedido\b/gi, en: "Complete Order", es: "Finalizar Pedido" },
  { pt: /\bResumo do Pedido\b/gi, en: "Order Summary", es: "Resumen del Pedido" },
  { pt: /\bTaxa de conveniência\b/gi, en: "Service fee", es: "Cargo por servicio" },
  { pt: /\bPagar com Pix\b/gi, en: "Pay with Pix", es: "Pagar con Pix" },
  { pt: /\bCartão de Crédito\b/gi, en: "Credit Card", es: "Tarjeta de Crédito" },
  { pt: /\bCompanhia de Rolê\b/gi, en: "Event Companion", es: "Compañía de Salida" },
  { pt: /\bFotos Oficiais\b/gi, en: "Official Photos", es: "Fotos Oficiales" },
  { pt: /\bReconhecimento Facial\b/gi, en: "Facial Recognition", es: "Reconocimiento Facial" },
  { pt: /\bLoja Oficial do Evento\b/gi, en: "Official Event Merch Store", es: "Tienda Oficial del Evento" },
  { pt: /\bProdutos Oficiais & Merch\b/gi, en: "Official Products & Merch", es: "Productos Oficiales y Merch" },
  { pt: /\bConfigurado pela Produtora\b/gi, en: "Configured by Producer", es: "Configurado por la Productora" },
  { pt: /\bLevar junto no mesmo checkout\?/gi, en: "Add to your order at checkout?", es: "¿Llevar junto en el mismo checkout?" },
  { pt: /\bRetirada no Evento\b/gi, en: "Venue Pickup", es: "Retiro en el Evento" },
  { pt: /\bEntrega em Casa\b/gi, en: "Home Delivery", es: "Entrega a Domicilio" },
  { pt: /\b100% Compradores Verificados\b/gi, en: "100% Verified Ticket Buyers", es: "100% Compradores Verificados" },
  { pt: /\bIngresso verificado na Moova\b/gi, en: "Verified ticket on Moova", es: "Entrada verificada en Moova" },
  { pt: /\bEntrar no Grupo WhatsApp\b/gi, en: "Join WhatsApp Group", es: "Unirse al Grupo WhatsApp" },
  { pt: /\bLink Oficial da Festa\b/gi, en: "Official Party Link", es: "Enlace Oficial de la Fiesta" },
  { pt: /\bGarantir Ingresso\b/gi, en: "Get Tickets", es: "Conseguir Entrada" },
  { pt: /\bA partir de\b/gi, en: "From", es: "Desde" },

  // Painel do Parceiro & Super Admin
  { pt: /\bPainel do Parceiro\b/gi, en: "Partner Dashboard", es: "Panel del Socio" },
  { pt: /\bTorre de Controle\b/gi, en: "Control Tower", es: "Torre de Control" },
  { pt: /\bCriar Novo Evento\b/gi, en: "Create New Event", es: "Crear Nuevo Evento" },
  { pt: /\bNovo Evento\b/gi, en: "New Event", es: "Nuevo Evento" },
  { pt: /\bVirada de Lote\b/gi, en: "Automatic Batch Turn", es: "Cambio Automático de Lote" },
  { pt: /\bPor Estoque\b/gi, en: "By Stock", es: "Por Stock" },
  { pt: /\bPor Data\b/gi, en: "By Date", es: "Por Fecha" },
  { pt: /\bReceita Líquida\b/gi, en: "Net Revenue", es: "Ingresos Netos" },
  { pt: /\bIngressos Vendidos\b/gi, en: "Tickets Sold", es: "Entradas Vendidas" },
  { pt: /\bTicket Médio\b/gi, en: "Average Order Value", es: "Ticket Promedio" },
  { pt: /\bTaxa de Conversão\b/gi, en: "Conversion Rate", es: "Tasa de Conversión" },
  { pt: /\bAprovar Parceiro\b/gi, en: "Approve Partner", es: "Aprobar Socio" },
  { pt: /\bAprovar\b/gi, en: "Approve", es: "Aprobar" },
  { pt: /\bRejeitar\b/gi, en: "Reject", es: "Rechazar" },
  { pt: /\bPendente\b/gi, en: "Pending", es: "Pendiente" },
  { pt: /\bAtivo\b/gi, en: "Active", es: "Activo" },
  { pt: /\bSalvar Alterações\b/gi, en: "Save Changes", es: "Guardar Cambios" },
  { pt: /\bSalvar\b/gi, en: "Save", es: "Guardar" },
  { pt: /\bCancelar\b/gi, en: "Cancel", es: "Cancelar" },
  { pt: /\bExportar CSV\b/gi, en: "Export CSV", es: "Exportar CSV" },
  { pt: /\bExportar PDF\b/gi, en: "Export PDF", es: "Exportar PDF" },
  { pt: /\bCopiar Link\b/gi, en: "Copy Link", es: "Copiar Enlace" },
  { pt: /\bEnviar Teste\b/gi, en: "Send Test", es: "Enviar Prueba" },
  { pt: /\bBuscar\b/gi, en: "Search", es: "Buscar" },
  { pt: /\bFiltrar\b/gi, en: "Filter", es: "Filtrar" },
  { pt: /\bTodos os eventos\b/gi, en: "All events", es: "Todos los eventos" },
  { pt: /\bMeus Eventos\b/gi, en: "My Events", es: "Mis Eventos" },
  { pt: /\bLotes & Setores\b/gi, en: "Tiers & Sectors", es: "Lotes y Sectores" },
  { pt: /\bCupons de Desconto\b/gi, en: "Promo Codes", es: "Cupones de Descuento" },
  { pt: /\bLinks de Promoters\b/gi, en: "Promoter Affiliate Links", es: "Enlaces de Promotores" },
  { pt: /\bAntecipação de Recebíveis\b/gi, en: "Payout Cash Advance", es: "Anticipo de Ingresos" },
  { pt: /\bRepasse ao Produtor\b/gi, en: "Producer Payout", es: "Pago al Productor" },

  // Frases descritivas comuns em eventos
  { pt: /\bshows?,?\s+festivais?\s+e\s+experiências\b/gi, en: "concerts, festivals, and live experiences", es: "conciertos, festivales y experiencias" },
  { pt: /\bcom\s+pré-venda\s+exclusiva\b/gi, en: "with exclusive pre-sale", es: "con preventa exclusiva" },
  { pt: /\bingressos?\s+oficiais?\b/gi, en: "official tickets", es: "entradas oficiales" },
  { pt: /\bcheck-in\s+offline\b/gi, en: "offline check-in", es: "check-in sin conexión" },
  { pt: /\bvirada\s+de\s+lote\s+por\s+estoque\b/gi, en: "stock-based automatic tier switching", es: "cambio de lote automático por stock" },
  { pt: /\bsplit\s+nativo\b/gi, en: "native payment split", es: "split de pago nativo" },
];

export function deterministicTranslate(text: string, lang: TargetLang): string {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const cacheKey = `det:${lang}:${trimmed}`;
  const hit = MEMORY_CACHE.get(cacheKey);
  if (hit !== undefined) return hit;

  let out = translateDynamicText(text, lang);
  for (const rule of EXTENDED_UI_GLOSSARY) {
    out = out.replace(rule.pt, lang === "en" ? rule.en : rule.es);
  }

  cacheSet(cacheKey, out);
  return out;
}

/**
 * Traduz um lote de strings usando Gemini 2.5 Flash quando `GEMINI_API_KEY`
 * está configurada, com cache em memória e fallback determinístico imediato.
 */
export async function translateBatchStrings(
  texts: string[],
  targetLang: TargetLang
): Promise<{
  translations: Record<string, string>;
  engine: "GEMINI_API" | "NEURAL_FALLBACK" | "MOOVA_GLOSSARY";
}> {
  ensureDiskCacheLoaded();
  const unique = Array.from(
    new Set(
      texts
        .map((t) => t?.trim())
        .filter((t): t is string => Boolean(t && t.length >= 2 && t.length <= 1500))
    )
  ).slice(0, 80);

  const result: Record<string, string> = {};
  const missing: string[] = [];

  for (const item of unique) {
    if (PROTECTED_BRAND_TERMS.includes(item)) {
      result[item] = item;
      continue;
    }
    const aiCacheKey = `ai:${targetLang}:${item}`;
    const cached = MEMORY_CACHE.get(aiCacheKey);
    if (cached !== undefined) {
      result[item] = cached;
    } else {
      missing.push(item);
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && missing.length > 0) {
    try {
      const targetName = targetLang === "en" ? "English (US)" : "Spanish (Latin America)";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.1,
            },
            contents: [
              {
                parts: [
                  {
                    text: `Translate the following Brazilian Portuguese UI/ticketing strings into natural ${targetName}.
Return ONLY a JSON array of translated strings in the exact same order and length (${missing.length} items).
NEVER translate brand names or proper nouns: ${PROTECTED_BRAND_TERMS.join(", ")}.
Input JSON array:
${JSON.stringify(missing)}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText: string =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const parsed = JSON.parse(rawText) as unknown;
        if (Array.isArray(parsed) && parsed.length === missing.length) {
          missing.forEach((orig, idx) => {
            const translated =
              typeof parsed[idx] === "string" && parsed[idx].trim()
                ? parsed[idx].trim()
                : deterministicTranslate(orig, targetLang);
            cacheSet(`ai:${targetLang}:${orig}`, translated);
            result[orig] = translated;
          });
          persistDiskCache();
          return { translations: result, engine: "GEMINI_API" };
        }
      }
    } catch {
      // Fallback neural/glossário transparente
    }
  }

  // Fallback 2: Tradução neural gratuita com proteção de marca + cache em disco (mesmo sem GEMINI_API_KEY)
  if (missing.length > 0) {
    let neuralSuccessCount = 0;
    await Promise.all(
      missing.map(async (orig) => {
        const det = deterministicTranslate(orig, targetLang);
        // Se o glossário determinístico já traduziu um rótulo curto exato, usa direto em 0ms
        if (det !== orig && orig.split(/\s+/).length <= 3) {
          cacheSet(`ai:${targetLang}:${orig}`, det);
          result[orig] = det;
          return;
        }
        const neural = await neuralGtxFallbackTranslateOne(orig, targetLang);
        if (neural && neural.trim()) {
          neuralSuccessCount++;
          cacheSet(`ai:${targetLang}:${orig}`, neural);
          result[orig] = neural;
        } else {
          result[orig] = det;
        }
      })
    );
    if (neuralSuccessCount > 0) {
      persistDiskCache();
      return { translations: result, engine: "NEURAL_FALLBACK" };
    }
  }

  for (const orig of missing) {
    if (!result[orig]) {
      result[orig] = deterministicTranslate(orig, targetLang);
    }
  }

  return { translations: result, engine: "MOOVA_GLOSSARY" };
}

/**
 * Gera automaticamente `translationsJson: { en: {...}, es: {...} }` ao criar
 * ou editar um Evento, Restaurante ou Guia Editorial no backend.
 */
export async function generateEntityTranslations(
  source: EntityFieldTranslations
): Promise<{
  translationsJson: StoredTranslationsMap;
  engine: "GEMINI_API" | "MOOVA_GLOSSARY";
}> {
  const flatStrings: string[] = [];
  const pushIf = (v?: string) => {
    if (v && v.trim()) flatStrings.push(v.trim());
  };

  pushIf(source.title);
  pushIf(source.name);
  pushIf(source.subtitle);
  pushIf(source.description);
  pushIf(source.summary);
  pushIf(source.bodyMd);
  pushIf(source.category);
  pushIf(source.cuisineType);
  pushIf(source.benefitTitle);
  pushIf(source.batchBadge);
  pushIf(source.durationText);
  pushIf(source.environmentTag);

  if (source.tiers) {
    for (const tierName of Object.values(source.tiers)) {
      pushIf(tierName);
    }
  }
  if (source.tags) {
    for (const tag of source.tags) {
      pushIf(tag);
    }
  }

  const [enBatch, esBatch] = await Promise.all([
    translateBatchStrings(flatStrings, "en"),
    translateBatchStrings(flatStrings, "es"),
  ]);

  const mapFor = (dict: Record<string, string>, lang: TargetLang): EntityFieldTranslations => {
    const pick = (v?: string) =>
      v && v.trim() ? dict[v.trim()] ?? deterministicTranslate(v, lang) : undefined;

    const tiersOut: Record<string, string> | undefined = source.tiers
      ? Object.fromEntries(
          Object.entries(source.tiers).map(([id, name]) => [
            id,
            pick(name) ?? name,
          ])
        )
      : undefined;

    const tagsOut = source.tags
      ? source.tags.map((t) => pick(t) ?? t)
      : undefined;

    return {
      ...(source.title ? { title: pick(source.title) } : {}),
      ...(source.name ? { name: pick(source.name) } : {}),
      ...(source.subtitle ? { subtitle: pick(source.subtitle) } : {}),
      ...(source.description ? { description: pick(source.description) } : {}),
      ...(source.summary ? { summary: pick(source.summary) } : {}),
      ...(source.bodyMd ? { bodyMd: pick(source.bodyMd) } : {}),
      ...(source.category ? { category: pick(source.category) } : {}),
      ...(source.cuisineType ? { cuisineType: pick(source.cuisineType) } : {}),
      ...(source.benefitTitle ? { benefitTitle: pick(source.benefitTitle) } : {}),
      ...(source.batchBadge ? { batchBadge: pick(source.batchBadge) } : {}),
      ...(source.durationText ? { durationText: pick(source.durationText) } : {}),
      ...(source.environmentTag ? { environmentTag: pick(source.environmentTag) } : {}),
      ...(tiersOut ? { tiers: tiersOut } : {}),
      ...(tagsOut ? { tags: tagsOut } : {}),
    };
  };

  const engine =
    enBatch.engine === "GEMINI_API" || esBatch.engine === "GEMINI_API"
      ? "GEMINI_API"
      : "MOOVA_GLOSSARY";

  return {
    translationsJson: {
      en: mapFor(enBatch.translations, "en"),
      es: mapFor(esBatch.translations, "es"),
    },
    engine,
  };
}
