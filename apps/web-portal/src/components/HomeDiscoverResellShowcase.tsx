"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Calendar,
  MapPin,
  RefreshCw,
  Send,
  MoreHorizontal,
  Heart,
  Pause,
  Play,
  ShieldCheck,
  Coins,
} from "lucide-react";
import { useMoovaLang } from "@/lib/i18n";

interface DemoDiscoverEvent {
  id: string;
  title: string;
  by: string;
  datePt: string;
  dateEn: string;
  dateEs: string;
  venue: string;
  friendsCount: string;
  image: string;
  badge: string;
}

const DEMO_DISCOVER_EVENTS: DemoDiscoverEvent[] = [
  {
    id: "demo-1",
    title: "SOLARIS // Open Air",
    by: "By Pulse Collective",
    datePt: "Sáb, 18 mai • 22h00",
    dateEn: "Sat, May 18 • 10:00 PM",
    dateEs: "Sáb, 18 may • 22:00",
    venue: "Orla Arena • Brasília",
    friendsCount: "4 amigos e 1,2 mil vão",
    image:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=700&auto=format&fit=crop&q=80",
    badge: "+5% Moovs",
  },
  {
    id: "demo-2",
    title: "NEON NIGHTS // Rooftop",
    by: "By Skyline Club",
    datePt: "Sex, 24 mai • 21h00",
    dateEn: "Fri, May 24 • 9:00 PM",
    dateEs: "Vie, 24 may • 21:00",
    venue: "Skyline Terraço • Lago Sul",
    friendsCount: "2 amigos e 840 vão",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=700&auto=format&fit=crop&q=80",
    badge: "Revenda Ativa",
  },
  {
    id: "demo-3",
    title: "ACÚSTICO AO PÔR DO SOL",
    by: "By Lago Sessions",
    datePt: "Dom, 26 mai • 17h30",
    dateEn: "Sun, May 26 • 5:30 PM",
    dateEs: "Dom, 26 may • 17:30",
    venue: "Pontão Deck • Lago Paranoá",
    friendsCount: "6 amigos e 610 vão",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700&auto=format&fit=crop&q=80",
    badge: "Bar -22%",
  },
];

