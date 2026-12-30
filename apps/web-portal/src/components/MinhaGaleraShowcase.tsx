"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Heart,
  Pause,
  Play,
  Split,
  Users,
  Vote,
} from "lucide-react";
import demoStoryboard from "@/lib/minha-galera-demo.json";
import { RevealSection } from "@/components/MoovaMotionPrimitives";
import { Avatar3D, GALERA_CAST } from "@/components/Avatar3D";
import { useMoovaLang, type LangCode } from "@/lib/i18n";

interface GaleraCopy {
  badge: string;
  title: string;
  leadBefore: string;
  leadStrong: string;
  leadAfter: string;
  p1Title: string;
  p1Desc: string;
  p2Title: string;
  p2Desc: string;
  p3Title: string;
  p3Desc: string;
  ctaPrimary: string;
  ctaSecondary: string;
  videoLabel: string;
  pause: string;
  play: string;
  friendsJoined: string;
  confirmedIn: string;
  vipBoxTotal: (total: string) => string;
  perPerson: (amount: string) => string;
  pixPaidReleased: (paid: number, total: number) => string;
  scenes: Record<
    string,
    {
      badge: string;
      shortStep: string;
      title: string;
      subtitle: string;
      options?: [string, string];
    }
  >;
}

const GALERA_I18N: Record<LangCode, GaleraCopy> = {
  "pt-BR": {
    badge: "Minha Galera & Match de Rolê",
    title: "Combine o rolê, divida o Pix e dê match com quem vai no mesmo evento",
    leadBefore:
      "Chega de grupo parado no WhatsApp ou alguém levando calote na hora de fechar o camarote. Na área ",
    leadStrong: "Minha Galera",
    leadAfter:
      ", seus amigos escolhem o evento juntos e cada um paga sua parte na hora.",
    p1Title: "Enquetes ao vivo no grupo",
    p1Desc:
      "Votem entre shows, baladas e restaurantes em segundos com placar em tempo real.",
    p2Title: "Pagamento Rateado (Pix dividido)",
    p2Desc:
      "Divida ingressos, combos e camarotes igualmente — cada amigo paga seu Pix e recebe o QR Code na própria carteira.",
    p3Title: "Match de Rolê (Like & SuperLike)",
    p3Desc:
      "Veja quem confirmou presença no mesmo evento e faça amizade ou match antes mesmo da festa começar.",
    ctaPrimary: "Acessar Minha Galera",
    ctaSecondary: "Criar grupo grátis",
    videoLabel: "Prévia • Minha Galera",
    pause: "Pausar",
    play: "Reproduzir",
    friendsJoined: "4 amigos entraram no grupo agora",
    confirmedIn: "Confirmados em",
    vipBoxTotal: (t) => `Total do Camarote (${t})`,
    perPerson: (a) => `${a} / pessoa`,
    pixPaidReleased: (p, t) => `${p}/${t} Pix pagos • Ingressos liberados`,
    scenes: {
      "scene-group": {
        badge: "PASSO 1 • CRIE SEU GRUPO",
        shortStep: "CRIE SEU GRUPO",
        title: "Bonde do Techno BSB",
        subtitle: "Convide seus amigos com 1 link ou código",
      },
      "scene-poll": {
        badge: "PASSO 2 • ENQUETE AO VIVO",
        shortStep: "ENQUETE AO VIVO",
        title: "Bora rachar o Backstage VIP sexta?",
        subtitle: "A galera vota na hora sem bagunça no chat",
        options: ["Bora! Tô dentro", "Prefiro pista open air"],
      },
      "scene-match": {
        badge: "PASSO 3 • MATCH DE ROLÊ",
        shortStep: "MATCH DE ROLÊ",
        title: "Deu Match no Evento!",
        subtitle: "Dê Like ou SuperLike em quem vai no mesmo show",
      },
      "scene-split": {
        badge: "PASSO 4 • PIX RATEADO",
        shortStep: "PIX RATEADO",
        title: "Cada um paga sua parte na hora",
        subtitle: "Ingressos + cashback Moovs liberados na carteira",
      },
    },
  },
  en: {
    badge: "My Squad & Event Match",
    title: "Plan the night out, split payments, and match with people going to the same event",
    leadBefore:
      "No more stalled group chats or chasing friends to pay for a VIP table. Inside ",
    leadStrong: "My Squad",
    leadAfter:
      ", your crew picks the event together and everyone pays their own share instantly.",
    p1Title: "Live group polls",
    p1Desc:
      "Vote between concerts, clubs, and restaurants in seconds with real-time results.",
    p2Title: "Split Payments (Instant Pix Split)",
    p2Desc:
      "Split tickets, bottle combos, and VIP boxes equally — each friend pays their share and gets their own dynamic QR Code.",
    p3Title: "Event Match (Like & SuperLike)",
    p3Desc:
      "See verified attendees going to the same show and make friends or match before the doors even open.",
    ctaPrimary: "Open My Squad",
    ctaSecondary: "Create free squad",
    videoLabel: "Preview • My Crew",
    pause: "Pause",
    play: "Play",
    friendsJoined: "4 friends just joined the squad",
    confirmedIn: "Confirmed for",
    vipBoxTotal: (t) => `VIP Box Total (${t})`,
    perPerson: (a) => `${a} / person`,
    pixPaidReleased: (p, t) => `${p}/${t} shares paid • Tickets unlocked`,
    scenes: {
      "scene-group": {
        badge: "STEP 1 • CREATE YOUR SQUAD",
        shortStep: "CREATE SQUAD",
        title: "BSB Techno Crew",
        subtitle: "Invite your friends with 1 link or invite code",
      },
      "scene-poll": {
        badge: "STEP 2 • LIVE POLL",
        shortStep: "LIVE POLL",
        title: "Split the Backstage VIP table this Friday?",
        subtitle: "Everyone votes in seconds with zero chat chaos",
        options: ["Count me in!", "Prefer open-air dancefloor"],
      },
      "scene-match": {
        badge: "STEP 3 • EVENT MATCH",
        shortStep: "EVENT MATCH",
        title: "It's an Event Match!",
        subtitle: "Send a Like or SuperLike to people attending the same show",
      },
      "scene-split": {
        badge: "STEP 4 • SPLIT PAYMENT",
        shortStep: "SPLIT PIX",
        title: "Everyone pays their own share instantly",
        subtitle: "Tickets + Moovs cashback unlocked in each wallet",
      },
    },
  },
  es: {
    badge: "Mi Grupo & Match de Salida",
    title: "Organiza la salida, divide el pago y haz match con quienes van al mismo evento",
    leadBefore:
      "Basta de grupos parados en WhatsApp o amigos que no pagan su parte del palco VIP. En ",
    leadStrong: "Mi Grupo",
    leadAfter:
      ", tus amigos eligen el evento juntos y cada uno paga su parte al instante.",
    p1Title: "Encuestas en vivo en el grupo",
    p1Desc:
      "Voten entre shows, fiestas y restaurantes en segundos con marcador en tiempo real.",
    p2Title: "Pago Dividido (Pix dividido)",
    p2Desc:
      "Divide entradas, combos y palcos en partes iguales — cada amigo paga lo suyo y recibe el Código QR en su propia billetera.",
    p3Title: "Match de Salida (Like & SuperLike)",
    p3Desc:
      "Mira quién confirmó asistencia al mismo evento y haz amigos o match antes de que empiece la fiesta.",
    ctaPrimary: "Abrir Mi Grupo",
    ctaSecondary: "Crear grupo gratis",
    videoLabel: "Vista previa • Mi Grupo",
    pause: "Pausar",
    play: "Reproducir",
    friendsJoined: "4 amigos acaban de unirse al grupo",
    confirmedIn: "Confirmados en",
    vipBoxTotal: (t) => `Total del Palco (${t})`,
    perPerson: (a) => `${a} / persona`,
    pixPaidReleased: (p, t) => `${p}/${t} pagos listos • Entradas liberadas`,
    scenes: {
      "scene-group": {
        badge: "PASO 1 • CREA TU GRUPO",
        shortStep: "CREA TU GRUPO",
        title: "Crew Techno BSB",
        subtitle: "Invita a tus amigos con 1 enlace o código",
      },
      "scene-poll": {
        badge: "PASO 2 • ENCUESTA EN VIVO",
        shortStep: "ENCUESTA EN VIVO",
        title: "¿Dividimos el Backstage VIP el viernes?",
        subtitle: "Todos votan al instante sin desorden en el chat",
        options: ["¡Vamos! Me sumo", "Prefiero pista open air"],
      },
      "scene-match": {
        badge: "PASO 3 • MATCH DE SALIDA",
        shortStep: "MATCH DE SALIDA",
        title: "¡Hubo Match en el Evento!",
        subtitle: "Da Like o SuperLike a quienes van al mismo show",
      },
      "scene-split": {
        badge: "PASO 4 • PAGO DIVIDIDO",
        shortStep: "PAGO DIVIDIDO",
        title: "Cada uno paga su parte al instante",
        subtitle: "Entradas + cashback Moovs liberados en la billetera",
      },
    },
  },
};

