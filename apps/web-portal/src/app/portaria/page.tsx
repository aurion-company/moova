import type { Metadata, Viewport } from "next";
import MoovaProPwaClient from "@/components/MoovaProPwaClient";

export const metadata: Metadata = {
  title: "MOOVA Pro — Portaria, PDV & Produtor",
  description:
    "App PWA unificado MOOVA para Check-in Offline na Portaria, PDV / Bar Digital & Retirada de Merch e Painel do Produtor em tempo real.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MOOVA Pro",
  },
};

export const viewport: Viewport = {
  themeColor: "#7C3AED",
};

export default function PortariaPage() {
  return <MoovaProPwaClient />;
}