export function HomeDiscoverResellShowcase({
  discoverTitle1,
  discoverTitle2,
  resaleTitle1,
  resaleTitle2,
  resaleBoxTitle,
  resaleBoxDesc,
  resaleReceive,
  resaleSub,
  resaleBtn,
}: {
  discoverTitle1: string;
  discoverTitle2: string;
  resaleTitle1: string;
  resaleTitle2: string;
  resaleBoxTitle: string;
  resaleBoxDesc: string;
  resaleReceive: string;
  resaleSub: string;
  resaleBtn: string;
}) {
  const lang = useMoovaLang();
  const [slideIdx, setSlideIdx] = useState(0);
  const [discoverPlaying, setDiscoverPlaying] = useState(true);

  const [resellMode, setResellMode] = useState<"TICKET_3D" | "RESALE_CARD">("TICKET_3D");
  const [resellPlaying, setResellPlaying] = useState(true);
  const [demoQrUrl, setDemoQrUrl] = useState<string>("");
  const reduceMotion = useReducedMotion();
  const floatIdle = resellPlaying && !reduceMotion;

  useEffect(() => {
    QRCode.toDataURL("MOOVA-DEMO-AURORA-2026-VIP", {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 220,
      color: { dark: "#141416", light: "#FFFFFF" },
    })
      .then(setDemoQrUrl)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!discoverPlaying) return;
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % DEMO_DISCOVER_EVENTS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [discoverPlaying]);

  useEffect(() => {
    if (!resellPlaying) return;
    const timer = setInterval(() => {
      setResellMode((m) => (m === "TICKET_3D" ? "RESALE_CARD" : "TICKET_3D"));
    }, 4200);
    return () => clearInterval(timer);
  }, [resellPlaying]);

  const currentEvent = DEMO_DISCOVER_EVENTS[slideIdx];
  const eventDateLabel =
    lang === "en"
      ? currentEvent.dateEn
      : lang === "es"
        ? currentEvent.dateEs
        : currentEvent.datePt;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* === ESQUERDA: DESCUBRA (CARROSSEL 3 EVENTOS NO MOCKUP DE CELULAR) === */}
      <div className="relative rounded-[2rem] bg-[#111114] text-white border border-white/10 p-8 sm:p-10 pb-14 flex flex-col justify-between gap-7 overflow-hidden">
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-center leading-tight">
          {discoverTitle1}
          <br />
          {discoverTitle2}
        </h2>

        {/* Mockup de Smartphone */}
        <div className="mx-auto w-full max-w-[270px] rounded-[2.2rem] border-[5px] border-zinc-700/80 bg-[#0A0A0C] p-3 shadow-2xl shadow-black/60 space-y-3">
          {/* Dynamic Island */}
          <div className="flex items-center justify-between px-2 pt-0.5 text-[9px] font-bold text-zinc-400">
            <span>9:41</span>
            <span className="w-14 h-3 rounded-full bg-zinc-800" />
            <span>5G</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentEvent.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-2.5"
            >
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-900">
                <img
                  src={currentEvent.image}
                  alt={currentEvent.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] text-[9px] font-black">
                  {currentEvent.badge}
                </span>
                <span className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-black/65 backdrop-blur flex items-center justify-center">
                  <Heart className="w-3 h-3 text-white" />
                </span>
              </div>

              <div className="space-y-1.5 px-1">
                <div>
                  <p className="font-black text-sm text-white truncate">
                    {currentEvent.title}
                  </p>
                  <p className="text-[10.5px] text-zinc-400">{currentEvent.by}</p>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-zinc-300">
                  <span className="inline-flex -space-x-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#b15edb] ring-1 ring-[#0A0A0C]" />
                    <span className="w-4 h-4 rounded-full bg-[#ebcb7f] ring-1 ring-[#0A0A0C]" />
                  </span>
                  <span className="truncate">{currentEvent.friendsCount}</span>
                </div>

                <div className="space-y-1 pt-1 border-t border-white/10 text-[10.5px] text-zinc-300">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-[#ebcb7f] shrink-0" />
                    <span>{eventDateLabel}</span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3 h-3 text-[#b15edb] shrink-0" />
                    <span className="truncate">{currentEvent.venue}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                    <RefreshCw className="w-3 h-3 shrink-0" />
                    <span>
                      {lang === "en"
                        ? "Ticket resale available"
                        : lang === "es"
                          ? "Reventa oficial disponible"
                          : "Revenda oficial ativa"}
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Pontinhos do Carrossel */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {DEMO_DISCOVER_EVENTS.map((ev, idx) => (
              <button
                key={ev.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === slideIdx ? "w-5 bg-[#ebcb7f]" : "w-1.5 bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Botão Play / Pause */}
        <button
          type="button"
          onClick={() => setDiscoverPlaying((p) => !p)}
          aria-label={discoverPlaying ? "Pausar carrossel" : "Reproduzir carrossel"}
          className="absolute bottom-5 left-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white cursor-pointer"
        >
          {discoverPlaying ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5 ml-0.5" />
          )}
        </button>
      </div>

      {/* === DIREITA: REVENDA COM INGRESSO 3D FLUTUANTE === */}
      <div className="relative rounded-[2rem] bg-[#F4F4F6] text-[#141416] border border-zinc-200 p-8 sm:p-10 pb-14 flex flex-col justify-between gap-7 overflow-hidden">
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-center leading-tight">
          {resaleTitle1}
          <br />
          {resaleTitle2}
        </h2>

        <div className="mx-auto w-full max-w-xs min-h-[300px] flex flex-col items-center justify-center [perspective:1100px]">
          <AnimatePresence mode="wait">
            {resellMode === "TICKET_3D" ? (
              <motion.div
                key="ticket-3d"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                className="flex flex-col items-center gap-5"
              >
              <motion.div
                animate={
                  floatIdle
                    ? { rotateY: [-8, 8, -8], rotateX: [3, -3, 3], y: [0, -5, 0] }
                    : { rotateY: -6, rotateX: 2, y: 0 }
                }
                transition={
                  floatIdle
                    ? {
                        rotateY: { duration: 7, repeat: Infinity, ease: "easeInOut" },
                        rotateX: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
                        y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
                      }
                    : { duration: 0.4 }
                }
                className="flex flex-col items-center gap-5"
              >
                {/* Bilhete 3D MOOVA (evento fictício) */}
                <div className="relative w-[220px] rounded-2xl overflow-hidden shadow-xl shadow-zinc-900/20 border border-zinc-300/80 bg-[#E6E6EA]">
                  {/* Topo Preto com Logo MOOVA + Notch */}
                  <div className="relative bg-[#0B0B0F] text-white px-4 pt-4 pb-3 flex flex-col items-center gap-1">
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#F4F4F6]" />
                    <img
                      src="/brand/White.svg"
                      alt="MOOVA"
                      className="h-4 w-auto object-contain opacity-95"
                    />
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#ebcb7f]">
                      AURORA // Open Air
                    </span>
                  </div>

                  {/* Corpo do QR Code */}
                  <div className="p-4 flex flex-col items-center gap-2 bg-gradient-to-b from-[#FFFFFF] to-[#E2E2E7]">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-500">
                      Pista VIP • Demo
                    </span>
                    {demoQrUrl ? (
                      <img
                        src={demoQrUrl}
                        alt="QR Code Demo"
                        className="w-28 h-28 rounded-lg bg-white p-1 shadow-sm"
                      />
                    ) : (
                      <div className="w-28 h-28 rounded-lg bg-zinc-200" />
                    )}
                    <div className="w-full flex items-center justify-between text-[8px] font-mono text-zinc-500 pt-1 border-t border-dashed border-zinc-400">
                      <span>{lang === "en" ? "SAT, MAY 18" : "SÁB, 18 MAI"}</span>
                      <span>R$ 100,00</span>
                    </div>
                  </div>
                </div>

                {/* 3 Ícones de Ação abaixo do bilhete 3D */}
                <div className="flex items-center gap-5 text-[11px] font-bold text-zinc-700">
                  <button
                    type="button"
                    onClick={() => setResellMode("RESALE_CARD")}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                  >
                    <span className="w-10 h-10 rounded-full bg-white group-hover:bg-[#141416] group-hover:text-white border border-zinc-300 shadow-sm flex items-center justify-center transition-colors">
                      <RefreshCw className="w-4 h-4" />
                    </span>
                    <span>{lang === "en" ? "Resell" : lang === "es" ? "Revender" : "Revender"}</span>
                  </button>
                  <Link
                    href="/ingressos"
                    className="flex flex-col items-center gap-1 group"
                  >
                    <span className="w-10 h-10 rounded-full bg-white group-hover:bg-[#141416] group-hover:text-white border border-zinc-300 shadow-sm flex items-center justify-center transition-colors">
                      <Send className="w-4 h-4" />
                    </span>
                    <span>{lang === "en" ? "Send" : lang === "es" ? "Enviar" : "Enviar"}</span>
                  </Link>
                  <Link
                    href="/ingressos"
                    className="flex flex-col items-center gap-1 group"
                  >
                    <span className="w-10 h-10 rounded-full bg-white group-hover:bg-[#141416] group-hover:text-white border border-zinc-300 shadow-sm flex items-center justify-center transition-colors">
                      <MoreHorizontal className="w-4 h-4" />
                    </span>
                    <span>{lang === "en" ? "More" : lang === "es" ? "Más" : "Mais"}</span>
                  </Link>
                </div>
              </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="resale-card"
                initial={{ opacity: 0, scale: 0.94, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -10 }}
                transition={{ duration: 0.28 }}
                className="w-full rounded-2xl bg-white p-5 shadow-xl border border-zinc-200 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#7e2cb0]" />
                      {resaleBoxTitle}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{resaleBoxDesc}</p>
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3.5 text-center space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                    {resaleReceive}
                  </p>
                  <p className="text-2xl font-black">R$ 95,00</p>
                  <p className="text-[11px] text-zinc-600 inline-flex items-center gap-1 justify-center">
                    <Coins className="w-3 h-3 text-[#b15edb]" />
                    {resaleSub}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setResellMode("TICKET_3D")}
                    className="px-3 py-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold cursor-pointer"
                  >
                    {lang === "en" ? "Back" : lang === "es" ? "Volver" : "Voltar"}
                  </button>
                  <Link
                    href="/ingressos"
                    className="flex-1 py-3 rounded-lg bg-[#141416] hover:bg-zinc-800 text-white text-center text-xs font-black uppercase tracking-wider transition-colors"
                  >
                    {resaleBtn}
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Botão Play / Pause */}
        <button
          type="button"
          onClick={() => setResellPlaying((p) => !p)}
          aria-label={resellPlaying ? "Pausar animação" : "Reproduzir animação"}
          className="absolute bottom-5 left-5 w-9 h-9 rounded-full bg-zinc-200/80 hover:bg-zinc-300 border border-zinc-300 flex items-center justify-center text-zinc-700 cursor-pointer"
        >
          {resellPlaying ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5 ml-0.5" />
          )}
        </button>
      </div>
    </section>
  );
}
