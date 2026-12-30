export type LangCode = "pt-BR" | "en" | "es";

export const LANG_COOKIE_NAME = "moova_lang";

export const SUPPORTED_LANGS: ReadonlyArray<LangCode> = ["pt-BR", "en", "es"];

export const LANG_OPTIONS: ReadonlyArray<{
  code: LangCode;
  shortLabel: string;
  flag: string;
  label: string;
  path: "/pt" | "/us" | "/es";
  intlLocale: "pt-BR" | "en-US" | "es-ES";
}> = [
  {
    code: "pt-BR",
    shortLabel: "PT",
    flag: "🇧🇷",
    label: "Português",
    path: "/pt",
    intlLocale: "pt-BR",
  },
  {
    code: "en",
    shortLabel: "EN",
    flag: "🇺🇸",
    label: "English",
    path: "/us",
    intlLocale: "en-US",
  },
  {
    code: "es",
    shortLabel: "ES",
    flag: "🇪🇸",
    label: "Español",
    path: "/es",
    intlLocale: "es-ES",
  },
];

export function isValidLangCode(value: unknown): value is LangCode {
  return value === "pt-BR" || value === "en" || value === "es";
}

export function pathToLangCode(pathname: string): LangCode | null {
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es";
  if (pathname === "/us" || pathname.startsWith("/us/")) return "en";
  if (pathname === "/pt" || pathname.startsWith("/pt/")) return "pt-BR";
  return null;
}

export function toIntlLocale(lang: LangCode): "pt-BR" | "en-US" | "es-ES" {
  if (lang === "en") return "en-US";
  if (lang === "es") return "es-ES";
  return "pt-BR";
}

export interface EntityFieldTranslations {
  title?: string;
  name?: string;
  subtitle?: string;
  description?: string;
  summary?: string;
  bodyMd?: string;
  category?: string;
  cuisineType?: string;
  benefitTitle?: string;
  batchBadge?: string;
  durationText?: string;
  environmentTag?: string;
  tiers?: Record<string, string>;
  tags?: string[];
}

export type StoredTranslationsMap = Partial<
  Record<Exclude<LangCode, "pt-BR">, EntityFieldTranslations>
>;
