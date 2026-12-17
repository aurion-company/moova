"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, MessageCircle, ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Onde estão meus ingressos?",
    a: "Todos os seus ingressos ficam disponíveis na sua Carteira Digital (/wallet) com QR Code Dinâmico TOTP que renova a cada 15 segundos para evitar fraudes.",
  },
  {
    q: "Como transferir meu ingresso gratuitamente?",
    a: "Acesse /wallet, clique em 'Transferir' no ingresso ativo e informe o e-mail do amigo. A transferência é gratuita e imediata.",
  },
  {
    q: "Como funciona a Fila Oficial de Revenda?",
    a: "Se não puder ir ao evento, clique em 'Revender' na sua Wallet. Assim que outro usuário comprar, o valor é creditado via Pix ou em Moovs.",
  },
  {
    q: "Qual a regra de cancelamento e reembolso?",
    a: "Conforme o Art. 49 do Código de Defesa do Consumidor, você pode solicitar cancelamento em até 7 dias corridos após a compra (desde que até 48h antes do evento).",
  },
  {
    q: "Como usar meu saldo de Moovs (cashback)?",
    a: "Você acumula de 3% a 5% em Moovs em cada ingresso e pode abater em novas compras acima de R$ 50,00 ou gerar vouchers em restaurantes parceiros.",
  },
];

export default function AjudaPage() {
  const [query, setQuery] = useState("");
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <span className="text-xs font-bold text-zinc-500">Central de Ajuda</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 space-y-8">
        <section className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Como podemos ajudar você?
          </h1>
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-zinc-200 shadow-xs">
            <Search className="w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busque por ingresso, transferência, Pix, Moovs..."
              className="w-full text-sm outline-none bg-transparent"
            />
          </div>
        </section>

        <section className="space-y-3">
          {filtered.map((item, idx) => (
            <div
              key={item.q}
              className="rounded-2xl bg-white border border-zinc-200 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    openIdx === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openIdx === idx && (
                <p className="px-5 pb-5 text-xs sm:text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </section>

        <section className="rounded-3xl bg-[#220B35] text-white p-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold text-base">Ainda precisa de suporte?</p>
            <p className="text-xs text-purple-200/80">
              Atendimento humano pelo WhatsApp, todos os dias.
            </p>
          </div>
          <a
            href="https://wa.me/5561999990000"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#220B35] text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" /> Chamar no WhatsApp
          </a>
        </section>
      </main>
    </div>
  );
}
