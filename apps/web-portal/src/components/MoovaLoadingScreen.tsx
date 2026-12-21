"use client";

interface MoovaLoadingScreenProps {
  label?: string;
}

export function MoovaLoadingScreen({ label = "Carregando..." }: MoovaLoadingScreenProps) {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center gap-5 bg-[#FAF9F6] dark:bg-[#0A0A0C] text-[#141416] dark:text-white px-6 transition-colors">
      <div className="relative flex flex-col items-center gap-3.5">
        {/* Glow sutil com as cores da logo MOOVA (roxo + âmbar) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full bg-gradient-to-r from-violet-600/15 via-fuchsia-500/10 to-amber-400/15 blur-2xl animate-pulse"
        />

        {/* Logo MOOVA (Color no Light Mode, White no Dark Mode) */}
        <img
          src="/brand/Color.svg"
          alt="MOOVA"
          className="relative h-12 sm:h-14 w-auto object-contain dark:hidden animate-pulse"
        />
        <img
          src="/brand/White.svg"
          alt="MOOVA"
          className="relative hidden dark:block h-12 sm:h-14 w-auto object-contain animate-pulse"
        />

        {/* Barra de progresso animada roxo -> âmbar */}
        <div className="relative w-36 h-1 rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
          <div className="moova-loading-bar h-full w-1/2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400" />
        </div>

        <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">
          {label}
        </p>
      </div>
    </div>
  );
}
