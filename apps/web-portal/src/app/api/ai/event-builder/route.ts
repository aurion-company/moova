import { NextResponse } from "next/server";
import type { StoredTranslationsMap } from "@moova/i18n";
import { generateEntityTranslations } from "@/lib/auto-translate-service";

export interface GeneratedEventTier {
  name: string;
  priceCents: number;
  quantityTotal: number;
  isVip: boolean;
  isHalfPrice: boolean;
  batchTurnRule: "STOCK" | "DATE";
}

export interface GeneratedEventDraft {
  title: string;
  category: string;
  venueName: string;
  neighborhood: string;
  suggestedDate: string;
  ageRating: string;
  barEnabled: boolean;
  parkingEnabled: boolean;
  parkingPriceCents: number;
  description: string;
  tiers: GeneratedEventTier[];
  translationsJson?: StoredTranslationsMap;
  engine: "GEMINI_API" | "MOOVA_SMART_PARSER";
}

function parsePromptDeterministically(prompt: string): GeneratedEventDraft {
  const lower = prompt.toLowerCase();

  // Detecta categoria
  let category = "Festa / Show";
  if (/techno|eletr[oô]nica|house|dj|open air|rave/.test(lower)) category = "Música Eletrônica";
  else if (/pagode|samba|sertanejo|forr[oó]|funk/.test(lower)) category = "Shows & Festas";
  else if (/teatro|stand[- ]?up|com[eé]dia|espet[aá]culo/.test(lower)) category = "Teatro & Cultura";
  else if (/congresso|palestra|workshop|summit|tech/.test(lower)) category = "Palestras & Congressos";
  else if (/gastro|jantar|brunch|vinho|degusta/.test(lower)) category = "Gastronomia";
  else if (/corrida|esporte|torneio|beach/.test(lower)) category = "Esportes & Experiências";

  // Detecta título (primeira frase curta ou padrão criativo)
  const quoted = prompt.match(/["“]([^"”]{4,60})["”]/);
  const firstSegment = prompt.split(/[,.!\n]/)[0]?.trim() ?? "";
  const title =
    quoted?.[1]?.trim() ||
    (firstSegment.length >= 6 && firstSegment.length <= 58
      ? firstSegment.replace(/^(crie|criar|quero|fazer|um|uma)\s+/i, "").trim()
      : `${category} Especial — Edição Moova`);

  // Detecta local / bairro
  const venueMatch = prompt.match(/(?:no|na|em)\s+([A-ZÀ-Ú][A-Za-zÀ-ú0-9\s-]{3,35})/);
  const venueName = venueMatch?.[1]?.trim() || "Orla Club — Setor de Clubes Sul";
  const neighborhood = /asa sul/i.test(prompt)
    ? "Asa Sul"
    : /asa norte/i.test(prompt)
      ? "Asa Norte"
      : /sudoeste/i.test(prompt)
        ? "Sudoeste"
        : /[áa]guas claras/i.test(prompt)
          ? "Águas Claras"
          : "Setor de Clubes Sul";

  // Detecta preços mencionados (R$ XX)
  const priceMatches = Array.from(prompt.matchAll(/r\$\s*(\d+(?:[.,]\d{1,2})?)/gi)).map(
    (m) => Math.round(parseFloat(m[1].replace(",", ".")) * 100)
  );
  const basePrice = priceMatches[0] && priceMatches[0] >= 1500 ? priceMatches[0] : 7000;
  const vipPrice =
    priceMatches.find((p) => p > basePrice) ?? Math.round(basePrice * 2.2);

  // Detecta capacidade estimada
  const capMatch = prompt.match(/(\d{2,5})\s*(?:pessoas|ingressos|vagas|lugares)/i);
  const totalCap = capMatch ? Math.max(50, parseInt(capMatch[1], 10)) : 600;

  const hasOpenBar = /open\s*bar|camarote|vip|backstage/i.test(lower);
  const hasParking = /estacionamento|vaga|valet|parking/i.test(lower);
  const parkingPrice =
    priceMatches.find((p) => p >= 1500 && p <= 6000 && hasParking) ?? 3500;

  const tiers: GeneratedEventTier[] = [
    {
      name: "Pista — 1º Lote (Promocional)",
      priceCents: basePrice,
      quantityTotal: Math.round(totalCap * 0.35),
      isVip: false,
      isHalfPrice: false,
      batchTurnRule: "STOCK",
    },
    {
      name: "Pista — 2º Lote",
      priceCents: Math.round(basePrice * 1.25),
      quantityTotal: Math.round(totalCap * 0.4),
      isVip: false,
      isHalfPrice: false,
      batchTurnRule: "STOCK",
    },
    {
      name: hasOpenBar ? "Camarote VIP Open Bar" : "Área VIP Frontstage",
      priceCents: vipPrice,
      quantityTotal: Math.round(totalCap * 0.25),
      isVip: true,
      isHalfPrice: false,
      batchTurnRule: "STOCK",
    },
  ];

  // Data sugerida: +14 dias a partir de hoje
  const suggested = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const suggestedDate = suggested.toISOString().slice(0, 16);

  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    category,
    venueName,
    neighborhood,
    suggestedDate,
    ageRating: /infantil|fam[ií]lia|livre|teatro|palestra/i.test(lower) ? "Livre" : "18+",
    barEnabled: !/palestra|congresso|workshop/i.test(lower),
    parkingEnabled: hasParking,
    parkingPriceCents: parkingPrice,
    description: `${title} — estrutura gerada automaticamente pelo Moova AI Event Builder com virada de lote por estoque, check-in offline TOTP e split nativo.`,
    tiers,
    engine: "MOOVA_SMART_PARSER",
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { prompt?: string };
    const prompt = body.prompt?.trim() ?? "";

    if (prompt.length < 8) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Descreva seu evento com mais detalhes (ex.: nome, local, lotes e preços).",
        },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Você é o AI Event Builder da Moova Tickets. Extraia do texto abaixo um JSON puro (sem markdown) no formato:
{"title":"","category":"","venueName":"","neighborhood":"","suggestedDate":"YYYY-MM-DDTHH:mm","ageRating":"18+","barEnabled":true,"parkingEnabled":false,"parkingPriceCents":3500,"description":"","tiers":[{"name":"","priceCents":7000,"quantityTotal":200,"isVip":false,"isHalfPrice":false,"batchTurnRule":"STOCK"}]}
Texto do produtor: ${prompt}`,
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
          const cleaned = rawText
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();
          const parsed = JSON.parse(cleaned) as Partial<GeneratedEventDraft>;
          if (parsed.title && Array.isArray(parsed.tiers) && parsed.tiers.length > 0) {
            const merged = {
              ...parsePromptDeterministically(prompt),
              ...parsed,
              engine: "GEMINI_API" as const,
            };
            const { translationsJson } = await generateEntityTranslations({
              title: merged.title,
              category: merged.category,
              description: merged.description,
              tiers: Object.fromEntries(
                merged.tiers.map((t, idx) => [`tier-${idx}`, t.name])
              ),
            });
            return NextResponse.json({
              ok: true,
              draft: {
                ...merged,
                translationsJson,
              },
            });
          }
        }
      } catch {
        // Fallback transparente para o parser inteligente local
      }
    }

    const draft = parsePromptDeterministically(prompt);
    const { translationsJson } = await generateEntityTranslations({
      title: draft.title,
      category: draft.category,
      description: draft.description,
      tiers: Object.fromEntries(
        draft.tiers.map((t, idx) => [`tier-${idx}`, t.name])
      ),
    });
    return NextResponse.json({
      ok: true,
      draft: {
        ...draft,
        translationsJson,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Erro ao gerar estrutura do evento.",
      },
      { status: 500 }
    );
  }
}
