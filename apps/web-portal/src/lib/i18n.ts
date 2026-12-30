"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  LANG_COOKIE_NAME,
  pathToLangCode,
  type LangCode,
} from "@moova/i18n";

export * from "@moova/i18n";

const MoovaServerLangContext = createContext<LangCode | null>(null);

export function MoovaLangProvider({
  initialLang,
  children,
}: {
  initialLang: LangCode;
  children: React.ReactNode;
}) {
  return React.createElement(
    MoovaServerLangContext.Provider,
    { value: initialLang },
    children
  );
}

export function readLangCookie(): LangCode {
  if (typeof document === "undefined") return "pt-BR";
  try {
    const fromPath = pathToLangCode(window.location.pathname);
    if (fromPath) return fromPath;
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${LANG_COOKIE_NAME}=([^;]*)`)
    );
    const value = match ? decodeURIComponent(match[1]) : "";
    if (value === "en" || value === "es" || value === "pt-BR") {
      return value;
    }
  } catch {
    // WebView restrito
  }
  return "pt-BR";
}

export function writeLangCookie(code: LangCode, syncUrl = false): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(code)}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = code;
    if (syncUrl) {
      const p = window.location.pathname;
      const search = window.location.search || "";
      const stripped = p.replace(/^\/(pt|us|es)(?=\/|$)/, "") || "/";
      if (code === "pt-BR") {
        window.history.replaceState(null, "", `${stripped}${search}`);
      } else {
        const prefix = code === "en" ? "/us" : "/es";
        const nextUrl =
          stripped === "/"
            ? `${prefix}${search}`
            : `${prefix}${stripped}${search}`;
        window.history.replaceState(null, "", nextUrl);
      }
    }
    window.dispatchEvent(
      new CustomEvent("moova-lang-change", { detail: code })
    );
  } catch {
    // WebView restrito
  }
}

export function useMoovaLang(initial?: LangCode): LangCode {
  const ctxLang = useContext(MoovaServerLangContext);
  const serverProvided = initial ?? ctxLang;
  const [lang, setLang] = useState<LangCode>(serverProvided ?? "pt-BR");

  useEffect(() => {
    if (serverProvided) {
      setLang(serverProvided);
      try {
        document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(serverProvided)}; path=/; max-age=31536000; SameSite=Lax`;
        document.documentElement.lang = serverProvided;
      } catch {
        // WebView restrito
      }
    } else {
      setLang(readLangCookie());
    }

    function onLangChange(e: Event) {
      const next = (e as CustomEvent<LangCode>).detail;
      if (next === "pt-BR" || next === "en" || next === "es") {
        setLang(next);
      }
    }

    window.addEventListener("moova-lang-change", onLangChange);
    return () => window.removeEventListener("moova-lang-change", onLangChange);
  }, [serverProvided]);

  return lang;
}
