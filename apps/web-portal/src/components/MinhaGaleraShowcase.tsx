"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Pause,
  Play,
  QrCode,
  Sparkles,
  Split,
  Users,
  Vote,
} from "lucide-react";
import demoStoryboard from "@/lib/minha-galera-demo.json";
import { RevealSection } from "@/components/MoovaMotionPrimitives";

export function MinhaGaleraShowcase({
  isEditorial,
}: {
  isEditorial: boolean;
}) {
  const scenes = demoStoryboard.scenes;
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const currentScene = scenes[sceneIdx];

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
          {/* COLUNA ESQUERDA: EXPLICAÇÃO CLARA DA FUNCIONALIDADE + BOTÃO */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 text-[11px] font-black uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                Minha Galera &amp; Match de Rolê
              </span>

              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.1]">
                Combine o rolê, divida o Pix e dê match com quem vai no mesmo
                evento
              </h2>

              <p className={`text-sm sm:text-base leading-relaxed ${muted}`}>
                Chega de grupo parado no WhatsApp ou alguém levando calote na
                hora de fechar o camarote. Na área <strong>Minha Galera</strong>,
                seus amigos escolhem o evento juntos e cada um paga sua parte na
                hora.
              </p>
            </div>

            {/* 3 PILARES DA FUNCIONALIDADE */}
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Vote className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black">
                    Enquetes ao vivo no grupo
                  </h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>
                    Votem entre shows, baladas e restaurantes em segundos com
                    placar em tempo real.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Split className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black">
                    Pagamento Rateado (Pix dividido)
                  </h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>
                    Divida ingressos, combos e camarotes igualmente — cada amigo
                    paga seu Pix e recebe o QR Code na própria carteira.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-pink-500/15 text-pink-600 dark:text-pink-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Heart className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-black">
                    Match de Rolê (Like &amp; SuperLike)
                  </h3>
                  <p className={`text-xs leading-relaxed ${muted}`}>
                    Veja quem confirmou presença no mesmo evento e faça amizade
                    ou match antes mesmo da festa começar.
                  </p>
                </div>
              </div>
            </div>

            {/* BOTÃO PRINCIPAL PARA ACESSAR MINHA GALERA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/squads"
                className="px-6 py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 hover:brightness-110 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg shadow-violet-600/25 transition-transform hover:scale-[1.02]"
              >
                <Users className="w-4 h-4" />
                Acessar Minha Galera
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
                Criar grupo grátis
              </Link>
            </div>
          </div>

          {/* COLUNA DIREITA: PLAYER DE VÍDEO ANIMADO GUIADO POR JSON */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden bg-[#0B0B10] border border-white/10 shadow-2xl p-5 sm:p-6 text-white">
              {/* Brilho dinâmico do tema da cena */}
              <div
                className={`pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-gradient-to-br ${currentScene.accent} opacity-25 blur-3xl transition-all duration-700`}
              />

              {/* Barra superior do player (estilo vídeo demo) */}
              <div className="relative z-10 flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-300">
                    Vídeo Exemplo • JSON Motion
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3 h-3" /> Pausar
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" /> Reproduzir
                    </>
                  )}
                </button>
              </div>

              {/* Palco Animado das 4 Cenas do JSON */}
              <div className="relative z-10 min-h-[270px] sm:min-h-[290px] flex flex-col justify-center py-5">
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
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r ${currentScene.accent} text-white`}
                      >
                        {currentScene.badge}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                        {currentScene.title}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {currentScene.subtitle}
                      </p>
                    </div>

                    {/* CENA 1: CRIAÇÃO DO GRUPO */}
                    {currentScene.id === "scene-group" && (
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex -space-x-2">
                            {(currentScene.members ?? []).map((name, i) => (
                              <motion.span
                                key={name}
                                initial={{ opacity: 0, scale: 0.5, x: -10 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                transition={{ delay: 0.15 * i }}
                                className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 border-2 border-[#0B0B10] flex items-center justify-center text-xs font-black"
                              >
                                {name.charAt(0)}
                              </motion.span>
                            ))}
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 font-mono text-[11px] font-bold">
                            {currentScene.inviteCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          4 amigos entraram no grupo agora
                        </p>
                      </div>
                    )}

                    {/* CENA 2: ENQUETE AO VIVO */}
                    {currentScene.id === "scene-poll" && (
                      <div className="space-y-2.5">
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
                                idx === 0
                                  ? "bg-fuchsia-600/35"
                                  : "bg-white/10"
                              }`}
                            />
                            <div className="relative z-10 flex items-center justify-between text-xs font-bold">
                              <span>{opt.label}</span>
                              <span className="text-amber-300">
                                {opt.percent}%
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* CENA 3: MATCH DE ROLÊ */}
                    {currentScene.id === "scene-match" && (
                      <div className="rounded-2xl bg-gradient-to-r from-pink-500/15 via-fuchsia-500/15 to-amber-500/15 border border-pink-500/30 p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <motion.div
                            animate={{ scale: [1, 1.15, 1] }}
                            transition={{ repeat: Infinity, duration: 1.4 }}
                            className="w-11 h-11 rounded-full bg-gradient-to-tr from-pink-500 to-amber-400 flex items-center justify-center shadow-lg"
                          >
                            <Heart className="w-5 h-5 fill-white text-white" />
                          </motion.div>
                          <div>
                            <p className="text-sm font-black">
                              {(currentScene.matchProfiles ?? []).join(" + ")}
                            </p>
                            <p className="text-[11px] text-amber-200">
                              Confirmados em {currentScene.eventLabel}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-black uppercase">
                          SuperLike ★
                        </span>
                      </div>
                    )}

                    {/* CENA 4: PIX RATEADO */}
                    {currentScene.id === "scene-split" && (
                      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-zinc-300">
                            Total do Camarote ({currentScene.totalBRL})
                          </span>
                          <span className="font-black text-emerald-300 text-sm">
                            {currentScene.perPersonBRL} / pessoa
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <CheckCircle2 className="w-4 h-4" />
                            {currentScene.paidCount}/{currentScene.totalMembers}{" "}
                            Pix pagos • Ingressos liberados
                          </span>
                          <QrCode className="w-5 h-5 text-lime-300" />
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Barra de Progresso das Cenas (clicável) */}
              <div className="relative z-10 grid grid-cols-4 gap-2 pt-3 border-t border-white/10">
                {scenes.map((scene, idx) => {
                  const isCurrent = idx === sceneIdx;
                  const isPast = idx < sceneIdx;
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
                            className={`h-full rounded-full bg-gradient-to-r ${scene.accent}`}
                          />
                        ) : (
                          <div
                            className={`h-full rounded-full ${
                              isPast || isCurrent
                                ? `bg-gradient-to-r ${scene.accent} w-full`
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
                        {scene.step}. {scene.badge.split("•")[1]?.trim()}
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
