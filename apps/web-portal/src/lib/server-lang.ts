import { cookies, headers } from "next/headers";
import { isValidLangCode, LANG_COOKIE_NAME, type LangCode } from "@moova/i18n";

export async function getServerLang(): Promise<LangCode> {
  try {
    const hdrs = await headers();
    const fromHeader = hdrs.get("x-moova-lang");
    if (isValidLangCode(fromHeader)) return fromHeader;
  } catch {
    // ignore
  }

  try {
    const store = await cookies();
    const fromCookie = store.get(LANG_COOKIE_NAME)?.value;
    if (isValidLangCode(fromCookie)) return fromCookie;
  } catch {
    // ignore
  }

  return "pt-BR";
}