const CAST_SIZES = {
  sm: "w-11",
  md: "w-14",
  lg: "w-[4.25rem] sm:w-20",
  xl: "w-24 sm:w-28",
} as const;

function CastMember({
  name,
  index,
  size,
  voted = false,
  loved = false,
  tag,
  tilt = 0,
}: {
  name: string;
  index: number;
  size: keyof typeof CAST_SIZES;
  voted?: boolean;
  loved?: boolean;
  tag?: string;
  tilt?: number;
}) {
  const reduceMotion = useReducedMotion();
  const cast = GALERA_CAST[name] ?? GALERA_CAST.Ana;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: tilt }}
      transition={{ delay: 0.08 * index, type: "spring", stiffness: 260, damping: 20 }}
      className="flex flex-col items-center gap-1"
    >
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
        transition={{
          duration: 3.2 + index * 0.4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.3,
        }}
        className="relative"
      >
        <Avatar3D {...cast} loved={loved} className={CAST_SIZES[size]} title={name} />
        {voted && (
          <span className="absolute top-0 right-0 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center ring-2 ring-[#0B0B10]">
            <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </motion.div>
      <span className="text-[10px] font-medium text-zinc-400 leading-none">
        {name.split(" ")[0]}
      </span>
      {tag && (
        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold tabular-nums">
          {tag}
        </span>
      )}
    </motion.div>
  );
}

