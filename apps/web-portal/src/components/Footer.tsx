import Link from "next/link";
import { ArrowUpRight, Smartphone, Play, Globe } from "lucide-react";

const PARTNER_LOGOS = [
  "BSB PULSE",
  "ORLA CLUB",
  "CASA CERRADO",
  "PONTÃO BSB",
  "KURO IZAKAYA",
  "CCBB TEATRO",
];

const COLUMNS = [
  {
    title: "SOBRE",
    links: [
      { label: "Sou produtor", href: "/para-produtores" },
      { label: "Moova para Restaurantes", href: "/para-produtores" },
      { label: "Moova Pass VIP", href: "/moova-pass" },
      { label: "Sorteios Exclusivos", href: "/sorteios" },
      { label: "Minha Galera (Grupos)", href: "/squads" },
      { label: "Trabalhe conosco 🚀", href: "/carreiras" },
      { label: "Press kit", href: "/press-kit" },
    ],
  },
  {
    title: "REGIÕES EM BRASÍLIA",
    links: [
      { label: "Asa Sul", href: "/regioes/asa-sul" },
      { label: "Asa Norte", href: "/regioes/asa-norte" },
      { label: "Lago Sul & Pontão", href: "/regioes/lago-sul" },
      { label: "Setor de Clubes", href: "/regioes/setor-de-clubes" },
      { label: "Sudoeste & Noroeste", href: "/regioes/sudoeste" },
      { label: "Ver tudo", href: "/cidades/brasilia", underline: true },
    ],
  },
  {
    title: "PRINCIPAIS PARCEIROS",
    links: [
      { label: "Seja um Parceiro Oficial", href: "/para-produtores" },
      { label: "Casas & Festivais em BSB", href: "/cidades/brasilia" },
      { label: "Restaurantes Verificados", href: "/cidades/brasilia" },
      { label: "Ver tudo", href: "/cidades/brasilia", underline: true },
    ],
  },
  {
    title: "EXPERIÊNCIAS",
    links: [
      { label: "Explorar Eventos", href: "/" },
      { label: "Sorteios Moova Pass", href: "/sorteios" },
      { label: "Minha Galera & Matches", href: "/squads" },
      { label: "Carteira & Moovs", href: "/wallet" },
      { label: "Ver tudo", href: "/", underline: true },
    ],
  },
  {
    title: "SUPORTE",
    links: [
      { label: "Central de ajuda", href: "/ajuda" },
      { label: "Entre em contato conosco", href: "/contato" },
      { label: "Denunciar conteúdo", href: "/denunciar" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#0A0A0C] text-[#FAFAFC] border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 space-y-12">
        {/* 1. APROVADO POR PRODUTORES */}
        <div className="space-y-7 text-center">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-300">
            Aprovado por produtores e restaurantes de Brasília
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {PARTNER_LOGOS.map((name) => (
              <span
                key={name}
                className="text-lg sm:text-xl font-black tracking-tighter text-zinc-500 hover:text-zinc-300 transition-colors select-none"
              >
                {name}
              </span>
            ))}
          </div>
        </div>

        {/* Linha degradê neon estilo Shotgun */}
        <div className="h-[1px] w-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 opacity-80" />

        {/* 2. BRAND + CTA PROMOVA SEU EVENTO */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2"
            aria-label="MOOVA"
          >
            <img
              src="/brand/White.svg"
              alt="MOOVA"
              className="h-7 w-auto object-contain"
            />
          </Link>

          <Link
            href="/para-produtores"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/20 hover:border-white/50 text-[11px] font-black uppercase tracking-wider text-white transition-colors"
          >
            <span>Promova seu evento</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3. GRID 5 COLUNAS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3">
              <h3 className="text-[11px] font-black uppercase tracking-wider text-white">
                {col.title}
              </h3>
              <ul className="space-y-2">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`text-xs text-zinc-400 hover:text-white transition-colors ${
                        item.underline ? "underline underline-offset-4" : ""
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 4. COMUNIDADE (APP STORE / PLAY STORE) & REDES SOCIAIS */}
        <div className="flex flex-wrap items-center justify-between gap-6 pt-4">
          <div className="space-y-3">
            <p className="text-[11px] font-black uppercase tracking-wider text-white">
              Entre na comunidade
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold cursor-pointer transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                <span>App Store</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Store</span>
              </button>
            </div>
          </div>

          <div className="space-y-3 sm:text-right">
            <p className="text-[11px] font-black uppercase tracking-wider text-white">
              Nossas redes sociais :)
            </p>
            <div className="flex items-center sm:justify-end gap-3 text-xs font-bold text-zinc-300">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 transition-colors"
              >
                Instagram
              </a>
              <a
                href="https://spotify.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 transition-colors"
              >
                Spotify
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        {/* 4.5 BANDEIRAS DE PAGAMENTO (LOGOS SVG OFICIAIS MONOCROMÁTICAS 1 COR) */}
        <div className="py-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-8 sm:gap-12 text-zinc-300">
          {/* VISA (Official Vector Path) */}
          <svg
            viewBox="0 0 780 250"
            className="h-5 w-auto opacity-85 hover:opacity-100 transition-opacity"
            fill="currentColor"
            aria-label="Visa"
          >
            <path d="M293.2 246.3l33.4-195.8h53.3l-33.4 195.8h-53.3zm246.1-191.2c-10.6-4-27.2-8.2-47.9-8.2-52.8 0-90 26.6-90.2 64.7-.3 28.2 26.6 43.9 46.9 53.3 20.8 9.6 27.8 15.8 27.7 24.4-.1 13.2-16.6 19.2-32 19.2-21.4 0-32.8-3-50.3-10.2l-6.9-3.1-7.5 43.8c12.5 5.5 35.6 10.2 59.6 10.5 56.2 0 92.6-26.3 93-67 .2-22.3-14.1-39.3-45-53.3-18.8-9.1-30.3-15.2-30.2-24.4 0-8.2 9.8-16.9 30.9-16.9 17.6-.3 30.4 3.5 40.4 7.5l4.8 2.3 7.7-42.6zm137.4-4.6h-41.2c-12.8 0-22.3 3.5-27.9 16.3l-79.2 179.5h56l11.2-29.3h68.4c1.6 6.8 6.5 29.3 6.5 29.3h49.5l-43.3-195.8zm-65.8 126.4c4.4-11.2 21.3-54.8 21.3-54.8-.3.5 4.4-11.3 7.1-18.7l3.6 16.9s10.2 46.8 12.4 56.6h-44.4zM232.9 50.5L180.7 184l-5.6-27.1c-9.7-31.3-40-65.2-73.9-82.2l47.8 171.5h56.4l83.9-195.7h-56.4z" />
            <path d="M131.9 50.5H45.8l-.7 4.1c66.9 16.2 111.2 55.3 129.6 102.3l-18.7-90c-3.2-12.3-12.5-16-24.1-16.4z" />
          </svg>

          {/* Mastercard (Official Overlapping Circles Monochrome) */}
          <svg
            viewBox="0 0 132 42"
            className="h-7 w-auto opacity-85 hover:opacity-100 transition-opacity"
            fill="currentColor"
            aria-label="Mastercard"
          >
            <circle cx="51" cy="14" r="12" fill="currentColor" fillOpacity="0.9" />
            <circle cx="71" cy="14" r="12" fill="currentColor" fillOpacity="0.55" />
            <text
              x="61"
              y="38"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              letterSpacing="0.4"
            >
              mastercard
            </text>
          </svg>

          {/* American Express (Logo Original SVG 1 Cor) */}
          <img
            src="/brand/amex.svg"
            alt="American Express"
            className="h-7 w-auto object-contain brightness-0 invert opacity-85 hover:opacity-100 transition-opacity"
          />

          {/* Elo (Official Monochrome Mark) */}
          <svg
            viewBox="0 0 100 38"
            className="h-6 w-auto opacity-85 hover:opacity-100 transition-opacity"
            fill="currentColor"
            aria-label="Elo"
          >
            <path d="M21.8 11.2c-6.4 0-11.3 4.8-11.3 11.1 0 6.5 4.9 11.2 11.6 11.2 4.6 0 8.2-2.1 10-5.4l-4.5-2.6c-1 1.7-2.9 2.9-5.4 2.9-3.2 0-5.7-1.9-6.2-4.8h16.6c.2-.9.3-1.8.3-2.6 0-5.7-4.5-9.8-11.1-9.8zm-5.7 8.4c.6-2.5 2.7-4 5.5-4 2.9 0 5 1.5 5.4 4H16.1zm24.4 13.4V5h5.8v28h-5.8zm23.7-21.8c-6.7 0-11.8 4.8-11.8 11.2s5.1 11.2 11.8 11.2 11.8-4.8 11.8-11.2-5.1-11.2-11.8-11.2zm0 17.2c-3.4 0-6-2.5-6-6s2.6-6 6-6 6 2.5 6 6-2.6 6-6 6z" />
          </svg>

          {/* Hipercard (Official Italic Emblem Monochrome) */}
          <svg
            viewBox="0 0 112 32"
            className="h-6 w-auto opacity-85 hover:opacity-100 transition-opacity"
            fill="currentColor"
            aria-label="Hipercard"
          >
            <path
              d="M6 2h100c2.2 0 4 1.8 4 4v20c0 2.2-1.8 4-4 4H6c-2.2 0-4-1.8-4-4V6c0-2.2 1.8-4 4-4z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <text
              x="56"
              y="21"
              textAnchor="middle"
              fontSize="15"
              fontWeight="800"
              fontStyle="italic"
              letterSpacing="-0.3"
            >
              Hipercard
            </text>
          </svg>

          {/* PIX (Logo Oficial Transparente 1 Cor) */}
          <img
            src="/brand/pix.png"
            alt="Pix powered by Banco Central"
            className="h-6 w-auto object-contain brightness-0 invert opacity-85 hover:opacity-100 transition-opacity"
          />
        </div>

        {/* 5. BARRA LEGAL INFERIOR */}
        <div className="pt-6 border-t border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] uppercase tracking-wider text-zinc-400">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/legal/termos" className="hover:text-white">
                Termos e condições de uso
              </Link>
              <Link href="/legal/privacidade" className="hover:text-white">
                Política de privacidade
              </Link>
              <Link href="/legal/consumidor" className="hover:text-white">
                Informações para o consumidor
              </Link>
              <Link href="/legal/cookies" className="hover:text-white">
                Política de cookies
              </Link>
              <Link href="/para-produtores" className="hover:text-white">
                Parceiros
              </Link>
            </div>

            <span className="inline-flex items-center gap-1.5 text-zinc-300 font-semibold">
              <Globe className="w-3.5 h-3.5" />
              Português (Brasil)
            </span>
          </div>

          <div className="text-[11px] text-zinc-500 space-y-1">
            <p>
              © 2026 Moova Tickets (moovatickets.com.br). Todos os direitos reservados.
            </p>
            <p className="text-[10px]">
              Bilheteria inteligente, guia gastronômico com avaliações verificadas e clube de cashback Moovs.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
