import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";

const ASSETS = [
  {
    name: "Logo Colorida (Light Mode)",
    file: "/brand/Color.svg",
    darkBg: false,
  },
  {
    name: "Logo Branca (Dark Mode)",
    file: "/brand/White.svg",
    darkBg: true,
  },
  {
    name: "Logo Preta (Monocromática)",
    file: "/brand/Black.svg",
    darkBg: false,
  },
  {
    name: "Símbolo / Favicon Oficial",
    file: "/brand/Favicon.svg",
    darkBg: true,
  },
];

export default function PressKitPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <span className="text-xs font-bold text-zinc-500">Press Kit Oficial</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 space-y-10">
        <section className="max-w-2xl space-y-3">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Press Kit & Identidade Visual
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Baixe os arquivos oficiais da marca <strong>MOOVA</strong> em formato vetorial (SVG) para uso em imprensa, flyers de eventos e materiais de parceiros.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {ASSETS.map((asset) => (
            <div
              key={asset.name}
              className="rounded-2xl overflow-hidden border border-zinc-200 bg-white shadow-sm flex flex-col"
            >
              <div
                className={`h-44 flex items-center justify-center p-8 ${
                  asset.darkBg ? "bg-[#0A0A0C]" : "bg-[#FAF9F6]"
                }`}
              >
                <img
                  src={asset.file}
                  alt={asset.name}
                  className="max-h-14 w-auto object-contain"
                />
              </div>
              <div className="p-4 flex items-center justify-between border-t border-zinc-100">
                <p className="font-bold text-sm">{asset.name}</p>
                <a
                  href={asset.file}
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141416] hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Baixar SVG
                </a>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
