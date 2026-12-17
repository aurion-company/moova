"use client";

import { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Users,
  Plus,
  Sparkles,
  CheckCircle2,
  Share2,
  Copy,
  X,
  Ticket,
  Utensils,
  MessageCircle,
  Gift,
  Send,
} from "lucide-react";
import type { SquadsPageData, SquadFullDTO } from "@/lib/wallet-squad-data";
import {
  createSquadAction,
  voteSquadPollExtended,
} from "@/app/actions/squad-actions";

const AFFINITY_OPTIONS = [
  "Eletrônica",
  "Sertanejo",
  "Gastronomia",
  "Japonesa",
  "Teatro",
  "Stand-up",
  "Rooftops",
  "Brunch",
];

export function SquadsClient({ data }: { data: SquadsPageData }) {
  const [squads, setSquads] = useState<SquadFullDTO[]>(data.squads);
  const [selectedSquadId, setSelectedSquadId] = useState<string>(
    data.squads[0]?.id ?? ""
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTags, setNewTags] = useState<string[]>(["Eletrônica", "Rooftops"]);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [viewMode, setViewMode] = useState<"SQUADS" | "COMPANION">("SQUADS");
  const [chatInput, setChatInput] = useState("");
  const [rewardUnlocked, setRewardUnlocked] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      id: "m1",
      sender: "Diego Nunes",
      isMe: false,
      text: "Oi Ana! Vi que você também vai na ECLIPSE sexta. Bora combinar de chegar às 23h?",
    },
    {
      id: "m2",
      sender: "Você",
      isMe: true,
      text: "Bora! Podemos fazer um esquenta rápido na Asa Sul antes e rachar o Uber.",
    },
  ]);

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, sender: "Você", isMe: true, text: chatInput.trim() },
    ]);
    setChatInput("");
  }

  const activeSquad =
    squads.find((s) => s.id === selectedSquadId) ?? squads[0] ?? null;

  // Match de Rolê: cruza tags do Squad com eventos e restaurantes
  const matchedEvents = useMemo(() => {
    if (!activeSquad) return data.events.slice(0, 2);
    const lowerTags = activeSquad.affinityTags.map((t) => t.toLowerCase());
    const hits = data.events.filter(
      (ev) =>
        lowerTags.some(
          (tag) =>
            ev.category.toLowerCase().includes(tag) ||
            (ev.neighborhood ?? "").toLowerCase().includes(tag)
        )
    );
    return hits.length > 0 ? hits : data.events.slice(0, 2);
  }, [activeSquad, data.events]);

  const matchedVenues = useMemo(() => {
    if (!activeSquad) return data.venues.slice(0, 2);
    const lowerTags = activeSquad.affinityTags.map((t) => t.toLowerCase());
    const hits = data.venues.filter((v) =>
      lowerTags.some(
        (tag) =>
          v.cuisineType.toLowerCase().includes(tag) ||
          v.tags.some((vt) => vt.toLowerCase().includes(tag))
      )
    );
    return hits.length > 0 ? hits : data.venues.slice(0, 2);
  }, [activeSquad, data.venues]);

  function handleCreateSquad() {
    if (!newName.trim()) return;
    startTransition(async () => {
      const res = await createSquadAction(data.activeUser.id, newName, newTags);
      if (res.ok) {
        const created: SquadFullDTO = {
          id: `local-sq-${Date.now()}`,
          name: newName.trim(),
          inviteCode: res.inviteCode,
          affinityTags: newTags,
          members: [
            {
              id: data.activeUser.id,
              name: data.activeUser.name,
              initials: "AC",
              role: "ADMIN",
            },
          ],
          polls: [],
          splitOrders: [],
        };
        setSquads((prev) => [created, ...prev]);
        setSelectedSquadId(created.id);
        setNewName("");
        setCreateOpen(false);
      }
    });
  }

  function handleVote(pollId: string, choice: "SIM" | "TALVEZ" | "PASSO") {
    setSquads((prev) =>
      prev.map((sq) => ({
        ...sq,
        polls: sq.polls.map((poll) => {
          if (poll.id !== pollId) return poll;
          const prevChoice = poll.userVote;
          return {
            ...poll,
            userVote: choice,
            votes: poll.votes.map((v) => {
              let count = v.count;
              if (v.choice === prevChoice) count = Math.max(0, count - 1);
              if (v.choice === choice) count += 1;
              return { ...v, count };
            }),
          };
        }),
      }))
    );

    startTransition(async () => {
      await voteSquadPollExtended(pollId, data.activeUser.id, choice);
    });
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-20">
      <header className="sticky top-0 z-40 bg-[#0A0A0C]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/wallet"
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10"
            >
              Minha Wallet
            </Link>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Criar Novo Grupo
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Seletor de Abas: Meus Squads vs Companhia de Rolê */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => setViewMode("SQUADS")}
            className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              viewMode === "SQUADS"
                ? "bg-violet-600 text-white"
                : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Minha Galera (Grupos)
          </button>
          <button
            type="button"
            onClick={() => setViewMode("COMPANION")}
            className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              viewMode === "COMPANION"
                ? "bg-lime-400 text-zinc-950"
                : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" /> Companhia de Rolê (Match 1-a-1)
          </button>
        </div>

        {viewMode === "COMPANION" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Matches Mútuos */}
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-xl font-black">Seus Matches de Companhia</h2>
              <p className="text-xs text-zinc-400">
                Foco em amizade e experiências reais. Confirme o encontro no local para desbloquear Moovs!
              </p>

              <div className="rounded-2xl bg-violet-600/15 border border-violet-500 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-black">
                      DN
                    </div>
                    <div>
                      <p className="font-bold text-sm">Diego Nunes</p>
                      <p className="text-[11px] text-violet-300">
                        ECLIPSE // Open Air Techno
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-lime-400/20 text-lime-300">
                    MATCH
                  </span>
                </div>

                {rewardUnlocked ? (
                  <div className="rounded-xl bg-lime-400/15 border border-lime-400/30 p-3 text-xs text-lime-200 flex items-center gap-2">
                    <Gift className="w-4 h-4 shrink-0" />
                    <span>+R$ 10,00 em Moovs creditados na sua Wallet!</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRewardUnlocked(true)}
                    className="w-full py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Gift className="w-4 h-4" /> Confirmar Rolê Junto (+R$ 10 Moovs)
                  </button>
                )}
              </div>
            </div>

            {/* Chat Rápido do Match */}
            <div className="lg:col-span-7 rounded-3xl bg-[#141418] border border-white/10 p-5 flex flex-col justify-between min-h-[380px]">
              <div className="space-y-3">
                <div className="pb-3 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm">Chat com Diego Nunes</p>
                    <p className="text-[11px] text-zinc-400">
                      Combinando: ECLIPSE // Open Air Techno
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-violet-300">
                    Amizade & Companhia
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[240px] overflow-y-auto py-2">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          msg.isMe
                            ? "bg-violet-600 text-white"
                            : "bg-white/10 text-zinc-200"
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSendChat} className="pt-3 border-t border-white/10 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Combine o horário ou ponto de encontro..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 text-xs outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Enviar
                </button>
              </form>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar: Minha Galera */}
        <aside className="lg:col-span-4 space-y-3">
          <h1 className="text-2xl font-black">Minha Galera</h1>
          {squads.map((sq) => {
            const isSelected = sq.id === activeSquad?.id;
            return (
              <button
                key={sq.id}
                type="button"
                onClick={() => setSelectedSquadId(sq.id)}
                className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-violet-600/15 border-violet-500"
                    : "bg-[#141418] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm">{sq.name}</p>
                  <span className="text-[10px] font-mono text-violet-300">
                    {sq.inviteCode}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  {sq.members.length} membros • {sq.affinityTags.join(", ")}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Área Principal do Squad Selecionado */}
        {activeSquad && (
          <section className="lg:col-span-8 space-y-8">
            {/* Header do Squad */}
            <div className="rounded-3xl bg-[#141418] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-fuchsia-400" />
                  <h2 className="text-2xl font-black">{activeSquad.name}</h2>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeSquad.affinityTags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {activeSquad.members.map((m) => (
                    <div
                      key={m.id}
                      title={m.name}
                      className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-black ring-2 ring-[#141418]"
                    >
                      {m.initials}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `https://moovatickets.com.br/squads/join/${activeSquad.inviteCode}`
                    );
                    setCopiedLink(activeSquad.inviteCode);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {copiedLink === activeSquad.inviteCode
                    ? "Link copiado!"
                    : "Convidar"}
                </button>
              </div>
            </div>

            {/* Enquetes Ativas */}
            <div className="space-y-4">
              <h3 className="text-lg font-black">Enquetes & Votação do Grupo</h3>
              {activeSquad.polls.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  Nenhuma enquete aberta neste Squad ainda.
                </p>
              ) : (
                activeSquad.polls.map((poll) => (
                  <div
                    key={poll.id}
                    className="rounded-3xl bg-[#141418] border border-white/10 p-5 space-y-4"
                  >
                    <div>
                      <p className="text-xs text-violet-400 font-bold">
                        {poll.targetTitle}
                      </p>
                      <p className="font-bold text-base mt-0.5">
                        {poll.question}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: "SIM", label: "Eu vou!" },
                          { id: "TALVEZ", label: "Talvez" },
                          { id: "PASSO", label: "Passo" },
                        ] as const
                      ).map((opt) => {
                        const count =
                          poll.votes.find((v) => v.choice === opt.id)?.count ?? 0;
                        const selected = poll.userVote === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={isPending}
                            onClick={() => handleVote(poll.id, opt.id)}
                            className={`rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                              selected
                                ? "bg-violet-600/20 border-violet-500 text-white"
                                : "bg-[#0A0A0C] border-white/10 text-zinc-300 hover:border-white/25"
                            }`}
                          >
                            <p className="text-xs font-bold flex items-center gap-1">
                              {selected && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-lime-400" />
                              )}
                              {opt.label}
                            </p>
                            <p className="text-[11px] text-zinc-400 mt-1">
                              {count} {count === 1 ? "voto" : "votos"}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Rateio de Lote */}
            <div className="space-y-4">
              <h3 className="text-lg font-black">
                Divisão de Conta / Rateio de Lote
              </h3>
              {activeSquad.splitOrders.length === 0 ? (
                <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 text-xs text-zinc-400">
                  Nenhum rateio ativo. Escolha um evento abaixo para iniciar um combo rateado entre amigos.
                </div>
              ) : (
                activeSquad.splitOrders.map((so) => (
                  <div
                    key={so.id}
                    className="rounded-3xl bg-gradient-to-r from-violet-950/60 to-[#141418] border border-violet-500/30 p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-sm">{so.title}</p>
                      <p className="text-xs text-zinc-300">
                        Total:{" "}
                        {(so.totalGrossCents / 100).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}{" "}
                        • {so.paidCount}/{so.shareCount} cotas pagas
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          `https://moovatickets.com.br/checkout/split/${so.id}`
                        );
                        setCopiedLink(so.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lime-400 text-zinc-950 font-black text-xs cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedLink === so.id
                        ? "Link de cota copiado!"
                        : "Copiar Link da Cota"}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Match de Rolê */}
            <div className="space-y-4">
              <h3 className="text-lg font-black flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-lime-400" />
                Rolês que combinam com este Squad
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {matchedEvents.map((ev) => (
                  <Link
                    key={ev.id}
                    href={`/eventos/${ev.slug}`}
                    className="rounded-2xl bg-[#141418] border border-white/10 hover:border-violet-500/50 p-4 flex items-center gap-3 transition-colors"
                  >
                    <Ticket className="w-5 h-5 text-violet-400 shrink-0" />
                    <div className="truncate">
                      <p className="font-bold text-sm truncate">{ev.title}</p>
                      <p className="text-xs text-zinc-400 truncate">
                        {ev.category} • {ev.neighborhood}
                      </p>
                    </div>
                  </Link>
                ))}
                {matchedVenues.map((v) => (
                  <Link
                    key={v.id}
                    href={`/lugares/${v.slug}`}
                    className="rounded-2xl bg-[#141418] border border-white/10 hover:border-amber-400/50 p-4 flex items-center gap-3 transition-colors"
                  >
                    <Utensils className="w-5 h-5 text-amber-400 shrink-0" />
                    <div className="truncate">
                      <p className="font-bold text-sm truncate">{v.name}</p>
                      <p className="text-xs text-zinc-400 truncate">
                        {v.cuisineType} • {v.neighborhood}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
        </div>
        )}
      </main>

      {/* MODAL CRIAR NOVO SQUAD */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreateOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-[#141418] border border-white/15 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">Criar Novo Moova Squad</h3>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="p-1.5 rounded-full bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome do grupo (ex: Galera do Sunset Pontão)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
              />

              <div className="space-y-2">
                <p className="text-xs font-bold text-zinc-400">
                  Tags de Afinidade
                </p>
                <div className="flex flex-wrap gap-2">
                  {AFFINITY_OPTIONS.map((tag) => {
                    const active = newTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setNewTags((prev) =>
                            active
                              ? prev.filter((t) => t !== tag)
                              : [...prev, tag]
                          )
                        }
                        className={`text-xs font-bold px-3 py-1 rounded-full border cursor-pointer ${
                          active
                            ? "bg-violet-600 border-violet-500 text-white"
                            : "bg-white/5 border-white/10 text-zinc-400"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={isPending || !newName.trim()}
                onClick={handleCreateSquad}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {isPending ? "Criando Squad..." : "Criar Squad"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
