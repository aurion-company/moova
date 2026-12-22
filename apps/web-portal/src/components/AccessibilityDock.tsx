"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Accessibility,
  Hand,
  ScanFace,
  X,
  Plus,
  Minus,
  Contrast,
  RotateCcw,
  CameraOff,
  ArrowUp,
  ArrowDown,
  Sun,
  Moon,
} from "lucide-react";

declare global {
  interface Window {
    VLibras?: {
      Widget: new (url: string) => unknown;
    };
  }
}

const HIDDEN_PREFIXES = ["/admin", "/mestre", "/parceiro", "/portaria", "/promoter"];

export function AccessibilityDock() {
  const pathname = usePathname() || "";
  const isHiddenRoute = HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const [panelOpen, setPanelOpen] = useState(false);
  const [librasActive, setLibrasActive] = useState(false);
  const [librasLoaded, setLibrasLoaded] = useState(false);
  const [faceNavActive, setFaceNavActive] = useState(false);
  const [faceError, setFaceError] = useState<string | null>(null);
  const [fontScale, setFontScale] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light");
  const themeHydratedRef = useRef(false);

  // Sincroniza tema salvo sem sobrescrever no primeiro render (protegido contra SecurityError no iOS/Instagram WebView)
  useEffect(() => {
    let initial: "light" | "dark" = "light";
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "dark" || saved === "light") {
        initial = saved;
      }
    } catch {
      // WebView restrito (Instagram/iOS Private) — mantém padrão light
    }
    themeHydratedRef.current = true;
    setThemeMode(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    document.documentElement.dataset.theme = initial;
    window.dispatchEvent(
      new CustomEvent("moova-theme-change", { detail: initial })
    );
  }, []);

  useEffect(() => {
    if (!themeHydratedRef.current) return;
    document.documentElement.classList.toggle("dark", themeMode === "dark");
    document.documentElement.dataset.theme = themeMode;
    try {
      window.localStorage.setItem("moova-theme", themeMode);
    } catch {
      // WebView restrito
    }
    window.dispatchEvent(
      new CustomEvent("moova-theme-change", { detail: themeMode })
    );
  }, [themeMode]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Atalho de teclado Alt+P
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.altKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPanelOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Aplica escala de fonte e alto contraste no documento
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
    document.documentElement.style.filter = highContrast
      ? "contrast(1.25) saturate(1.1)"
      : "";
  }, [fontScale, highContrast]);

  // Carrega VLibras Oficial do Governo Federal sob demanda
  useEffect(() => {
    if (!librasActive) return;

    if (!librasLoaded) {
      const existing = document.getElementById("vlibras-plugin-script");
      if (!existing) {
        const script = document.createElement("script");
        script.id = "vlibras-plugin-script";
        script.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
        script.async = true;
        script.onload = () => {
          if (window.VLibras) {
            new window.VLibras.Widget("https://vlibras.gov.br/app");
            setLibrasLoaded(true);
            setTimeout(() => {
              const btn = document.querySelector<HTMLElement>(
                "[vw-access-button]"
              );
              btn?.click();
            }, 400);
          }
        };
        document.body.appendChild(script);
      } else {
        setLibrasLoaded(true);
        const btn = document.querySelector<HTMLElement>("[vw-access-button]");
        btn?.click();
      }
    } else {
      const btn = document.querySelector<HTMLElement>("[vw-access-button]");
      btn?.click();
    }
  }, [librasActive, librasLoaded]);

  // Ativa / desativa Webcam real para Navegação por Face
  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      setFaceError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setFaceError("Navegador não suporta acesso à câmera.");
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: "user" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setFaceError("Permissão de câmera negada ou indisponível.");
      }
    }

    if (faceNavActive) {
      startCamera();
    } else if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [faceNavActive]);

  function resetAll() {
    setFontScale(100);
    setHighContrast(false);
    setLibrasActive(false);
    setFaceNavActive(false);
  }

  if (isHiddenRoute) return null;

  return (
    <>
      {/* Container Oficial do VLibras */}
      <div
        // @ts-expect-error atributos customizados oficiais do VLibras
        vw="true"
        className={librasActive ? "enabled" : "hidden"}
      >
        <div vw-access-button="true" className="active" />
        <div vw-plugin-wrapper="true">
          <div className="vw-plugin-top-wrapper" />
        </div>
      </div>

      {/* Dock Flutuante Esquerdo (Paleta MOOVA: Obsidian / Violet / Amber) */}
      <div
        aria-label="Recursos de Acessibilidade"
        className="fixed left-3 top-1/2 -translate-y-1/2 z-50 flex flex-col items-start gap-2.5"
      >
        {/* 1. Acessibilidade (Alt+P) */}
        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          className="group flex items-center cursor-pointer focus:outline-none"
          title="Acessibilidade (Alt+P)"
        >
          <span
            className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ring-1 backdrop-blur-md transition-all group-hover:scale-105 ${
              panelOpen
                ? "bg-violet-600 text-white ring-violet-400/60"
                : themeMode === "light"
                  ? "bg-white/95 text-[#141416] ring-zinc-200 hover:bg-[#141416] hover:text-white"
                  : "bg-[#141416]/90 text-zinc-200 ring-white/15 hover:bg-violet-600 hover:text-white"
            }`}
          >
            <Accessibility className="w-5 h-5" />
          </span>
          <span className="-ml-3 pl-5 pr-4 py-1.5 rounded-r-full bg-[#141416]/95 text-white text-xs font-bold shadow-md max-w-0 opacity-0 overflow-hidden whitespace-nowrap group-hover:max-w-[200px] group-hover:opacity-100 transition-all duration-300">
            Acessibilidade (Alt+P)
          </span>
        </button>

        {/* 2. Libras (VLibras Oficial) */}
        <button
          type="button"
          onClick={() => setLibrasActive((v) => !v)}
          className="group flex items-center cursor-pointer focus:outline-none"
          title="Intérprete de Libras (VLibras)"
        >
          <span
            className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ring-1 backdrop-blur-md transition-all group-hover:scale-105 ${
              librasActive
                ? "bg-violet-600 text-white ring-violet-400/60"
                : themeMode === "light"
                  ? "bg-white/95 text-[#141416] ring-zinc-200 hover:bg-[#141416] hover:text-white"
                  : "bg-[#141416]/90 text-zinc-200 ring-white/15 hover:bg-violet-600 hover:text-white"
            }`}
          >
            <Hand className="w-5 h-5" />
          </span>
          <span className="-ml-3 pl-5 pr-4 py-1.5 rounded-r-full bg-[#141416]/95 text-white text-xs font-bold shadow-md max-w-0 opacity-0 overflow-hidden whitespace-nowrap group-hover:max-w-[160px] group-hover:opacity-100 transition-all duration-300">
            Libras {librasActive ? "• VLibras" : ""}
          </span>
        </button>

        {/* 3. Navegação por face (Webcam Real) */}
        <button
          type="button"
          onClick={() => setFaceNavActive((v) => !v)}
          className="group flex items-center cursor-pointer focus:outline-none"
          title="Navegação por face"
        >
          <span
            className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shadow-lg ring-1 backdrop-blur-md transition-all group-hover:scale-105 ${
              faceNavActive
                ? "bg-violet-600 text-white ring-violet-400/60"
                : themeMode === "light"
                  ? "bg-white/95 text-[#141416] ring-zinc-200 hover:bg-[#141416] hover:text-white"
                  : "bg-[#141416]/90 text-zinc-200 ring-white/15 hover:bg-violet-600 hover:text-white"
            }`}
          >
            <ScanFace className="w-5 h-5" />
          </span>
          <span className="-ml-3 pl-5 pr-4 py-1.5 rounded-r-full bg-[#141416]/95 text-white text-xs font-bold shadow-md max-w-0 opacity-0 overflow-hidden whitespace-nowrap group-hover:max-w-[190px] group-hover:opacity-100 transition-all duration-300">
            Navegação por face {faceNavActive ? "• Ativa" : ""}
          </span>
        </button>

        {/* 4. Light / Dark Mode (Paleta MOOVA com borda gradiente roxo/âmbar) */}
        <button
          type="button"
          onClick={() =>
            setThemeMode((m) => (m === "light" ? "dark" : "light"))
          }
          className="group flex items-center cursor-pointer focus:outline-none mt-1"
          title={
            themeMode === "light"
              ? "Ativar Modo Escuro"
              : "Ativar Light Mode"
          }
        >
          <span className="relative z-10 p-[1.5px] rounded-full bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-amber-400 shadow-lg transition-transform group-hover:scale-105">
            <span
              className={`w-9 h-9 rounded-full flex items-center justify-center ${
                themeMode === "light"
                  ? "bg-[#141416] text-amber-300"
                  : "bg-white text-violet-600"
              }`}
            >
              {themeMode === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </span>
          </span>
          <span className="-ml-3 pl-5 pr-4 py-1.5 rounded-r-full bg-[#141416]/95 text-white text-xs font-bold shadow-md max-w-0 opacity-0 overflow-hidden whitespace-nowrap group-hover:max-w-[160px] group-hover:opacity-100 transition-all duration-300">
            {themeMode === "light" ? "Modo Escuro" : "Light Mode"}
          </span>
        </button>
      </div>

      {/* Painel de Controles de Acessibilidade (Alt+P) */}
      {panelOpen && (
        <div className="fixed left-16 top-1/2 -translate-y-1/2 z-50 w-72 rounded-2xl bg-[#111318] text-white border border-white/15 shadow-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Acessibilidade (Alt+P)
            </h3>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="p-1 rounded-lg bg-white/5 hover:bg-white/15 cursor-pointer"
              aria-label="Fechar painel de acessibilidade"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-zinc-400">
              Tamanho do texto ({fontScale}%)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(85, s - 10))}
                className="py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" /> A-
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(130, s + 10))}
                className="py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> A+
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setHighContrast((c) => !c)}
            className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-between border cursor-pointer ${
              highContrast
                ? "bg-[#005A7A] border-cyan-400 text-white"
                : "bg-white/5 border-white/10 text-zinc-300"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Contrast className="w-4 h-4" /> Alto Contraste
            </span>
            <span>{highContrast ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={resetAll}
            className="w-full py-2 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restaurar padrão
          </button>
        </div>
      )}

      {/* HUD Flutuante da Navegação por Face (Webcam Real) */}
      {faceNavActive && (
        <div className="fixed bottom-4 left-4 z-50 w-64 rounded-2xl bg-[#111318] text-white border border-cyan-500/40 shadow-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-cyan-300 inline-flex items-center gap-1.5">
              <ScanFace className="w-4 h-4" /> Navegação por Face
            </span>
            <button
              type="button"
              onClick={() => setFaceNavActive(false)}
              className="p-1 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
              aria-label="Desativar navegação por face"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {faceError ? (
            <div className="rounded-xl bg-red-500/15 border border-red-500/30 p-3 text-[11px] text-red-200 flex items-center gap-2">
              <CameraOff className="w-4 h-4 shrink-0" />
              <span>{faceError}</span>
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-video border border-white/10">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              <span className="absolute bottom-1.5 left-2 text-[10px] px-2 py-0.5 rounded bg-black/70 text-lime-300 font-bold">
                Câmera ativa
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                window.scrollBy({ top: -350, behavior: "smooth" })
              }
              className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" /> Subir
            </button>
            <button
              type="button"
              onClick={() =>
                window.scrollBy({ top: 350, behavior: "smooth" })
              }
              className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" /> Descer
            </button>
          </div>
        </div>
      )}
    </>
  );
}
