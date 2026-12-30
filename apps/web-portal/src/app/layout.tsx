import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Outfit } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { AccessibilityDock } from "@/components/AccessibilityDock";
import { GlobalNavbar } from "@/components/GlobalNavbar";
import { MoovaExperienceProvider } from "@/components/MoovaExperienceProvider";
import { ServerLangBoundary } from "@/components/ServerLangBoundary";

import {
  SITE_NAME,
  SITE_URL,
  buildOrganizationJsonLd,
  buildWebSiteJsonLd,
} from "@/lib/seo";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MOOVA — Ingressos, Bar Antecipado, Estacionamento & Gastronomia",
    template: "%s | MOOVA",
  },
  description:
    "Bilheteria inteligente com QR dinâmico antifraude, cardápio de bar antecipado com desconto, mapa de estacionamento oficial, guia gastronômico verificado e cashback Moovs.",
  applicationName: SITE_NAME,
  keywords: [
    "ingressos",
    "shows em brasília",
    "festas",
    "teatro",
    "stand-up",
    "bar digital",
    "estacionamento evento",
    "cashback moovs",
    "moova tickets",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "MOOVA — Ingressos, Bar Antecipado, Estacionamento & Gastronomia",
    description:
      "Compre ingressos com cashback Moovs, veja o cardápio do bar com desconto antecipado e reserve sua vaga no mapa de estacionamento.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MOOVA — Ingressos, Bar Antecipado & Estacionamento",
    description:
      "Bilheteria inteligente, bar sem fila com desconto antecipado, estacionamento oficial e guia gastronômico.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MOOVA",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/brand/Favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF9F6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${outfit.variable} min-h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-[100dvh] flex flex-col bg-[#FAF9F6] text-[#141416] font-sans selection:bg-violet-500/30 transition-colors duration-300"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              buildOrganizationJsonLd(),
              buildWebSiteJsonLd(),
            ]),
          }}
        />
        <Suspense fallback={null}>
          <ServerLangBoundary>
            <AccessibilityDock />
            <GlobalNavbar />
            <MoovaExperienceProvider />
          </ServerLangBoundary>
        </Suspense>
        <div className="flex-1">{children}</div>
        <Suspense fallback={null}>
          <ServerLangBoundary>
            <Footer />
          </ServerLangBoundary>
        </Suspense>
      </body>
    </html>
  );
}
