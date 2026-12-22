export type BarProductCategory =
  | "Cerveja"
  | "Destilado"
  | "Drink"
  | "Energético"
  | "Água & Refri"
  | "Combo"
  | "Alimentação";

export interface CatalogPhotoAsset {
  id: string;
  canonicalName: string;
  category: BarProductCategory;
  keywords: string[];
  photoUrl: string;
}

export interface ImportedBarProduct {
  id: string;
  name: string;
  category: BarProductCategory;
  priceCents: number;
  expectedStock: number;
  checkedStock: number;
  photoUrl: string;
  matchedPhotoLabel: string;
  checkedOk: boolean;
  supplierId: string;
}

/**
 * Base própria de fotos de produtos de Bar da MOOVA.
 * O motor de IA associa automaticamente qualquer item vindo do Excel/CSV do fornecedor
 * à foto oficial correspondente na base MOOVA.
 */
export const MOOVA_BAR_PHOTO_BASE: CatalogPhotoAsset[] = [
  {
    id: "cerveja-heineken",
    canonicalName: "Cerveja Long Neck / Heineken",
    category: "Cerveja",
    keywords: ["heineken", "long neck", "cerveja", "chopp", "pilsen", "stella", "budweiser", "corona", "spaten", "original", "brahma", "antarctica"],
    photoUrl: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "chopp-artesanal",
    canonicalName: "Chopp / IPA Gelado",
    category: "Cerveja",
    keywords: ["chopp", "chope", "ipa", "lager", "caneca"],
    photoUrl: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "gin-tonica",
    canonicalName: "Gin Tônica / Drinks Autorais",
    category: "Drink",
    keywords: ["gin", "tonica", "tônica", "tanqueray", "beefeater", "bombay", "gordon", "drink", "cocktail", "coquetel", "spritz", "aperol", "negroni", "moscow mule"],
    photoUrl: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "caipirinha",
    canonicalName: "Caipirinha / Caipiroska",
    category: "Drink",
    keywords: ["caipirinha", "caipiroska", "caipivodka", "limao", "limão", "morango", "maracuja", "maracujá", "mojito"],
    photoUrl: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "whisky-dose",
    canonicalName: "Whisky / Destilado Premium",
    category: "Destilado",
    keywords: ["whisky", "whiskey", "jack", "red label", "black label", "old parr", "buchanans", "chivas", "ballantines", "vodka", "absolut", "smirnoff", "ciroc", "grey goose", "tequila", "jose cuervo", "dose"],
    photoUrl: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "combo-garrafa",
    canonicalName: "Combo Garrafa + Energéticos / Balde",
    category: "Combo",
    keywords: ["combo", "balde", "garrafa", "kit", "camarote", "loung"],
    photoUrl: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "energetico",
    canonicalName: "Energético Lata (Red Bull / Monster)",
    category: "Energético",
    keywords: ["energetico", "energético", "red bull", "redbull", "monster", "bally", "tnt", "vibe"],
    photoUrl: "https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "agua-mineral",
    canonicalName: "Água Mineral (Sem/Com Gás)",
    category: "Água & Refri",
    keywords: ["agua", "água", "mineral", "crystal", "bonafont", "com gas", "sem gas", "suco"],
    photoUrl: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "refrigerante",
    canonicalName: "Refrigerante Lata (Coca / Guaraná)",
    category: "Água & Refri",
    keywords: ["refrigerante", "refri", "coca", "guarana", "guaraná", "sprite", "fanta", "schweppes", "tonica lata"],
    photoUrl: "https://images.unsplash.com/photo-1581006852262-e4307cf6283a?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "hamburguer-lanche",
    canonicalName: "Burger / Espetinho / Porção",
    category: "Alimentação",
    keywords: ["burger", "hamburguer", "hambúrguer", "espetinho", "batata", "frita", "porcao", "porção", "sanduiche", "pizza", "pastel", "hot dog"],
    photoUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=80",
  },
];

