import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Outfit, Space_Grotesk, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { AccessibilityDock } from "@/components/AccessibilityDock";
import { FontScopeController } from "@/components/FontScopeController";
import { GlobalNavbar } from "@/components/GlobalNavbar";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "MOOVA — Ingressos, Gastronomia & Rolês em Brasília",
  description:
    "Bilheteria inteligente, guia gastronômico com avaliações verificadas, Moova Squad e clube de cashback Moovs.",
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
      className={`${outfit.variable} ${spaceGrotesk.variable} ${inter.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-[100dvh] flex flex-col bg-[#FAF9F6] text-[#141416] font-sans selection:bg-violet-500/30 transition-colors duration-300">
        <Suspense fallback={null}>
          <FontScopeController />
          <AccessibilityDock />
          <GlobalNavbar />
        </Suspense>
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
