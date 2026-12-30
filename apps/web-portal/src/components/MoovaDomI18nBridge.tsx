"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  PROTECTED_BRAND_TERMS,
  translateDynamicText,
  useMoovaLang,
  type LangCode,
} from "@/lib/i18n";

const STORAGE_PREFIX = "moova_i18n_dom_v1_";
const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "CODE",
  "PRE",
  "SVG",
  "PATH",
  "NOSCRIPT",
  "TEXTAREA",
]);

function shouldSkipText(raw: string): boolean {
  const t = raw.trim();
  if (t.length < 2 || t.length > 420) return true;
  // Ignora valores puramente numéricos, preços, datas curtas, handles, e-mails e URLs
  if (/^(R\$|\$|€)?\s*[\d.,:%+\-/•|()]+$/i.test(t)) return true;
  if (/^[@#]/.test(t) || /^https?:\/\//i.test(t) || /\S+@\S+\.\S+/.test(t)) {
    return true;
  }
  if (PROTECTED_BRAND_TERMS.includes(t)) return true;
  return false;
}

function readLocalCache(lang: Exclude<LangCode, "pt-BR">): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${lang}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalCache(
  lang: Exclude<LangCode, "pt-BR">,
  dict: Record<string, string>
) {
  try {
    const entries = Object.entries(dict).slice(-1200);
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${lang}`,
      JSON.stringify(Object.fromEntries(entries))
    );
  } catch {
    // WebView restrito
  }
}

/**
 * Ponte global de fallback i18n:
 * - Componentes principais já usam `@moova/i18n` nativamente (0ms).
 * - Caso algum subpainel legado ou novo modal ainda tenha rótulos soltos em PT-BR,
 *   esta ponte preserva o texto original em WeakMap (permitindo voltar para PT-BR sem reload)
 *   e aplica tradução via cache local + `/api/i18n/translate`.
 */
export function MoovaDomI18nBridge() {
  const lang = useMoovaLang();
  const pathname = usePathname();
  const originalTextMap = useRef(new WeakMap<Text, string>());
  const lastAppliedMap = useRef(new WeakMap<Text, string>());
  const originalPlaceholderMap = useRef(new WeakMap<HTMLElement, string>());
  const lastPlaceholderMap = useRef(new WeakMap<HTMLElement, string>());
  const attemptedKeysRef = useRef(new Set<string>());

  useEffect(() => {
    if (typeof document === "undefined" || !document.body) return;

    let cancelled = false;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    async function applyDomPass() {
      if (cancelled || !document.body) return;

      const textNodes: Text[] = [];
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode(node) {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
            if (parent.closest("[data-no-i18n='true']")) {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          },
        }
      );

      let current = walker.nextNode();
      while (current) {
        textNodes.push(current as Text);
        current = walker.nextNode();
      }

      const inputs = Array.from(
        document.querySelectorAll<HTMLInputElement>(
          "input[placeholder]:not([data-no-i18n='true'])"
        )
      );

      // Se voltou para pt-BR, restaura os textos originais que esta ponte alterou
      if (lang === "pt-BR") {
        for (const node of textNodes) {
          const orig = originalTextMap.current.get(node);
          const lastApplied = lastAppliedMap.current.get(node);
          if (orig !== undefined && node.nodeValue === lastApplied) {
            node.nodeValue = orig;
          }
        }
        for (const inp of inputs) {
          const orig = originalPlaceholderMap.current.get(inp);
          const lastApplied = lastPlaceholderMap.current.get(inp);
          if (orig !== undefined && inp.placeholder === lastApplied) {
            inp.placeholder = orig;
          }
        }
        return;
      }

      const cache = readLocalCache(lang);
      const pendingBatch = new Set<string>();
      const nodeTargets: Array<{
        node: Text;
        lead: string;
        core: string;
        trail: string;
      }> = [];

      for (const node of textNodes) {
        const val = node.nodeValue ?? "";
        if (!val.trim()) continue;

        // Se o React já trocou o texto via @moova/i18n por conta própria, atualiza a base!
        const prevApplied = lastAppliedMap.current.get(node);
        let base = originalTextMap.current.get(node);
        if (base === undefined || (prevApplied !== undefined && val !== prevApplied)) {
          base = val;
          originalTextMap.current.set(node, base);
        }

        if (shouldSkipText(base)) continue;

        const match = base.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!match) continue;
        const [, lead, core, trail] = match;

        const localTranslated =
          cache[core] ??
          (translateDynamicText(core, lang) !== core
            ? translateDynamicText(core, lang)
            : undefined);

        if (localTranslated && localTranslated !== core) {
          const nextVal = `${lead}${localTranslated}${trail}`;
          if (node.nodeValue !== nextVal) {
            node.nodeValue = nextVal;
            lastAppliedMap.current.set(node, nextVal);
          }
        } else if (
          !attemptedKeysRef.current.has(`${lang}:${core}`) &&
          /[à-úÀ-Ú]|(\b(para|com|sem|você|seu|sua|meus|minha|todos|todas|mais|menos|como|fazer|coisas|casas|estados|parceiros|agenda|festas|noite|hoje|semana|grátis|gratuito|evento|eventos|ingresso|ingressos|lote|lotes|restaurantes|locais|ajuda|voltar|entrar|fechar|abrir|comprar|reservar|avaliações|carteira|galera|produtor|portaria|estacionamento|salvar|criar|ver|onde|quem)\b)/i.test(
            core
          )
        ) {
          // Só envia ao backend 1 única vez por sessão strings que aparentam estar em português
          pendingBatch.add(core);
          nodeTargets.push({ node, lead, core, trail });
        }
      }

      for (const inp of inputs) {
        const ph = inp.placeholder ?? "";
        if (!ph.trim()) continue;
        const prevApplied = lastPlaceholderMap.current.get(inp);
        let base = originalPlaceholderMap.current.get(inp);
        if (base === undefined || (prevApplied !== undefined && ph !== prevApplied)) {
          base = ph;
          originalPlaceholderMap.current.set(inp, base);
        }
        if (shouldSkipText(base)) continue;
        const cached = cache[base];
        if (cached && cached !== base) {
          inp.placeholder = cached;
          lastPlaceholderMap.current.set(inp, cached);
        } else if (
          !attemptedKeysRef.current.has(`${lang}:${base}`) &&
          /[à-úÀ-Ú]|(\b(buscar|digite|seu|evento|nome|cupom)\b)/i.test(base)
        ) {
          pendingBatch.add(base);
        }
      }

      if (pendingBatch.size === 0 || cancelled) return;

      const batchToSend = Array.from(pendingBatch).slice(0, 60);
      for (const k of batchToSend) {
        attemptedKeysRef.current.add(`${lang}:${k}`);
      }

      try {
        const res = await fetch("/api/i18n/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "batch",
            targetLang: lang,
            texts: batchToSend,
          }),
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          ok?: boolean;
          translations?: Record<string, string>;
        };
        if (!data.ok || !data.translations) return;

        let changed = false;
        for (const [k, v] of Object.entries(data.translations)) {
          if (v && v !== k) {
            cache[k] = v;
            changed = true;
          }
        }
        if (changed) writeLocalCache(lang, cache);

        for (const item of nodeTargets) {
          const translated = data.translations[item.core];
          if (translated && translated !== item.core) {
            const nextVal = `${item.lead}${translated}${item.trail}`;
            item.node.nodeValue = nextVal;
            lastAppliedMap.current.set(item.node, nextVal);
          }
        }
        for (const inp of inputs) {
          const base = originalPlaceholderMap.current.get(inp);
          if (base && data.translations[base] && data.translations[base] !== base) {
            inp.placeholder = data.translations[base];
            lastPlaceholderMap.current.set(inp, data.translations[base]);
          }
        }
      } catch {
        // Silencioso offline
      }
    }

    const schedulePass = (delayMs = 220) => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (cancelled) return;
        // Nunca altera nós de texto antes do documento concluir o streaming/hidratação do React
        if (document.readyState !== "complete") {
          schedulePass(350);
          return;
        }
        void applyDomPass();
      }, delayMs);
    };

    // Aguarda a hidratação completa dos Suspense boundaries antes da primeira varredura
    let hydrationSettled = false;
    const initialTimer = setTimeout(() => {
      hydrationSettled = true;
      schedulePass(80);
    }, 650);

    const observer = new MutationObserver(() => {
      if (hydrationSettled && lang !== "pt-BR") {
        schedulePass(220);
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      cancelled = true;
      clearTimeout(initialTimer);
      if (debounceTimer) clearTimeout(debounceTimer);
      observer.disconnect();
    };
  }, [lang, pathname]);

  return null;
}
