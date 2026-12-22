"use client";

import { useState, useTransition, useMemo, useEffect } from "react";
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
  Heart,
  Flame,
  Calendar,
  MapPin,
  ShieldCheck,
  RotateCcw,
  Compass,
} from "lucide-react";
import type { SquadsPageData, SquadFullDTO } from "@/lib/wallet-squad-data";
import { USER_AREA_I18N, useMoovaLang } from "@/lib/i18n";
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

type MatchScope = "EVENT" | "GENERAL";
type MatchGoal = "FRIENDSHIP" | "CRUSH";

interface CompanionProfile {
  id: string;
  name: string;
  age: number;
  initials: string;
  neighborhood: string;
  photo: string;
  bio: string;
  eventIndex: number;
  goals: MatchGoal[];
  tags: string[];
  mutual: boolean;
  openingLine: string;
}

interface ActiveMatch {
  id: string;
  name: string;
  initials: string;
  eventTitle: string;
  goal: MatchGoal;
  superLiked?: boolean;
}

interface ChatMessage {
  id: string;
  sender: string;
  isMe: boolean;
  text: string;
}

const COMPANION_PROFILES: CompanionProfile[] = [
  {
    id: "p-camila",
    name: "Camila Rocha",
    age: 26,
    initials: "CR",
    neighborhood: "Asa Sul • BSB",
    photo:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&auto=format&fit=crop&q=80",
    bio: "Vou cedo pra pegar o warm-up e animo muito um esquenta antes com a galera!",
    eventIndex: 0,
    goals: ["FRIENDSHIP", "CRUSH"],
    tags: ["Eletrônica", "Esquenta", "Rooftops"],
    mutual: true,
    openingLine:
      "Oi! Vi que você também vai nesse rolê. Bora combinar um esquenta antes?",
  },
  {
    id: "p-lucas",
    name: "Lucas Mendes",
    age: 29,
    initials: "LM",
    neighborhood: "Sudoeste • BSB",
    photo:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700&auto=format&fit=crop&q=80",
    bio: "Curto som bom, drinks autorais e conhecer gente animada nos festivais da cidade.",
    eventIndex: 0,
    goals: ["FRIENDSHIP"],
    tags: ["Melodic Techno", "Bares", "After"],
    mutual: true,
    openingLine:
      "Salve! Também já garanti meu ingresso. Vamos rachar o Uber na ida?",
  },
  {
    id: "p-mariana",
    name: "Mariana Alves",
    age: 25,
    initials: "MA",
    neighborhood: "Lago Norte • BSB",
    photo:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=700&auto=format&fit=crop&q=80",
    bio: "Amante de música ao vivo, sunset no Pontão e boas conversas sem pressa.",
    eventIndex: 1,
    goals: ["CRUSH", "FRIENDSHIP"],
    tags: ["Sunset", "Sertanejo", "Gastronomia"],
    mutual: true,
    openingLine:
      "Oii! Adorei o match antes do evento. Qual horário você pretende chegar?",
  },
  {
    id: "p-rafael",
    name: "Rafael Costa",
    age: 31,
    initials: "RC",
    neighborhood: "Asa Norte • BSB",
    photo:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=700&auto=format&fit=crop&q=80",
    bio: "Sempre no teatro, stand-up e qualquer programa cultural no fim de semana.",
    eventIndex: 2,
    goals: ["FRIENDSHIP", "CRUSH"],
    tags: ["Stand-up", "Teatro", "Café"],
    mutual: false,
    openingLine:
      "E aí! Vi que você curte programação cultural também. Bora trocar ideia!",
  },
  {
    id: "p-beatriz",
    name: "Beatriz Lima",
    age: 27,
    initials: "BL",
    neighborhood: "Noroeste • BSB",
    photo:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=700&auto=format&fit=crop&q=80",
    bio: "Topando rolê espontâneo, show bom e jantar depois. Zero enrolação!",
    eventIndex: 1,
    goals: ["CRUSH"],
    tags: ["Shows", "Vinho", "Jantar"],
    mutual: true,
    openingLine:
      "Oi! Que bom que deu match por aqui. Já sabe onde vai ser o pré-rolê?",
  },
  {
    id: "p-thiago",
    name: "Thiago Martins",
    age: 28,
    initials: "TM",
    neighborhood: "Águas Claras • BSB",
    photo:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700&auto=format&fit=crop&q=80",
    bio: "Minha turma furou nesse fim de semana, então tô buscando companhia animada pro rolê.",
    eventIndex: 3,
    goals: ["FRIENDSHIP"],
    tags: ["Pagode", "Comédia", "Cerveja Artesanal"],
    mutual: true,
    openingLine:
      "Fala! Tamo no mesmo rolê. Se quiser colar junto lá na entrada, só avisar!",
  },
];

