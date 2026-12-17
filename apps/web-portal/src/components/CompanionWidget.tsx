"use client";

import { useState } from "react";
import Link from "next/link";
import { Users, Sparkles, CheckCircle2, MessageCircle, Gift } from "lucide-react";

interface CompanionWidgetProps {
  targetTitle: string;
  isEditorial?: boolean;
}

const INTERESTED_PEOPLE = [
  {
    id: "p1",
    name: "Diego Nunes",
    initials: "DN",
    bio: "Curto música eletrônica, rooftops e fazer novas amizades em BSB.",
    note: "Vou sozinho(a) e topo rachar Uber ou esquenta antes!",
  },
  {
    id: "p2",
    name: "Carla Ribeiro",
    initials: "CR",
    bio: "Apaixonada por teatro, gastronomia na Asa Sul e shows ao vivo.",
    note: "Bora montar uma mesa ou combinar na entrada?",
  },
  {
    id: "p3",
    name: "Bruno Costa",
    initials: "BC",
    bio: "Assinante Moova Pass • Sempre nos rolês do Lago Sul.",
    note: "Quem anima ir junto pra ganhar o bônus de Moovs?",
  },
];

export function CompanionWidget({
  targetTitle,
  isEditorial = false,
}: CompanionWidgetProps) {
  const [lookingForCompany, setLookingForCompany] = useState(false);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  function toggleMatch(personId: string) {
    setMatchedIds((prev) =>
      prev.includes(personId)
        ? prev.filter((id) => id !== personId)
        : [...prev, personId]
    );
  }

  return (
    <section
      className={`rounded-3xl border p-6 space-y-5 ${
        isEditorial
          ? "bg-white border-[#E7E5E0] text-[#141416] shadow-sm"
          : "bg-gradient-to-br from-[#16161F] to-[#111116] border-violet-500/25 text-white"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-600/20 text-violet-400">
              <Users className="w-3 h-3" /> Foco: Amizade & Companhia
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime-400/15 text-lime-500">
              <Gift className="w-3 h-3" /> +R$ 10 em Moovs no Match
            </span>
          </div>
          <h3 className="text-lg font-black">
            Quer ir em {targetTitle} mas está sem companhia?
          </h3>
          <p className="text-xs opacity-70">
            Conecte-se com pessoas que têm o mesmo interesse neste rolê. Não é app de namoro — é sobre novas amizades e experiências reais.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLookingForCompany((v) => !v)}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
            lookingForCompany
              ? "bg-lime-400 text-zinc-950"
              : "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25"
          }`}
        >
          {lookingForCompany ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Buscando Companhia (Ativo)
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" /> Procuro Companhia para este rolê
            </>
          )}
        </button>
      </div>

      {/* Lista de pessoas interessadas no mesmo rolê */}
      {lookingForCompany && (
        <div className="space-y-3 pt-2 border-t border-current/10">
          <p className="text-xs font-bold opacity-75">
            Pessoas interessadas neste mesmo rolê ({INTERESTED_PEOPLE.length}):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {INTERESTED_PEOPLE.map((person) => {
              const isMatched = matchedIds.includes(person.id);
              return (
                <div
                  key={person.id}
                  className={`rounded-2xl p-4 border space-y-3 flex flex-col justify-between ${
                    isEditorial
                      ? "bg-[#FAF9F6] border-[#E7E5E0]"
                      : "bg-[#0A0A0C] border-white/10"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                        {person.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs truncate">
                          {person.name}
                        </p>
                        <p className="text-[10px] opacity-60">Brasília - DF</p>
                      </div>
                    </div>
                    <p className="text-[11px] opacity-80 leading-snug">
                      &ldquo;{person.note}&rdquo;
                    </p>
                  </div>

                  {isMatched ? (
                    <Link
                      href="/squads"
                      className="w-full py-2 rounded-xl bg-lime-400 text-zinc-950 font-black text-[11px] inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Match! Abrir Chat
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleMatch(person.id)}
                      className={`w-full py-2 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                        isEditorial
                          ? "bg-zinc-900 text-white hover:bg-violet-700"
                          : "bg-white/10 hover:bg-violet-600 text-white"
                      }`}
                    >
                      Combinar Rolê
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
