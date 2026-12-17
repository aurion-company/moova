"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Store,
  Megaphone,
  BarChart3,
  Landmark,
  Bell,
  HelpCircle,
  ChevronDown,
  Info,
  Plus,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import {
  calculateOrderSplit,
  simulateAnticipation,
  type FeeAbsorptionMode,
} from "@moova/shared-types";
import type { HomeDataPayload } from "@/lib/home-data";

type TopTab = "EVENTS" | "MY_PAGE" | "MARKETING" | "ANALYTICS" | "FINANCE";
type SideSection =
  | "OVERVIEW"
  | "SALES"
  | "DEMOGRAPHICS"
  | "TRAFFIC"
  | "RESERVATIONS";

export function PartnerDashboardClient({ data }: { data: HomeDataPayload }) {
  const [topTab, setTopTab] = useState<TopTab>("ANALYTICS");
  const [sideSection, setSideSection] = useState<SideSection>("OVERVIEW");
  const [selectedEventId, setSelectedEventId] = useState<string>("ALL");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventTierPrice, setNewEventTierPrice] = useState("100");
  const [newEventBatchRule, setNewEventBatchRule] = useState<"STOCK" | "DATE">("STOCK");
  const [feeMode, setFeeMode] = useState<FeeAbsorptionMode>("CLIENT_PAYS");
  const [anticipationDays, setAnticipationDays] = useState(15);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  const previewSplit = calculateOrderSplit({
    ticketNetAmountCents: Math.max(0, Math.round(Number(newEventTierPrice || 0) * 100)),
    platformFeePercent: 10,
    feeMode,
  });

  const anticipationSim = simulateAnticipation(4850000, 1.9, anticipationDays);

  const selectedEvent =
    selectedEventId === "ALL"
      ? null
      : data.events.find((e) => e.id === selectedEventId) ?? null;

  // Métricas dinâmicas baseadas no evento selecionado
  const multiplier = selectedEvent ? 0.35 : 1;
  const totalContacts = Math.round(1099 * multiplier);
  const followers = Math.round(321 * multiplier);
  const emailSubs = Math.round(198 * multiplier);
  const pushSubs = Math.round(92 * multiplier);

  const recencyRows = [
    { label: "< 3 meses", count: Math.round(3741 * multiplier), pct: "37%" },
    { label: "3 a 6 meses", count: Math.round(5201 * multiplier), pct: "50%" },
    { label: "6 a 12 meses", count: Math.round(1954 * multiplier), pct: "19%" },
    { label: "12 a 24 meses", count: Math.round(1227 * multiplier), pct: "12%" },
    { label: "> 24 meses", count: Math.round(614 * multiplier), pct: "6%" },
  ];

  function handleQuickCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    setCreatedBanner(
      `Evento "${newEventTitle}" criado com 1º Lote (R$ ${newEventTierPrice},00) e virada automática por ${
        newEventBatchRule === "STOCK" ? "Estoque" : "Data"
      }!`
    );
    setNewEventTitle("");
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] flex flex-col">
      {/* TOP NAVIGATION BAR (ESTILO SMARTBOARD) */}
      <header className="h-14 bg-[#111114] border-b border-white/5 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          <Link
            href="/"
            className="text-zinc-400 hover:text-white inline-flex items-center gap-2 shrink-0"
            title="Voltar ao Portal B2C"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <img
              src="/brand/White.svg"
              alt="MOOVA"
              className="h-5 w-auto object-contain"
            />
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {(
              [
                { id: "EVENTS", label: "Eventos", icon: Calendar },
                { id: "MY_PAGE", label: "Minha Página", icon: Store },
                { id: "MARKETING", label: "Marketing", icon: Megaphone },
                { id: "ANALYTICS", label: "Analytics", icon: BarChart3 },
                { id: "FINANCE", label: "Financeiro & Split", icon: Landmark },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = topTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTopTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "text-violet-400 bg-violet-500/10"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Direita: News, Help, Organizer */}
        <div className="hidden md:flex items-center gap-4 text-xs text-zinc-400 shrink-0">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Novidades</span>
            <span className="w-4 h-4 rounded-full bg-violet-600 text-[10px] font-bold text-white flex items-center justify-center">
              2
            </span>
          </button>
          <HelpCircle className="w-4 h-4 hover:text-white cursor-pointer" />
          <div className="flex items-center gap-2 pl-2 border-l border-white/10">
            <span className="w-6 h-6 rounded-md bg-white/10 text-[11px] font-black text-white flex items-center justify-center">
              B
            </span>
            <span className="text-zinc-200 font-semibold">BSB Pulse</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </header>

      {/* BODY: SIDEBAR + MAIN CONTENT */}
      <div className="flex-1 flex">
        {/* LEFT SIDEBAR */}
        <aside className="hidden md:flex w-60 bg-[#0E0E11] border-r border-white/5 flex-col py-6 shrink-0">
          <p className="px-6 text-sm font-bold text-zinc-200 mb-6">
            {topTab === "ANALYTICS"
              ? "Analytics"
              : topTab === "EVENTS"
                ? "Gestão de Eventos"
                : topTab === "FINANCE"
                  ? "Financeiro & Split"
                  : "Painel Parceiro"}
          </p>

          <div className="space-y-1 text-xs">
            <button
              type="button"
              onClick={() => setSideSection("SALES")}
              className={`w-full text-left px-6 py-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                sideSection === "SALES"
                  ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>Vendas & Lotes</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            <div className="pt-2">
              <p className="px-6 py-1.5 text-[11px] font-semibold text-violet-400">
                Comunidade
              </p>
              {(
                [
                  { id: "OVERVIEW", label: "Overview" },
                  { id: "DEMOGRAPHICS", label: "Perfil Sociodemográfico" },
                  { id: "TRAFFIC", label: "Tráfego & Promoters" },
                  { id: "RESERVATIONS", label: "Reservas (Restaurantes)" },
                ] as const
              ).map((sub) => {
                const active = sideSection === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSideSection(sub.id)}
                    className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                      active
                        ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-6 sm:p-8 max-w-6xl space-y-6">
          {createdBanner && (
            <div className="rounded-xl bg-lime-400/10 border border-lime-400/30 px-4 py-3 text-xs text-lime-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{createdBanner}</span>
            </div>
          )}

          {topTab === "EVENTS" ? (
            /* CRIADOR RÁPIDO DE EVENTOS & LOTES AUTOMÁTICOS */
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold">Criar Evento & Lotes</h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Configure virada automática por estoque ou data e split nativo.
                </p>
              </div>

              <form
                onSubmit={handleQuickCreateEvent}
                className="rounded-xl bg-[#141418] border border-white/5 p-6 space-y-4 max-w-2xl"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">
                    Título do Evento
                  </label>
                  <input
                    type="text"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="Ex: After do Lago — Edição Inverno BSB"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Preço 1º Lote (R$)
                    </label>
                    <input
                      type="number"
                      value={newEventTierPrice}
                      onChange={(e) => setNewEventTierPrice(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Regra de Virada de Lote
                    </label>
                    <select
                      value={newEventBatchRule}
                      onChange={(e) =>
                        setNewEventBatchRule(e.target.value as "STOCK" | "DATE")
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    >
                      <option value="STOCK">Automática por Estoque</option>
                      <option value="DATE">Automática por Data</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">
                    Quem paga a Taxa de Conveniência (10% • mín. R$ 3,00)?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "CLIENT_PAYS", label: "Cliente paga" },
                        { id: "SPLIT_50_50", label: "Dividida 50/50" },
                        { id: "PRODUCER_ABSORBS", label: "Produtor absorve" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setFeeMode(m.id)}
                        className={`py-2 px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                          feeMode === m.id
                            ? "bg-violet-600/20 border-violet-500 text-violet-200"
                            : "bg-[#0A0A0C] border-white/10 text-zinc-400"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prévia em tempo real do Split */}
                <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-zinc-500">Cliente paga</p>
                    <p className="font-bold text-white text-sm mt-0.5">
                      {(previewSplit.totalGrossCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Produtor recebe líquido</p>
                    <p className="font-bold text-lime-300 text-sm mt-0.5">
                      {(previewSplit.producerSplitCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Taxa Moova (NF-e)</p>
                    <p className="font-bold text-violet-300 text-sm mt-0.5">
                      {(previewSplit.platformSplitCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Publicar Evento na Moova
                </button>

                <Link
                  href="/parceiro/mapa-builder"
                  className="ml-3 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black transition-colors"
                >
                  <Sparkles className="w-4 h-4" /> Abrir Montador de Mapa Premium (IA)
                </Link>
              </form>
            </div>
          ) : topTab === "FINANCE" ? (
            /* FINANCEIRO, SPLIT & ANTECIPAÇÃO DE RECEBÍVEIS */
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold">Financeiro, Split & Antecipação</h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Repasses líquidos sem bitributação e simulador de antecipação (1,5% a 2,5% a.m.).
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl bg-[#141418] border border-white/5 p-5">
                  <p className="text-xs text-zinc-400">Saldo Disponível (Split)</p>
                  <p className="text-2xl font-black text-lime-300 mt-1">R$ 48.500,00</p>
                </div>
                <div className="rounded-xl bg-[#141418] border border-white/5 p-5">
                  <p className="text-xs text-zinc-400">Taxa Antecipação (1,9% a.m.)</p>
                  <p className="text-2xl font-black text-white mt-1">
                    {(anticipationSim.feeCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </p>
                </div>
                <div className="rounded-xl bg-[#141418] border border-white/5 p-5">
                  <p className="text-xs text-zinc-400">Valor Líquido Hoje</p>
                  <p className="text-2xl font-black text-violet-300 mt-1">
                    {(anticipationSim.netPayoutCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-[#141418] border border-white/5 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold">Prazo de antecipação: {anticipationDays} dias</p>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={anticipationDays}
                    onChange={(e) => setAnticipationDays(Number(e.target.value))}
                    className="w-56 accent-violet-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCreatedBanner(
                      `Solicitação de antecipação de ${(anticipationSim.netPayoutCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} enviada via Pix!`
                    )
                  }
                  className="px-5 py-2.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer"
                >
                  Solicitar Antecipação via Pix
                </button>
              </div>
            </div>
          ) : topTab === "MARKETING" ? (
            /* COMUNIDADE VIP / EMBAIXADORAS (ESTILO AMIGAS VIP BRASÍLIA) */
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-pink-400 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> Comunidade de Divulgação & Permuta
                </span>
                <h1 className="text-xl font-bold mt-1">
                  Campanhas VIP & Embaixadoras (estilo Amigas VIP)
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Ofereça cortesias, drinks ou mesas em troca de divulgação nos Stories/Telegram por grupos femininos e comunidades locais.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    title: "Lista Amigas VIP — ECLIPSE Open Air",
                    perk: "Cortesia VIP + 1 Welcome Drink por divulgação nos Stories",
                    claimed: "24 / 30 vagas preenchidas",
                  },
                  {
                    title: "Esquenta Embaixadoras — Casa Cerrado",
                    perk: "2x1 em Drinks + Mesa reservada na 409 Sul",
                    claimed: "14 / 20 vagas preenchidas",
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="rounded-xl bg-[#141418] border border-pink-500/25 p-5 space-y-2"
                  >
                    <p className="font-bold text-sm text-white">{c.title}</p>
                    <p className="text-xs text-zinc-300">{c.perk}</p>
                    <p className="text-[11px] text-pink-300 font-semibold">{c.claimed}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* OVERVIEW ANALYTICS (FIEL À REFERÊNCIA SHOTGUN) */
            <>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Overview</h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Como o público que participa dos seus eventos em Brasília tem evoluído
                  </p>
                </div>

                {/* Explore by event */}
                <div className="space-y-1 min-w-[240px]">
                  <label className="block text-[11px] font-semibold text-zinc-400">
                    Explorar por evento
                  </label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#141418] border border-white/10 text-xs text-zinc-200 outline-none focus:border-violet-500"
                  >
                    <option value="ALL">Todos os eventos (BSB Pulse)</option>
                    {data.events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4 KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total de contatos", value: totalContacts.toLocaleString("pt-BR") },
                  { label: "Seguidores na Moova", value: followers.toLocaleString("pt-BR") },
                  { label: "Inscritos por e-mail", value: emailSubs.toLocaleString("pt-BR") },
                  { label: "Inscritos Push / Pass", value: pushSubs.toLocaleString("pt-BR") },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl bg-[#141418] border border-white/5 p-5 space-y-3"
                  >
                    <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <span>{kpi.label}</span>
                      <Info className="w-3.5 h-3.5 opacity-50" />
                    </p>
                    <p className="text-2xl font-bold tracking-tight text-white">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* 2-COLUMN CHARTS & TABLES */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: Event Attendance Pie Chart */}
                <div className="rounded-xl bg-[#141418] border border-white/5 p-6 space-y-5">
                  <div>
                    <h2 className="text-sm font-bold flex items-center gap-1.5">
                      Recorrência em eventos
                      <Info className="w-3.5 h-3.5 text-zinc-500" />
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Contatos agrupados por quantidade de eventos frequentados
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-2">
                    <svg viewBox="0 0 120 120" className="w-40 h-40">
                      {/* 1 evento (Coral 42%) */}
                      <circle
                        r="45"
                        cx="60"
                        cy="60"
                        fill="transparent"
                        stroke="#F87171"
                        strokeWidth="30"
                        strokeDasharray="118 283"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 2-3 eventos (Amber 33%) */}
                      <circle
                        r="45"
                        cx="60"
                        cy="60"
                        fill="transparent"
                        stroke="#FBBF24"
                        strokeWidth="30"
                        strokeDasharray="93 283"
                        strokeDashoffset="-118"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 4 eventos (Emerald 20%) */}
                      <circle
                        r="45"
                        cx="60"
                        cy="60"
                        fill="transparent"
                        stroke="#34D399"
                        strokeWidth="30"
                        strokeDasharray="57 283"
                        strokeDashoffset="-211"
                        transform="rotate(-90 60 60)"
                      />
                      {/* 5+ eventos (Violet 5%) */}
                      <circle
                        r="45"
                        cx="60"
                        cy="60"
                        fill="transparent"
                        stroke="#8B5CF6"
                        strokeWidth="30"
                        strokeDasharray="15 283"
                        strokeDashoffset="-268"
                        transform="rotate(-90 60 60)"
                      />
                    </svg>

                    <ul className="space-y-2.5 text-xs text-zinc-300">
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                        <span>1 evento — 42%</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span>2 a 3 eventos — 33%</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        <span>4 eventos — 20%</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                        <span>5+ eventos — 5%</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Right: Time since last purchase */}
                <div className="rounded-xl bg-[#141418] border border-white/5 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold flex items-center gap-1.5">
                      Tempo desde a última compra
                      <Info className="w-3.5 h-3.5 text-zinc-500" />
                    </h2>
                    <span className="text-[11px] text-lime-300 font-semibold">
                      Split líquido ativo
                    </span>
                  </div>

                  <div className="text-xs">
                    <div className="flex justify-between text-zinc-500 pb-2 border-b border-white/5">
                      <span>Período</span>
                      <span>Número de contatos</span>
                    </div>
                    <div className="divide-y divide-white/5">
                      {recencyRows.map((row) => (
                        <div
                          key={row.label}
                          className="py-3 flex items-center justify-between"
                        >
                          <span className="text-zinc-300">{row.label}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-zinc-400 font-mono">
                              {row.count.toLocaleString("pt-BR")}
                            </span>
                            <span className="font-bold text-white w-9 text-right">
                              {row.pct}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
