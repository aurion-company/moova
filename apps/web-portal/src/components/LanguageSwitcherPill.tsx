"use client";

import { LANG_OPTIONS, useMoovaLang, writeLangCookie } from "@/lib/i18n";

export function LanguageSwitcherPill({
  isDark = true,
}: {
  isDark?: boolean;
}) {
  const activeLang = useMoovaLang();

  return (
    <div
      data-no-i18n="true"
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center gap-1 p-1 rounded-full border text-[11px] font-black transition-colors ${
        isDark
          ? "bg-white/[0.06] border-white/15 text-zinc-200"
          : "bg-white border-zinc-200 text-zinc-700 shadow-xs"
      }`}
    >
      {LANG_OPTIONS.map((opt) => {
        const active = opt.code === activeLang;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => writeLangCookie(opt.code, true)}
            title={opt.label}
            className={`px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer transition-all ${
              active
                ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm"
                : isDark
                  ? "hover:bg-white/10 text-zinc-300"
                  : "hover:bg-zinc-100 text-zinc-600"
            }`}
          >
            <span>{opt.flag}</span>
            <span>{opt.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
