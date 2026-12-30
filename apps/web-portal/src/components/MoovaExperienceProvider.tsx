"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";
import { Command } from "cmdk";
import {
  Search,
  Ticket,
  Utensils,
  Wallet,
  Users,
  Sparkles,
  Car,
  Code2,
  ScanLine,
  Building2,
  X,
} from "lucide-react";
import { MoovaDomI18nBridge } from "@/components/MoovaDomI18nBridge";

const QUICK_ROUTES = [
  {
    group: "Explorar & Comprar",
    items: [
      { label: "Eventos, Shows & Festas", href: "/", icon: Ticket, keywords: "home eventos shows festas ingressos" },
      { label: "Guia Gastronômico & Reservas", href: "/gastronomia", icon: Utensils, keywords: "restaurantes comida reservas brunch" },
      { label: "Minha Carteira Digital (Wallet NFC)", href: "/wallet", icon: Wallet, keywords: "carteira qr nfc apple google moovs reembolso" },
      { label: "Moova Squads (Grupos & Rateio)", href: "/squads", icon: Users, keywords: "amigos galera enquete rateio" },
      { label: "Moova Pass VIP (Cashback & Taxa Zero)", href: "/moova-pass", icon: Sparkles, keywords: "assinatura vip clube descontos" },
    ],
  },
  {
    group: "Produtor & Operação B2B",
    items: [
      { label: "Painel do Parceiro + AI Event Builder", href: "/parceiro", icon: Building2, keywords: "produtor b2b ia lotes bordero financeiro" },
      { label: "Desenhador de Estacionamento", href: "/parceiro/estacionamento-builder", icon: Car, keywords: "estacionamento vagas mapa parking" },
      { label: "Portaria & Validador QR", href: "/portaria", icon: ScanLine, keywords: "portaria checkin scanner offline" },
      { label: "Portal Developers (API v1 & OpenAPI)", href: "/developers", icon: Code2, keywords: "api webhook openapi swagger dev" },
    ],
  },
] as const;

function detectInAppBrowser(ua: string): string | null {
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "Facebook";
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return "TikTok";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  if (/LinkedInApp/i.test(ua)) return "LinkedIn";
  if (/Line\//i.test(ua)) return "Line";
  if (/Snapchat/i.test(ua)) return "Snapchat";
  return null;
}

export function MoovaExperienceProvider() {
  const router = useRouter();
  const [cmdOpen, setCmdOpen] = useState(false);

  // 1. Blindagem iOS / In-App Browser (Patrocinados) com scroll 100% nativo
  useEffect(() => {
    if (typeof window === "undefined") return;

    const ua = navigator.userAgent || "";
    const inAppName = detectInAppBrowser(ua);

    if (inAppName) {
      document.documentElement.classList.add("moova-inapp-webview");
      document.documentElement.dataset.inappBrowser = inAppName;
    }

    // Garante que o scroll da página nunca fique travado por bibliotecas de smooth scroll
    document.documentElement.style.overflowY = "";
    document.body.style.overflowY = "";
  }, []);

  // 2. Atalho global Ctrl+K / Cmd+K para Command Palette (cmdk)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function navigateTo(href: string, label: string) {
    setCmdOpen(false);
    router.push(href);
    toast.info(`Abrindo ${label}`, { duration: 1800 });
  }

  return (
    <>
      <MoovaDomI18nBridge />
      <Toaster
        position="bottom-right"
        richColors
        theme="dark"
        toastOptions={{
          style: {
            background: "rgba(18, 18, 24, 0.94)",
            border: "1px solid rgba(255,255,255,0.12)",
            backdropFilter: "blur(12px)",
          },
        }}
      />

      {cmdOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-[#121218] border border-white/15 shadow-2xl overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <Command label="Busca rápida MOOVA">
              <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-white/10">
                <Search className="w-4 h-4 text-violet-400 shrink-0" />
                <Command.Input
                  autoFocus
                  placeholder="Buscar eventos, carteira NFC, estacionamento, IA..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <Command.List className="max-h-[360px] overflow-y-auto p-2 space-y-2">
                <Command.Empty className="py-8 text-center text-xs text-zinc-500">
                  Nenhum atalho encontrado. Tente &quot;wallet&quot;, &quot;estacionamento&quot; ou &quot;parceiro&quot;.
                </Command.Empty>

                {QUICK_ROUTES.map((group) => (
                  <Command.Group
                    key={group.group}
                    heading={group.group}
                    className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-zinc-500"
                  >
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Command.Item
                          key={item.href}
                          value={`${item.label} ${item.keywords}`}
                          onSelect={() => navigateTo(item.href, item.label)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-zinc-200 cursor-pointer aria-selected:bg-violet-600/25 aria-selected:text-white transition-colors"
                        >
                          <Icon className="w-4 h-4 text-violet-400 shrink-0" />
                          <span>{item.label}</span>
                        </Command.Item>
                      );
                    })}
                  </Command.Group>
                ))}
              </Command.List>

              <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-zinc-500">
                <span>Navegue com ↑↓ e Enter</span>
                <span className="font-mono">Ctrl + K / Esc</span>
              </div>
            </Command>
          </div>
        </div>
      )}
    </>
  );
}
