import type { Metadata } from "next";
import { Space_Grotesk, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { AccessibilityDock } from "@/components/AccessibilityDock";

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
  icons: {
    icon: "/brand/Favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${inter.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#141416] font-sans selection:bg-violet-500/30 transition-colors duration-300">
        <AccessibilityDock />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
