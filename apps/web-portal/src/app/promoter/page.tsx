"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Link2,
  Percent,
  Phone,
  Plus,
  Sparkles,
  Tag,
  Ticket,
  Trash2,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import {
  CURRENT_PROMOTER,
  formatBRLFromCents,
  INITIAL_GUEST_LIST,
  PROMOTER_COUPONS,
  PROMOTER_LINKS,
  PROMOTER_RANKING,
  type GuestListEntry,
  type GuestListType,
} from "@/lib/b2b-growth-data";

const LIST_TYPES: GuestListType[] = ["Lista Amiga", "Lista VIP", "Lista Pública"];

export default function PromoterPortalPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [guestList, setGuestList] =
    useState<GuestListEntry[]>(INITIAL_GUEST_LIST);
  const [guestName, setGuestName] = useState("");
  const [guestWhatsapp, setGuestWhatsapp] = useState("");
  const [guestListType, setGuestListType] =
    useState<GuestListType>("Lista Amiga");
  const [listFilter, setListFilter] = useState<"Todas" | GuestListType>("Todas");
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  async function handleCopy(id: string, text: string) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard em contexto sem HTTPS
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((current) => (current === id ? null : current));
    }, 2000);
  }

  function handleAddGuest(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanName = guestName.trim();
    const cleanPhone = guestWhatsapp.trim();
    if (!cleanName || !cleanPhone) return;

    const newEntry: GuestListEntry = {
      id: `g-${Date.now()}`,
      name: cleanName,
      whatsapp: cleanPhone,
      listType: guestListType,
      eventTitle: "ECLIPSE // Open Air Techno",
      status: guestListType === "Lista VIP" ? "Confirmado" : "Pendente",
      addedAt: "Agora",
    };

    setGuestList((prev) => [newEntry, ...prev]);
    setGuestName("");
    setGuestWhatsapp("");
    setFormFeedback(`${cleanName} adicionado(a) na ${guestListType}!`);
    setTimeout(() => setFormFeedback(null), 3000);
  }

  function toggleGuestStatus(id: string) {
    setGuestList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "Confirmado" ? "Pendente" : "Confirmado",
            }
          : item
      )
    );
  }

  function removeGuest(id: string) {
    setGuestList((prev) => prev.filter((item) => item.id !== id));
  }

  const filteredGuests = useMemo(() => {
    if (listFilter === "Todas") return guestList;
    return guestList.filter((g) => g.listType === listFilter);
  }, [guestList, listFilter]);

  const confirmedListCount = useMemo(
    () => guestList.filter((g) => g.status === "Confirmado").length,
    [guestList]
  );

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      {/* Topbar */}
      <header className="sticky top-0 z-40 bg-[#070709]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-black tracking-tighter text-lg">
              MOOVA{" "}
              <span className="text-violet-400 font-bold text-xs uppercase tracking-wider">
                PROMOTER
              </span>
            </Link>
            <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-black">
              <Award className="w-3 h-3" />
              {CURRENT_PROMOTER.tier}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/p/eclipse-producoes"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              <span>Ver Vitrine White Label</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/para-produtores"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Para Produtores</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-10">
        {/* Cabeçalho do Promoter */}
        <section className="rounded-3xl bg-gradient-to-br from-[#121324] via-[#0E0F18] to-[#0B0B0F] border border-white/10 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={CURRENT_PROMOTER.avatarUrl}
              alt={CURRENT_PROMOTER.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-violet-500/60 shadow-lg"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {CURRENT_PROMOTER.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-300 text-[11px] font-bold">
                  {CURRENT_PROMOTER.handle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400">
                {CURRENT_PROMOTER.team} · Código:{" "}
                <span className="text-white font-mono font-bold">
                  {CURRENT_PROMOTER.code}
                </span>{" "}
                · Comissão de {CURRENT_PROMOTER.commissionPercent}% por ingresso
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                handleCopy("hero-code", CURRENT_PROMOTER.code)
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black transition-colors cursor-pointer"
            >
              {copiedId === "hero-code" ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Código Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar Código {CURRENT_PROMOTER.code}</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* 4 KPIs do Promoter */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Ingressos Vendidos",
              value: CURRENT_PROMOTER.kpis.ticketsSold.toString(),
              delta: "+18 esta semana",
              icon: Ticket,
              accent: "text-violet-400 bg-violet-500/15 border-violet-500/30",
            },
            {
              label: "Presenças Confirmadas",
              value: `${CURRENT_PROMOTER.kpis.confirmedCheckIns + confirmedListCount}`,
              delta: "Check-ins validados",
              icon: UserCheck,
              accent: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
            },
            {
              label: "Taxa de Conversão",
              value: `${CURRENT_PROMOTER.kpis.conversionRate.toFixed(1).replace(".", ",")}%`,
              delta: "Acima da média (11%)",
              icon: Percent,
              accent: "text-sky-400 bg-sky-500/15 border-sky-500/30",
            },
            {
              label: "Comissão Acumulada",
              value: formatBRLFromCents(CURRENT_PROMOTER.kpis.commissionCents),
              delta: "Split automático via Pix",
              icon: Wallet,
              accent: "text-amber-300 bg-amber-500/15 border-amber-500/30",
            },
          ].map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
                className="rounded-2xl bg-[#0F1016] border border-white/10 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400">
                    {kpi.label}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center ${kpi.accent}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-3xl font-black tracking-tight text-white">
                  {kpi.value}
                </p>
                <p className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span>{kpi.delta}</span>
                </p>
              </motion.div>
            );
          })}
        </section>

        {/* Meus Links de Promoter */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-violet-400">
                Divulgação & Atribuição
              </p>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Meus Links de Promoter
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              Todas as compras e check-ins vindos destes links contam automaticamente para sua comissão.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {PROMOTER_LINKS.map((item) => {
              const isCopied = copiedId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#0F1016] border border-white/10 p-5 flex flex-col justify-between gap-4 hover:border-violet-500/40 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[10px] font-black uppercase">
                        <Link2 className="w-3 h-3" />
                        {item.badge}
                      </span>
                      <span className="text-[11px] text-zinc-400 font-semibold">
                        {item.clicks} cliques · {item.conversions} conv.
                      </span>
                    </div>

                    <h3 className="font-black text-base text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="rounded-xl bg-black/50 border border-white/10 px-3 py-2 font-mono text-[11px] text-zinc-300 truncate">
                      {item.url}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.url)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        isCopied
                          ? "bg-emerald-500 text-zinc-950"
                          : "bg-white text-zinc-950 hover:bg-zinc-200"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Gestor de Nomes na Lista + Ranking da Equipe */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Gestor de Nomes na Lista (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0F1016] border border-white/10 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-emerald-400">
                  Portaria Integrada
                </p>
                <h2 className="text-xl font-black tracking-tight">
                  Gestor de Nomes na Lista
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-zinc-300">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                {guestList.length} nomes · {confirmedListCount} confirmados
              </span>
            </div>

            {/* Formulário em tempo real */}
            <form
              onSubmit={handleAddGuest}
              className="rounded-2xl bg-[#0A0B10] border border-white/10 p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="guest-name"
                    className="text-[11px] font-bold text-zinc-400"
                  >
                    Nome completo do convidado
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ex: Fernanda Souza"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#13141D] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="guest-whatsapp"
                    className="text-[11px] font-bold text-zinc-400"
                  >
                    WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="guest-whatsapp"
                      type="tel"
                      required
                      value={guestWhatsapp}
                      onChange={(e) => setGuestWhatsapp(e.target.value)}
                      placeholder="(61) 99999-0000"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#13141D] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {LIST_TYPES.map((type) => {
                    const active = guestListType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setGuestListType(type)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? "bg-violet-600/25 border-violet-500 text-violet-200"
                            : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar na Lista</span>
                </button>
              </div>

              {formFeedback && (
                <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 pt-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{formFeedback}</span>
                </p>
              )}
            </form>

            {/* Filtro da lista */}
            <div className="flex flex-wrap items-center gap-2">
              {(["Todas", ...LIST_TYPES] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setListFilter(tab)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                    listFilter === tab
                      ? "bg-white text-zinc-950 border-white"
                      : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Lista de nomes */}
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredGuests.map((guest) => {
                const confirmed = guest.status === "Confirmado";
                return (
                  <div
                    key={guest.id}
                    className="rounded-xl bg-[#0A0B10] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-sm text-white truncate">
                          {guest.name}
                        </p>
                        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-zinc-300">
                          {guest.listType}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        {guest.whatsapp} · {guest.eventTitle} · {guest.addedAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleGuestStatus(guest.id)}
                        title="Clique para alternar status"
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border cursor-pointer transition-colors ${
                          confirmed
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
                            : "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                        }`}
                      >
                        {confirmed ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{guest.status}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeGuest(guest.id)}
                        aria-label={`Remover ${guest.name}`}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coluna Direita: Ranking Geral da Equipe + Cupons (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Ranking Geral */}
            <div className="rounded-3xl bg-[#0F1016] border border-white/10 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                    Temporada Maio 2026
                  </p>
                  <h2 className="text-xl font-black tracking-tight">
                    Ranking Geral da Equipe
                  </h2>
                </div>
                <Trophy className="w-6 h-6 text-amber-400" />
              </div>

              <div className="space-y-3">
                {PROMOTER_RANKING.map((entry) => {
                  const medalStyle =
                    entry.rank === 1
                      ? "bg-amber-400 text-zinc-950 border-amber-300"
                      : entry.rank === 2
                      ? "bg-zinc-300 text-zinc-950 border-zinc-200"
                      : entry.rank === 3
                      ? "bg-amber-700 text-white border-amber-600"
                      : "bg-white/5 text-zinc-400 border-white/10";

                  return (
                    <div
                      key={entry.id}
                      className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
                        entry.isCurrentUser
                          ? "bg-violet-600/15 border-violet-500/40"
                          : "bg-[#0A0B10] border-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl border font-black text-xs flex items-center justify-center shrink-0 ${medalStyle}`}
                        >
                          #{entry.rank}
                        </span>
                        <img
                          src={entry.avatarUrl}
                          alt={entry.name}
                          className="w-9 h-9 rounded-full object-cover border border-white/15 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-white truncate">
                            {entry.name}
                            {entry.isCurrentUser && (
                              <span className="ml-1.5 text-[10px] font-black text-violet-300">
                                (Você)
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-zinc-400 truncate">
                            {entry.ticketsSold} vendas · {entry.checkIns} check-ins
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-black text-xs sm:text-sm text-emerald-400">
                          {formatBRLFromCents(entry.commissionCents)}
                        </p>
                        <p className="text-[10px] text-zinc-500">
                          {entry.conversionRate.toFixed(1).replace(".", ",")}% conv.
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cupons do Promoter */}
            <div className="rounded-3xl bg-[#0F1016] border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-sky-400">
                    Conversão Extra
                  </p>
                  <h2 className="text-lg font-black tracking-tight">
                    Meus Cupons Ativos
                  </h2>
                </div>
                <Tag className="w-5 h-5 text-sky-400" />
              </div>

              <div className="space-y-3">
                {PROMOTER_COUPONS.map((coupon) => {
                  const pct = Math.min(
                    100,
                    Math.round((coupon.used / coupon.limit) * 100)
                  );
                  const isCopied = copiedId === `coupon-${coupon.code}`;
                  return (
                    <div
                      key={coupon.code}
                      className="rounded-2xl bg-[#0A0B10] border border-white/10 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-[11px] font-black">
                            {coupon.discountLabel}
                          </span>
                          <span className="font-mono font-black text-xs text-white">
                            {coupon.code}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(`coupon-${coupon.code}`, coupon.code)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white cursor-pointer transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        {coupon.eventScope} · Expira em {coupon.expiresAt}
                      </p>
                      <div className="space-y-1">
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-sky-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-zinc-500 text-right">
                          {coupon.used}/{coupon.limit} usos
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