export function SquadsClient({ data }: { data: SquadsPageData }) {
  const [globalTheme, setGlobalTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("moova-theme");
      if (saved === "dark" || saved === "light") {
        setGlobalTheme(saved);
      }
    } catch {
      // WebView restrito (iOS/Instagram)
    }
    function onThemeChange(e: Event) {
      const next = (e as CustomEvent<"light" | "dark">).detail;
      if (next === "light" || next === "dark") {
        setGlobalTheme(next);
      }
    }
    window.addEventListener("moova-theme-change", onThemeChange);
    return () => window.removeEventListener("moova-theme-change", onThemeChange);
  }, []);

  const isLight = globalTheme === "light";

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

  // Estados do Match no Rolê (Companhia de Rolê)
  const activeLang = useMoovaLang();
  const ut = USER_AREA_I18N[activeLang];
  const [matchScope, setMatchScope] = useState<MatchScope>("EVENT");
  const [selectedEventId, setSelectedEventId] = useState<string>(
    data.events[0]?.id ?? "all"
  );
  const [matchGoal, setMatchGoal] = useState<MatchGoal>("FRIENDSHIP");
  const [crushOptIn, setCrushOptIn] = useState<boolean>(false);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [actionFeedback, setActionFeedback] = useState<{
    type: "MATCH" | "LIKE" | "SUPERLIKE" | "PASS";
    text: string;
  } | null>(null);

  const [matches, setMatches] = useState<ActiveMatch[]>([
    {
      id: "diego-nunes",
      name: "Diego Nunes",
      initials: "DN",
      eventTitle: data.events[0]?.title ?? "ECLIPSE // Open Air Techno",
      goal: "FRIENDSHIP",
    },
  ]);
  const [selectedMatchId, setSelectedMatchId] = useState<string>("diego-nunes");
  const [chatInput, setChatInput] = useState("");
  const [rewardUnlocked, setRewardUnlocked] = useState(false);
  const [chatsByMatch, setChatsByMatch] = useState<Record<string, ChatMessage[]>>({
    "diego-nunes": [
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
    ],
  });

  const activeMatch =
    matches.find((m) => m.id === selectedMatchId) ?? matches[0] ?? null;
  const activeMessages = activeMatch ? (chatsByMatch[activeMatch.id] ?? []) : [];

  // Mapeia perfis para os eventos reais do workspace
  const enrichedProfiles = useMemo(() => {
    const fallbackEvent = {
      id: "default-ev",
      title: "ECLIPSE // Open Air Techno",
      neighborhood: "Setor de Clubes Sul",
    };
    return COMPANION_PROFILES.map((profile) => {
      const ev =
        data.events.length > 0
          ? data.events[profile.eventIndex % data.events.length]
          : fallbackEvent;
      return {
        ...profile,
        eventId: ev.id,
        eventTitle: ev.title,
      };
    });
  }, [data.events]);

  const filteredProfiles = useMemo(() => {
    return enrichedProfiles.filter((p) => {
      if (seenIds.includes(p.id)) return false;
      if (!p.goals.includes(matchGoal)) return false;
      if (matchScope === "EVENT" && selectedEventId !== "all") {
        return p.eventId === selectedEventId;
      }
      return true;
    });
  }, [enrichedProfiles, seenIds, matchGoal, matchScope, selectedEventId]);

  const currentProfile = filteredProfiles[0] ?? null;

  function handleSelectGoal(goal: MatchGoal) {
    setMatchGoal(goal);
    if (goal === "CRUSH") {
      setCrushOptIn(true);
    }
  }

  function handleSwipeAction(action: "PASS" | "LIKE" | "SUPERLIKE") {
    if (!currentProfile) return;
    setSeenIds((prev) => [...prev, currentProfile.id]);

    if (action === "PASS") {
      setActionFeedback({
        type: "PASS",
        text: `Você passou ${currentProfile.name}.`,
      });
      return;
    }

    const isSuper = action === "SUPERLIKE";
    const isMutualMatch = currentProfile.mutual || isSuper;

    if (isMutualMatch) {
      const newMatch: ActiveMatch = {
        id: currentProfile.id,
        name: currentProfile.name,
        initials: currentProfile.initials,
        eventTitle: currentProfile.eventTitle,
        goal: matchGoal,
        superLiked: isSuper,
      };

      setMatches((prev) =>
        prev.some((m) => m.id === newMatch.id) ? prev : [newMatch, ...prev]
      );
      setChatsByMatch((prev) => ({
        ...prev,
        [newMatch.id]: prev[newMatch.id] ?? [
          {
            id: `welcome-${Date.now()}`,
            sender: currentProfile.name,
            isMe: false,
            text: currentProfile.openingLine,
          },
        ],
      }));
      setSelectedMatchId(newMatch.id);
      setActionFeedback({
        type: "MATCH",
        text: isSuper
          ? `SuperLike correspondido! Você e ${currentProfile.name} deram Match no Rolê.`
          : `Match confirmado! Você e ${currentProfile.name} vão no mesmo rolê.`,
      });
    } else {
      setActionFeedback({
        type: "LIKE",
        text: `Like enviado para ${currentProfile.name}! Avisaremos se der match.`,
      });
    }
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || !activeMatch) return;
    const text = chatInput.trim();
    setChatsByMatch((prev) => ({
      ...prev,
      [activeMatch.id]: [
        ...(prev[activeMatch.id] ?? []),
        { id: `m-${Date.now()}`, sender: "Você", isMe: true, text },
      ],
    }));
    setChatInput("");
  }

  const activeSquad =
    squads.find((s) => s.id === selectedSquadId) ?? squads[0] ?? null;

  // Match de Rolê: cruza tags do grupo com eventos e restaurantes
  const matchedEvents = useMemo(() => {
    if (!activeSquad) return data.events.slice(0, 2);
    const lowerTags = activeSquad.affinityTags.map((t) => t.toLowerCase());
    const hits = data.events.filter((ev) =>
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

  const surfaceCard = isLight
    ? "bg-white border-[#E7E5E0] shadow-xs"
    : "bg-[#141418] border-white/10";

  const mutedText = isLight ? "text-zinc-500" : "text-zinc-400";

  return (
    <div
      className={`min-h-screen pb-24 transition-colors duration-300 ${
        isLight
          ? "bg-[#FAF9F6] text-[#141416]"
          : "bg-[#0A0A0C] text-[#FAFAFC]"
      }`}
    >
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
          isLight
            ? "bg-[#FAF9F6]/90 border-[#E7E5E0]"
            : "bg-[#0A0A0C]/85 border-white/10"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 text-xs font-bold transition-colors ${
              isLight
                ? "text-zinc-600 hover:text-[#141416]"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/wallet"
              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                isLight
                  ? "bg-white hover:bg-zinc-100 border-[#E7E5E0] text-[#141416]"
                  : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
              }`}
            >
              Minha Wallet
            </Link>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Criar Novo Grupo
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Seletor de Abas: Minha Galera vs Companhia de Rolê */}
        <div
          className={`flex flex-wrap items-center gap-2 border-b pb-4 ${
            isLight ? "border-[#E7E5E0]" : "border-white/10"
          }`}
        >
          <button
            type="button"
            onClick={() => setViewMode("SQUADS")}
            className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              viewMode === "SQUADS"
                ? "bg-violet-600 text-white shadow-sm"
                : isLight
                  ? "bg-white border border-[#E7E5E0] text-zinc-600 hover:text-[#141416]"
                  : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" /> {ut.squads.groupsTab}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("COMPANION")}
            className={`px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              viewMode === "COMPANION"
                ? "bg-lime-400 text-zinc-950 shadow-sm"
                : isLight
                  ? "bg-white border border-[#E7E5E0] text-zinc-600 hover:text-[#141416]"
                  : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" /> {ut.squads.companionTab}
          </button>
        </div>

        {viewMode === "COMPANION" ? (
          <div className="space-y-6">
            {/* BARRA DE CONTROLES DO MATCH PRÉ-EVENTO */}
            <div className={`rounded-3xl border p-5 space-y-4 ${surfaceCard}`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-violet-500">
                      <ShieldCheck className="w-3.5 h-3.5" /> {ut.squads.verifiedMatch}
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-0.5">
                    {ut.squads.companionTitle}
                  </h1>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>
                    {ut.squads.companionSub}
                  </p>
                </div>

                {/* Seletor de Escopo: Por Evento vs Geral */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    className={`inline-flex p-1 rounded-full border ${
                      isLight
                        ? "bg-[#FAF9F6] border-[#E7E5E0]"
                        : "bg-[#0A0A0C] border-white/10"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setMatchScope("EVENT")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        matchScope === "EVENT"
                          ? isLight
                            ? "bg-[#141416] text-white shadow-xs"
                            : "bg-white text-[#0A0A0C]"
                          : mutedText
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" /> {ut.squads.byEvent}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMatchScope("GENERAL")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        matchScope === "GENERAL"
                          ? isLight
                            ? "bg-[#141416] text-white shadow-xs"
                            : "bg-white text-[#0A0A0C]"
                          : mutedText
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" /> {ut.squads.general}
                    </button>
                  </div>

                  {/* Seletor Opt-in de Objetivo: Amizade & Galera vs Crush no Rolê */}
                  <div
                    className={`inline-flex p-1 rounded-full border ${
                      isLight
                        ? "bg-[#FAF9F6] border-[#E7E5E0]"
                        : "bg-[#0A0A0C] border-white/10"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectGoal("FRIENDSHIP")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        matchGoal === "FRIENDSHIP"
                          ? "bg-violet-600 text-white shadow-xs"
                          : mutedText
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" /> Amizade & Galera
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectGoal("CRUSH")}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                        matchGoal === "CRUSH"
                          ? "bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white shadow-xs"
                          : mutedText
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" /> Crush no Rolê
                    </button>
                  </div>
                </div>
              </div>

              {/* Aviso claro de Opt-in do modo selecionado */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 border text-xs ${
                  matchGoal === "CRUSH"
                    ? isLight
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : "bg-rose-500/10 border-rose-500/30 text-rose-200"
                    : isLight
                      ? "bg-violet-50 border-violet-200 text-violet-900"
                      : "bg-violet-500/10 border-violet-500/30 text-violet-200"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {matchGoal === "CRUSH" ? (
                    <>
                      <Flame className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>
                        Modo <strong>Crush no Rolê</strong> (Opt-in{" "}
                        {crushOptIn ? "ativo" : "pausado"}): você só aparece para quem também ativou este objetivo.
                      </span>
                    </>
                  ) : (
                    <>
                      <Users className="w-4 h-4 text-violet-500 shrink-0" />
                      <span>
                        Modo <strong>Amizade & Galera</strong>: ideal para rachar Uber, fazer esquenta e curtir junto com segurança.
                      </span>
                    </>
                  )}
                </div>

                {matchGoal === "CRUSH" && (
                  <button
                    type="button"
                    onClick={() => setCrushOptIn((v) => !v)}
                    className={`px-3 py-1 rounded-full text-[11px] font-black cursor-pointer transition-colors ${
                      crushOptIn
                        ? "bg-rose-600 text-white"
                        : isLight
                          ? "bg-white text-rose-700 border border-rose-300"
                          : "bg-white/10 text-rose-200 border border-rose-400/30"
                    }`}
                  >
                    {crushOptIn ? "Opt-in Ativo ✓" : "Ativar Opt-in"}
                  </button>
                )}
              </div>

              {/* Seletor de Evento quando escopo = Por Evento */}
              {matchScope === "EVENT" && data.events.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                    Escolha o evento para ver pessoas confirmadas:
                  </p>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {data.events.map((ev) => {
                      const active = selectedEventId === ev.id;
                      const count = enrichedProfiles.filter(
                        (p) => p.eventId === ev.id && p.goals.includes(matchGoal)
                      ).length;
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEventId(ev.id)}
                          className={`shrink-0 px-3.5 py-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 ${
                            active
                              ? "bg-violet-600 border-violet-600 text-white shadow-sm"
                              : isLight
                                ? "bg-[#FAF9F6] border-[#E7E5E0] text-zinc-700 hover:border-violet-400"
                                : "bg-[#0A0A0C] border-white/10 text-zinc-300 hover:border-white/25"
                          }`}
                        >
                          <Ticket className="w-3.5 h-3.5" />
                          <span className="max-w-[200px] truncate">{ev.title}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                              active
                                ? "bg-white/20 text-white"
                                : isLight
                                  ? "bg-zinc-200/80 text-zinc-700"
                                  : "bg-white/10 text-zinc-300"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* FEEDBACK DE AÇÃO (LIKE / SUPERLIKE / MATCH) */}
            <AnimatePresence>
              {actionFeedback && (
                <motion.div
                  key={actionFeedback.text}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={`rounded-2xl px-4 py-3 border text-xs font-bold flex items-center justify-between gap-3 ${
                    actionFeedback.type === "MATCH"
                      ? isLight
                        ? "bg-lime-50 border-lime-300 text-lime-900"
                        : "bg-lime-400/15 border-lime-400/40 text-lime-200"
                      : isLight
                        ? "bg-white border-[#E7E5E0] text-zinc-700"
                        : "bg-[#141418] border-white/15 text-zinc-200"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-violet-500 shrink-0" />
                    {actionFeedback.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActionFeedback(null)}
                    className="opacity-60 hover:opacity-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* GRID PRINCIPAL: DECK DE DESCOBERTA + MATCHES & CHAT */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* COLUNA ESQUERDA: DECK DE PERFIS (PASSO / LIKE / SUPERLIKE) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black">
                    Pessoas confirmadas ({filteredProfiles.length})
                  </h2>
                  {seenIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSeenIds([])}
                      className={`text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                        isLight
                          ? "text-violet-600 hover:text-violet-800"
                          : "text-violet-400 hover:text-violet-300"
                      }`}
                    >
                      <RotateCcw className="w-3 h-3" /> Rever fila
                    </button>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {matchGoal === "CRUSH" && !crushOptIn ? (
                    <motion.div
                      key="crush-optin-paused"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`rounded-3xl border p-8 text-center space-y-4 ${surfaceCard}`}
                    >
                      <div className="w-12 h-12 rounded-2xl mx-auto bg-rose-500/15 text-rose-500 flex items-center justify-center">
                        <Flame className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-black text-base">
                          Ative o Opt-in para ver Crush no Rolê
                        </p>
                        <p className={`text-xs ${mutedText}`}>
                          Seu perfil só fica visível neste modo quando você escolhe participar.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCrushOptIn(true)}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white text-xs font-black cursor-pointer"
                      >
                        Ativar Modo Crush no Rolê
                      </button>
                    </motion.div>
                  ) : currentProfile ? (
                    <motion.div
                      key={currentProfile.id}
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.96 }}
                      transition={{ duration: 0.22 }}
                      className={`rounded-3xl overflow-hidden border ${surfaceCard}`}
                    >
                      {/* Foto do Perfil */}
                      <div className="relative h-[320px] sm:h-[350px] overflow-hidden bg-zinc-900">
                        <img
                          src={currentProfile.photo}
                          alt={currentProfile.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15" />

                        {/* Badges no topo da foto */}
                        <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-black shadow-md ${
                              matchGoal === "CRUSH"
                                ? "bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white"
                                : "bg-violet-600 text-white"
                            }`}
                          >
                            {matchGoal === "CRUSH" ? (
                              <>
                                <Flame className="w-3 h-3" /> Crush no Rolê
                              </>
                            ) : (
                              <>
                                <Users className="w-3 h-3" /> Amizade & Galera
                              </>
                            )}
                          </span>

                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/60 backdrop-blur-md text-lime-300 border border-lime-400/30">
                            <CheckCircle2 className="w-3 h-3" /> Ingresso Confirmado
                          </span>
                        </div>

                        {/* Info na base da foto */}
                        <div className="absolute inset-x-0 bottom-0 p-5 text-white space-y-1.5">
                          <div className="flex items-baseline gap-2">
                            <h3 className="text-2xl font-black leading-none">
                              {currentProfile.name}, {currentProfile.age}
                            </h3>
                          </div>
                          <p className="text-xs text-white/80 inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-lime-300" />
                            {currentProfile.neighborhood}
                          </p>
                          <p className="text-[11px] font-bold text-violet-200 inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-lg">
                            <Ticket className="w-3.5 h-3.5 text-lime-300 shrink-0" />
                            <span className="truncate">
                              Confirmado em: {currentProfile.eventTitle}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Bio + Tags + Botões Passo / Like / SuperLike */}
                      <div className="p-5 space-y-4">
                        <p className={`text-xs leading-relaxed ${isLight ? "text-zinc-700" : "text-zinc-300"}`}>
                          {currentProfile.bio}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {currentProfile.tags.map((tag) => (
                            <span
                              key={tag}
                              className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                isLight
                                  ? "bg-[#FAF9F6] border border-[#E7E5E0] text-zinc-700"
                                  : "bg-white/5 border border-white/10 text-zinc-300"
                              }`}
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        {/* Ações: Passo | Like | SuperLike */}
                        <div className="grid grid-cols-3 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleSwipeAction("PASS")}
                            className={`py-3 rounded-2xl border font-black text-xs inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              isLight
                                ? "bg-[#FAF9F6] border-[#E7E5E0] text-zinc-700 hover:bg-zinc-100"
                                : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                            }`}
                          >
                            <X className="w-4 h-4" /> Passo
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSwipeAction("LIKE")}
                            className="py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs inline-flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                          >
                            <Heart className="w-4 h-4" /> Like
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSwipeAction("SUPERLIKE")}
                            className="py-3 rounded-2xl bg-gradient-to-r from-lime-400 to-emerald-400 hover:brightness-105 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4" /> SuperLike
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty-deck"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`rounded-3xl border p-8 text-center space-y-4 ${surfaceCard}`}
                    >
                      <div className="w-12 h-12 rounded-2xl mx-auto bg-violet-500/15 text-violet-500 flex items-center justify-center">
                        <Sparkles className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-black text-base">
                          Você já viu todo mundo neste filtro!
                        </p>
                        <p className={`text-xs ${mutedText}`}>
                          Mude para o escopo Geral ou reveja os perfis para continuar dando Like e SuperLike.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {matchScope === "EVENT" && (
                          <button
                            type="button"
                            onClick={() => setMatchScope("GENERAL")}
                            className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-black cursor-pointer"
                          >
                            Ver escopo Geral
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSeenIds([])}
                          className={`px-4 py-2 rounded-xl border text-xs font-black cursor-pointer ${
                            isLight
                              ? "bg-white border-[#E7E5E0] text-[#141416]"
                              : "bg-white/5 border-white/15 text-white"
                          }`}
                        >
                          Rever perfis
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* COLUNA DIREITA: SEUS MATCHES + CHAT RÁPIDO */}
              <div className="lg:col-span-7 space-y-5">
                {/* Lista de Matches Mútuos */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black">
                      Seus Matches de Companhia ({matches.length})
                    </h2>
                    <span className={`text-[11px] font-semibold ${mutedText}`}>
                      Confirme o encontro para ganhar Moovs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {matches.map((m) => {
                      const selected = activeMatch?.id === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMatchId(m.id)}
                          className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer space-y-2 ${
                            selected
                              ? isLight
                                ? "bg-violet-50 border-violet-500 shadow-xs"
                                : "bg-violet-600/15 border-violet-500"
                              : `${surfaceCard} hover:border-violet-400/60`
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white flex items-center justify-center text-xs font-black shrink-0">
                                {m.initials}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-sm truncate">
                                  {m.name}
                                </p>
                                <p
                                  className={`text-[11px] truncate ${
                                    isLight ? "text-violet-700" : "text-violet-300"
                                  }`}
                                >
                                  {m.eventTitle}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full ${
                                m.superLiked
                                  ? "bg-lime-400 text-zinc-950"
                                  : m.goal === "CRUSH"
                                    ? "bg-rose-500/20 text-rose-500"
                                    : "bg-lime-400/20 text-emerald-600 dark:text-lime-300"
                              }`}
                            >
                              {m.superLiked ? "SUPERLIKE" : "MATCH"}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Benefício de Confirmar Rolê Junto */}
                  {rewardUnlocked ? (
                    <div
                      className={`rounded-2xl border p-3 text-xs font-semibold flex items-center gap-2 ${
                        isLight
                          ? "bg-lime-50 border-lime-300 text-lime-900"
                          : "bg-lime-400/15 border-lime-400/30 text-lime-200"
                      }`}
                    >
                      <Gift className="w-4 h-4 shrink-0 text-emerald-600" />
                      <span>+R$ 10,00 em Moovs creditados na sua Wallet!</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRewardUnlocked(true)}
                      className="w-full py-2.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Gift className="w-4 h-4" /> Confirmar Rolê Junto (+R$ 10 Moovs)
                    </button>
                  )}
                </div>

                {/* Chat Rápido do Match */}
                {activeMatch && (
                  <div
                    className={`rounded-3xl border p-5 flex flex-col justify-between min-h-[340px] ${surfaceCard}`}
                  >
                    <div className="space-y-3">
                      <div
                        className={`pb-3 border-b flex items-center justify-between gap-2 ${
                          isLight ? "border-[#E7E5E0]" : "border-white/10"
                        }`}
                      >
                        <div>
                          <p className="font-bold text-sm">
                            Chat com {activeMatch.name}
                          </p>
                          <p className={`text-[11px] ${mutedText}`}>
                            Combinando: {activeMatch.eventTitle}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] uppercase tracking-wider font-black px-2.5 py-1 rounded-full ${
                            activeMatch.goal === "CRUSH"
                              ? "bg-rose-500/15 text-rose-500"
                              : isLight
                                ? "bg-violet-100 text-violet-700"
                                : "bg-violet-500/15 text-violet-300"
                          }`}
                        >
                          {activeMatch.goal === "CRUSH"
                            ? "Crush no Rolê"
                            : "Amizade & Galera"}
                        </span>
                      </div>

                      <div className="space-y-2.5 max-h-[210px] overflow-y-auto py-2">
                        {activeMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                                msg.isMe
                                  ? "bg-violet-600 text-white"
                                  : isLight
                                    ? "bg-[#FAF9F6] border border-[#E7E5E0] text-[#141416]"
                                    : "bg-white/10 text-zinc-200"
                              }`}
                            >
                              <p>{msg.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <form
                      onSubmit={handleSendChat}
                      className={`pt-3 border-t flex gap-2 ${
                        isLight ? "border-[#E7E5E0]" : "border-white/10"
                      }`}
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Combine o horário ou ponto de encontro..."
                        className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none focus:border-violet-500 ${
                          isLight
                            ? "bg-[#FAF9F6] border-[#E7E5E0] text-[#141416]"
                            : "bg-[#0A0A0C] border-white/10 text-white"
                        }`}
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> Enviar
                      </button>
                    </form>
                  </div>
                )}
              </div>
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
                        ? isLight
                          ? "bg-violet-50 border-violet-500 shadow-xs"
                          : "bg-violet-600/15 border-violet-500"
                        : `${surfaceCard} ${
                            isLight
                              ? "hover:border-zinc-300"
                              : "hover:border-white/25"
                          }`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm">{sq.name}</p>
                      <span
                        className={`text-[10px] font-mono ${
                          isLight ? "text-violet-600" : "text-violet-300"
                        }`}
                      >
                        {sq.inviteCode}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${mutedText}`}>
                      {sq.members.length} membros • {sq.affinityTags.join(", ")}
                    </p>
                  </button>
                );
              })}
            </aside>

            {/* Área Principal do Grupo Selecionado */}
            {activeSquad && (
              <section className="lg:col-span-8 space-y-8">
                {/* Header do Grupo */}
                <div
                  className={`rounded-3xl border p-6 flex flex-wrap items-center justify-between gap-4 ${surfaceCard}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-fuchsia-500" />
                      <h2 className="text-2xl font-black">{activeSquad.name}</h2>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeSquad.affinityTags.map((tag) => (
                        <span
                          key={tag}
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isLight
                              ? "bg-violet-100 text-violet-700"
                              : "bg-violet-500/15 text-violet-300"
                          }`}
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
                          className={`w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white flex items-center justify-center text-xs font-black ring-2 ${
                            isLight ? "ring-white" : "ring-[#141418]"
                          }`}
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
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        isLight
                          ? "bg-[#FAF9F6] hover:bg-zinc-200/70 border border-[#E7E5E0] text-[#141416]"
                          : "bg-white/10 hover:bg-white/15 text-white"
                      }`}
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
                  <h3 className="text-lg font-black">
                    Enquetes & Votação do Grupo
                  </h3>
                  {activeSquad.polls.length === 0 ? (
                    <p className={`text-xs ${mutedText}`}>
                      Nenhuma enquete aberta neste grupo ainda.
                    </p>
                  ) : (
                    activeSquad.polls.map((poll) => (
                      <div
                        key={poll.id}
                        className={`rounded-3xl border p-5 space-y-4 ${surfaceCard}`}
                      >
                        <div>
                          <p className="text-xs text-violet-500 font-bold">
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
                              poll.votes.find((v) => v.choice === opt.id)
                                ?.count ?? 0;
                            const selected = poll.userVote === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                disabled={isPending}
                                onClick={() => handleVote(poll.id, opt.id)}
                                className={`rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                                  selected
                                    ? isLight
                                      ? "bg-violet-50 border-violet-500 text-[#141416]"
                                      : "bg-violet-600/20 border-violet-500 text-white"
                                    : isLight
                                      ? "bg-[#FAF9F6] border-[#E7E5E0] text-zinc-700 hover:border-violet-400"
                                      : "bg-[#0A0A0C] border-white/10 text-zinc-300 hover:border-white/25"
                                }`}
                              >
                                <p className="text-xs font-bold flex items-center gap-1">
                                  {selected && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                  )}
                                  {opt.label}
                                </p>
                                <p className={`text-[11px] mt-1 ${mutedText}`}>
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
                    <div
                      className={`rounded-2xl border p-5 text-xs ${surfaceCard} ${mutedText}`}
                    >
                      Nenhum rateio ativo. Escolha um evento abaixo para iniciar
                      um combo rateado entre amigos.
                    </div>
                  ) : (
                    activeSquad.splitOrders.map((so) => (
                      <div
                        key={so.id}
                        className={`rounded-3xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
                          isLight
                            ? "bg-gradient-to-r from-violet-50 to-white border-violet-200"
                            : "bg-gradient-to-r from-violet-950/60 to-[#141418] border-violet-500/30"
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-sm">{so.title}</p>
                          <p
                            className={`text-xs ${
                              isLight ? "text-zinc-600" : "text-zinc-300"
                            }`}
                          >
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
                    <Sparkles className="w-5 h-5 text-violet-500" />
                    Rolês que combinam com Minha Galera
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {matchedEvents.map((ev) => (
                      <Link
                        key={ev.id}
                        href={`/eventos/${ev.slug}`}
                        className={`rounded-2xl border p-4 flex items-center gap-3 transition-colors hover:border-violet-500/50 ${surfaceCard}`}
                      >
                        <Ticket className="w-5 h-5 text-violet-500 shrink-0" />
                        <div className="truncate">
                          <p className="font-bold text-sm truncate">
                            {ev.title}
                          </p>
                          <p className={`text-xs truncate ${mutedText}`}>
                            {ev.category} • {ev.neighborhood}
                          </p>
                        </div>
                      </Link>
                    ))}
                    {matchedVenues.map((v) => (
                      <Link
                        key={v.id}
                        href={`/lugares/${v.slug}`}
                        className={`rounded-2xl border p-4 flex items-center gap-3 transition-colors hover:border-amber-400/50 ${surfaceCard}`}
                      >
                        <Utensils className="w-5 h-5 text-amber-500 shrink-0" />
                        <div className="truncate">
                          <p className="font-bold text-sm truncate">{v.name}</p>
                          <p className={`text-xs truncate ${mutedText}`}>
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

      {/* MODAL CRIAR NOVO GRUPO */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreateOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className={`relative z-10 w-full max-w-md rounded-3xl border p-6 space-y-4 shadow-2xl ${
                isLight
                  ? "bg-white border-[#E7E5E0] text-[#141416]"
                  : "bg-[#141418] border-white/15 text-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-black text-lg">
                  Criar Novo Grupo em Minha Galera
                </h3>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className={`p-1.5 rounded-full cursor-pointer ${
                    isLight ? "bg-zinc-100 hover:bg-zinc-200" : "bg-white/5"
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome do grupo (ex: Galera do Sunset Pontão)"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:border-violet-500 ${
                  isLight
                    ? "bg-[#FAF9F6] border-[#E7E5E0] text-[#141416]"
                    : "bg-[#0A0A0C] border-white/10 text-white"
                }`}
              />

              <div className="space-y-2">
                <p className={`text-xs font-bold ${mutedText}`}>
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
                            : isLight
                              ? "bg-[#FAF9F6] border-[#E7E5E0] text-zinc-600"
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
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                {isPending ? "Criando grupo..." : "Criar Grupo"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