function normalizeText(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function matchProductFromPhotoBase(productName: string): {
  photoUrl: string;
  category: BarProductCategory;
  matchedPhotoLabel: string;
} {
  const norm = normalizeText(productName);

  // Prioridade para Combo se a palavra "combo" ou "balde" aparecer
  if (norm.includes("combo") || norm.includes("balde") || norm.includes("kit ")) {
    const combo = MOOVA_BAR_PHOTO_BASE.find((p) => p.id === "combo-garrafa")!;
    return {
      photoUrl: combo.photoUrl,
      category: "Combo",
      matchedPhotoLabel: combo.canonicalName,
    };
  }

  for (const asset of MOOVA_BAR_PHOTO_BASE) {
    if (asset.keywords.some((kw) => norm.includes(normalizeText(kw)))) {
      return {
        photoUrl: asset.photoUrl,
        category: asset.category,
        matchedPhotoLabel: asset.canonicalName,
      };
    }
  }

  // Fallback Drink genérico
  const fallback = MOOVA_BAR_PHOTO_BASE[2];
  return {
    photoUrl: fallback.photoUrl,
    category: "Drink",
    matchedPhotoLabel: "Base MOOVA (Drink Padrão)",
  };
}

function parsePriceToCents(raw: string): number {
  const cleaned = raw
    .replace(/R\$/gi, "")
    .replace(/\s+/g, "")
    .replace(/\./g, (m, offset, full) =>
      full.indexOf(",") > -1 ? "" : m
    )
    .replace(",", ".");
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num) || num <= 0) return 1500;
  return Math.round(num * 100);
}

/**
 * Lê conteúdo de planilha Excel colada (TSV) ou arquivo CSV (separado por ; ou ,)
 * e associa automaticamente categorias + fotos da Base Própria MOOVA.
 */
export function parseBarSpreadsheetText(
  rawText: string,
  supplierId: string
): ImportedBarProduct[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const items: ImportedBarProduct[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Ignora linha de cabeçalho
    if (
      i === 0 &&
      /produto|item|nome|descri/i.test(line) &&
      /preco|preço|valor|estoque|qtd/i.test(line)
    ) {
      continue;
    }

    const delimiter = line.includes("\t")
      ? "\t"
      : line.includes(";")
        ? ";"
        : ",";
    const cols = line
      .split(delimiter)
      .map((c) => c.trim().replace(/^["']|["']$/g, ""));

    const name = cols[0];
    if (!name || name.length < 2) continue;

    const priceCents = cols[1] ? parsePriceToCents(cols[1]) : 1800;
    const stockNum = Number.parseInt((cols[2] ?? "100").replace(/\D/g, ""), 10);
    const expectedStock = Number.isFinite(stockNum) && stockNum > 0 ? stockNum : 100;

    const matched = matchProductFromPhotoBase(name);
    items.push({
      id: `bar-imp-${Date.now()}-${i}`,
      name,
      category: matched.category,
      priceCents,
      expectedStock,
      checkedStock: expectedStock,
      photoUrl: matched.photoUrl,
      matchedPhotoLabel: matched.matchedPhotoLabel,
      checkedOk: false,
      supplierId,
    });
  }

  return items;
}

export const SAMPLE_SUPPLIER_EXCEL_CSV = [
  "Produto;Preco;Estoque",
  "Heineken Long Neck 330ml;18,00;1200",
  "Corona Extra Long Neck;20,00;600",
  "Combo Vodka Absolut + 5 Red Bull;420,00;80",
  "Combo Gin Tanqueray + 4 Tônicas;390,00;60",
  "Gin Tônica Clássico;34,00;350",
  "Red Bull Energy Drink 250ml;22,00;500",
  "Água Mineral Sem Gás 500ml;8,00;1500",
  "Coca-Cola Lata 350ml;10,00;800",
  "Burger Artesanal Smash;36,00;250",
].join("\n");
