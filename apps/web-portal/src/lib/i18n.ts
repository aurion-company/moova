export type LangCode = "pt-BR" | "en" | "es";

export const LANG_COOKIE_NAME = "moova_lang";

export const LANG_OPTIONS: ReadonlyArray<{ code: LangCode; label: string }> = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
  { code: "pt-BR", label: "Português" },
];

export function readLangCookie(): LangCode {
  if (typeof document === "undefined") return "pt-BR";
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${LANG_COOKIE_NAME}=([^;]*)`));
    const value = match ? decodeURIComponent(match[1]) : "";
    if (value === "en" || value === "es" || value === "pt-BR") {
      return value;
    }
  } catch {
    // WebView restrito
  }
  return "pt-BR";
}

export function writeLangCookie(code: LangCode): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(code)}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = code;
    window.dispatchEvent(new CustomEvent("moova-lang-change", { detail: code }));
  } catch {
    // WebView restrito
  }
}

export interface FooterTranslations {
  terms: string;
  privacy: string;
  consumer: string;
  cookies: string;
  partners: string;
  rights: string;
  tagline: string;
  backToTop: string;
}

export const FOOTER_I18N: Record<LangCode, FooterTranslations> = {
  "pt-BR": {
    terms: "Termos e condições de uso",
    privacy: "Política de privacidade",
    consumer: "Informações para o consumidor",
    cookies: "Política de cookies",
    partners: "Parceiros",
    rights: "© 2026 Moova Tickets (moovatickets.com.br). Todos os direitos reservados.",
    tagline: "Bilheteria inteligente, guia gastronômico com avaliações verificadas e clube de cashback Moovs.",
    backToTop: "Voltar ao topo",
  },
  en: {
    terms: "Terms and conditions",
    privacy: "Privacy policy",
    consumer: "Consumer information",
    cookies: "Cookie policy",
    partners: "Partners",
    rights: "© 2026 Moova Tickets (moovatickets.com.br). All rights reserved.",
    tagline: "Smart ticketing, curated dining guide with verified reviews, and Moovs cashback club.",
    backToTop: "Back to top",
  },
  es: {
    terms: "Términos y condiciones de uso",
    privacy: "Política de privacidad",
    consumer: "Información al consumidor",
    cookies: "Política de cookies",
    partners: "Socios",
    rights: "© 2026 Moova Tickets (moovatickets.com.br). Todos los derechos reservados.",
    tagline: "Boletería inteligente, guía gastronómica con reseñas verificadas y club de cashback Moovs.",
    backToTop: "Volver arriba",
  },
};