export function MinhaGaleraShowcase({
  isEditorial,
}: {
  isEditorial: boolean;
}) {
  const lang = useMoovaLang();
  const gt = GALERA_I18N[lang];
  const scenes = demoStoryboard.scenes;
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const reduceMotion = useReducedMotion();
  const members =
    (scenes[0] as { members?: string[] }).members ?? [];
  const currentScene = scenes[sceneIdx];
  const currentSceneCopy = gt.scenes[currentScene.id];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setSceneIdx((prev) => (prev + 1) % scenes.length);
    }, currentScene.durationMs);
    return () => window.clearTimeout(timer);
  }, [sceneIdx, isPlaying, currentScene.durationMs, scenes.length]);

  const cardSurface = isEditorial
    ? "bg-white border-[#E7E5E0] shadow-md"
    : "bg-[#131318] border-white/10 shadow-2xl";
  const muted = isEditorial ? "text-zinc-600" : "text-zinc-400";

  return (
    <RevealSection>
      <section
        className={`rounded-[2rem] border p-6 sm:p-9 lg:p-10 transition-colors ${cardSurface}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* COLUNA ESQUERDA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-300">
                {gt.badge}
              </span>

              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.1]">
                {gt.title}
              </h2>

              <p className={`text-sm sm:text-base leading-relaxed ${muted}`}>
                {gt.leadBefore}
                <strong>{gt.leadStrong}</strong>
                {gt.leadAfter}
              </p>
            </div>

            {/* 3 PILARES DA FUNCIONALIDADE */}
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Vote className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black">{gt.p1Title}</h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>
                    {gt.p1Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Split className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black">{gt.p2Title}</h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>
                    {gt.p2Desc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Heart className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black">{gt.p3Title}</h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>
                    {gt.p3Desc}
                  </p>
                </div>
              </div>
            </div>

            {/* BOTÃO PRINCIPAL */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/squads"
                className="px-6 py-3.5 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors"
              >
                <Users className="w-4 h-4" />
                {gt.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/squads"
                className={`px-4 py-3 rounded-full border text-xs font-bold transition-colors ${
                  isEditorial
                    ? "bg-[#FAF9F6] border-zinc-200 text-zinc-700 hover:border-violet-500"
                    : "bg-white/5 border-white/15 text-zinc-200 hover:border-violet-400"
                }`}
              >
                {gt.ctaSecondary}
              </Link>
            </div>
          </div>

          {/* COLUNA DIREITA: PLAYER DE VÍDEO ANIMADO GUIADO POR JSON */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden bg-[#0B0B10] border border-white/10 p-5 sm:p-6 text-white">
              <div className="relative z-10 flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-300">
                    {gt.videoLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3 h-3" /> {gt.pause}
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" /> {gt.play}
                    </>
                  )}
                </button>
              </div>

              <div className="relative z-10 min-h-[330px] sm:min-h-[340px] flex flex-col justify-center py-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentScene.id}
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -14, scale: 0.97 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <span
                        className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-white/10 text-zinc-200"
                      >
                        {currentSceneCopy?.badge ?? currentScene.badge}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                        {currentSceneCopy?.title ?? currentScene.title}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {currentSceneCopy?.subtitle ?? currentScene.subtitle}
                      </p>
                    </div>

                    {currentScene.id === "scene-group" && (
                      <div className="space-y-3">
                        <div className="flex items-end justify-center gap-2 sm:gap-3">
                          {members.map((name, i) => (
                            <CastMember key={name} name={name} index={i} size="lg" />
                          ))}
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                          <p className="text-[11px] text-zinc-300 font-medium flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                            {gt.friendsJoined}
                          </p>
                          <span className="font-mono text-[11px] font-semibold text-violet-300">
                            {currentScene.inviteCode}
                          </span>
                        </div>
                      </div>
                    )}

                    {currentScene.id === "scene-poll" && (
                      <div className="space-y-3">
                        <div className="flex items-end justify-center gap-3">
                          {members.map((name, i) => (
                            <CastMember key={name} name={name} index={i} size="sm" voted />
                          ))}
                        </div>
                        <div className="space-y-2">
                          {(currentScene.options ?? []).map((opt, idx) => (
                            <div
                              key={opt.label}
                              className="relative overflow-hidden rounded-xl bg-white/5 border border-white/10 p-3"
                            >
                              <motion.div
                                initial={{ width: "0%" }}
                                animate={{ width: `${opt.percent}%` }}
                                transition={{
                                  duration: 0.9,
                                  delay: 0.2 + idx * 0.15,
                                  ease: "easeOut",
                                }}
                                className={`absolute inset-y-0 left-0 ${
                                  idx === 0 ? "bg-violet-500/35" : "bg-white/10"
                                }`}
                              />
                              <div className="relative z-10 flex items-center justify-between text-xs font-semibold">
                                <span>
                                  {currentSceneCopy?.options?.[idx] ?? opt.label}
                                </span>
                                <span className="text-amber-300 tabular-nums">
                                  {opt.percent}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentScene.id === "scene-match" && (
                      <div className="space-y-3">
                        <div className="flex items-end justify-center gap-1">
                          {(currentScene.matchProfiles ?? []).map((name, i) => (
                            <div key={name} className="flex items-end">
                              <CastMember
                                name={name}
                                index={i}
                                size="xl"
                                loved
                                tilt={i === 0 ? 6 : -6}
                              />
                              {i === 0 && (
                                <motion.span
                                  animate={reduceMotion ? undefined : { scale: [1, 1.18, 1] }}
                                  transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                                  className="mx-1 mb-10 w-9 h-9 rounded-full bg-pink-500 flex items-center justify-center"
                                >
                                  <Heart className="w-4 h-4 fill-white text-white" aria-hidden="true" />
                                </motion.span>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                          <p className="text-[11px] text-zinc-300">
                            {gt.confirmedIn}{" "}
                            <strong className="text-white">{currentScene.eventLabel}</strong>
                          </p>
                          <span className="px-2 py-0.5 rounded-md bg-amber-300 text-zinc-950 text-[10px] font-semibold uppercase">
                            SuperLike
                          </span>
                        </div>
                      </div>
                    )}

                    {currentScene.id === "scene-split" && (
                      <div className="space-y-3">
                        <div className="flex items-end justify-center gap-3">
                          {members.map((name, i) => (
                            <CastMember
                              key={name}
                              name={name}
                              index={i}
                              size="md"
                              voted
                              tag={currentScene.perPersonBRL ?? "R$ 75,00"}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs">
                          <span className="text-zinc-300">
                            {gt.vipBoxTotal(currentScene.totalBRL ?? "R$ 300,00")}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            {gt.pixPaidReleased(
                              currentScene.paidCount ?? 4,
                              currentScene.totalMembers ?? 4
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Barra de Progresso das Cenas */}
              <div className="relative z-10 grid grid-cols-4 gap-2 pt-3 border-t border-white/10">
                {scenes.map((scene, idx) => {
                  const isCurrent = idx === sceneIdx;
                  const isPast = idx < sceneIdx;
                  const sceneCopy = gt.scenes[scene.id];
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setSceneIdx(idx)}
                      className="text-left space-y-1.5 cursor-pointer group"
                    >
                      <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                        {isCurrent && isPlaying ? (
                          <motion.div
                            key={`${scene.id}-${sceneIdx}`}
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{
                              duration: scene.durationMs / 1000,
                              ease: "linear",
                            }}
                            className="h-full rounded-full bg-violet-400"
                          />
                        ) : (
                          <div
                            className={`h-full rounded-full ${
                              isPast || isCurrent
                                ? "bg-violet-400 w-full"
                                : "w-0"
                            }`}
                          />
                        )}
                      </div>
                      <p
                        className={`text-[10px] font-bold truncate transition-colors ${
                          isCurrent
                            ? "text-white"
                            : "text-zinc-500 group-hover:text-zinc-300"
                        }`}
                      >
                        {scene.step}.{" "}
                        {sceneCopy?.shortStep ??
                          scene.badge.split("•")[1]?.trim()}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </RevealSection>
  );
}
