"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ChefHat,
  Clock,
  ExternalLink,
  Flame,
  PlusCircle,
  Printer,
  Radio,
  TabletSmartphone,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import { formatBRL, type BarEventInfo } from "@/lib/bar-digital-data";
import {
  loadKdsOrders,
  pushKdsOrder,
  subscribeKdsOrders,
  updateKdsOrderStatus,
  type KdsOrder,
  type KdsOrderOrigin,
  type KdsOrderStatus,
  type KdsStation,
} from "@/lib/kds-shared-store";
import {
  checkHardwarePrintersSupport,
  printThermalTicket,
  type HardwarePrintersSupport,
} from "@/lib/thermal-printer";

type StationFilter = "TODOS" | KdsStation;

const ORIGIN_LABELS: Record<KdsOrderOrigin, string> = {
  TOTEM: "TOTEM",
  PDV: "PDV",
  COMANDA: "COMANDA",
  BAR_DIGITAL: "BAR DIGITAL",
};

const ORIGIN_STYLES: Record<KdsOrderOrigin, string> = {
  TOTEM: "bg-lime-400/15 text-lime-300 border-lime-400/35",
  PDV: "bg-violet-500/15 text-violet-300 border-violet-500/35",
  COMANDA: "bg-amber-500/15 text-amber-300 border-amber-500/35",
  BAR_DIGITAL: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
};

const SIMULATED_PRESETS: Array<{
  station: KdsStation;
  origin: KdsOrderOrigin;
  paymentMethod: string;
  customerLabel: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    unitPriceCents: number;
    station: KdsStation;
    notes?: string;
  }>;
}> = [
  {
    station: "COZINHA",
    origin: "TOTEM",
    paymentMethod: "Tap to Pay (Stone)",
    customerLabel: "Totem 02 — Entrada Food Park",
    items: [
      {
        id: "sim-smash",
        name: "Smash Burger Duplo Bacon",
        quantity: 2,
        unitPriceCents: 3600,
        station: "COZINHA",
        notes: "1 sem cebola, molho à parte",
      },
      {
        id: "sim-batata",
        name: "Batata Rústica Cheddar & Bacon",
        quantity: 1,
        unitPriceCents: 2800,
        station: "COZINHA",
      },
    ],
  },
  {
    station: "BAR",
    origin: "BAR_DIGITAL",
    paymentMethod: "Pix Instantâneo",
    customerLabel: "Bar Digital — Pista Principal",
    items: [
      {
        id: "sim-gin",
        name: "Combo 2x Gin Tônica Tanqueray",
        quantity: 1,
        unitPriceCents: 6800,
        station: "BAR",
        notes: "Bastante gelo",
      },
      {
        id: "sim-redbull",
        name: "Red Bull Tropical 250ml",
        quantity: 2,
        unitPriceCents: 1800,
        station: "BAR",
      },
    ],
  },
  {
    station: "COZINHA",
    origin: "PDV",
    paymentMethod: "Pulseira NFC Cashless",
    customerLabel: "PDV Caixa 01",
    items: [
      {
        id: "sim-pastel",
        name: "Porção Pastel Misto (6 un.)",
        quantity: 2,
        unitPriceCents: 3200,
        station: "COZINHA",
      },
      {
        id: "sim-hotdog",
        name: "Hot Dog Prensado Artesanal",
        quantity: 1,
        unitPriceCents: 2400,
        station: "COZINHA",
      },
    ],
  },
  {
    station: "BAR",
    origin: "COMANDA",
    paymentMethod: "Comanda Camarote #07",
    customerLabel: "Camarote Backstage 07",
    items: [
      {
        id: "sim-balde",
        name: "Balde 6x Heineken Long Neck",
        quantity: 1,
        unitPriceCents: 9600,
        station: "BAR",
      },
      {
        id: "sim-chopp",
        name: "Chopp IPA Artesanal 400ml",
        quantity: 2,
        unitPriceCents: 2200,
        station: "BAR",
      },
    ],
  },
];

function formatElapsedMmSs(createdAtIso: string, nowMs: number): {
  label: string;
  elapsedSeconds: number;
} {
  const createdMs = new Date(createdAtIso).getTime();
  if (Number.isNaN(createdMs)) {
    return { label: "00:00", elapsedSeconds: 0 };
  }
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - createdMs) / 1000));
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  return {
    label: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    elapsedSeconds,
  };
}

export function KdsBoardClient({ eventInfo }: { eventInfo: BarEventInfo }) {
  const [orders, setOrders] = useState<KdsOrder[]>([]);
  const [stationFilter, setStationFilter] = useState<StationFilter>("TODOS");
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [simIndex, setSimIndex] = useState<number>(0);
  const [printerSupport, setPrinterSupport] =
    useState<HardwarePrintersSupport | null>(null);

  useEffect(() => {
    setOrders(loadKdsOrders(eventInfo.slug));
    setPrinterSupport(checkHardwarePrintersSupport());

    const unsubscribe = subscribeKdsOrders(eventInfo.slug, (updated) => {
      setOrders(updated);
    });

    return () => {
      unsubscribe();
    };
  }, [eventInfo.slug]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timeout = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (order.status === "ENTREGUE") return false;
      if (stationFilter === "TODOS") return true;
      return order.station === stationFilter;
    });
  }, [orders, stationFilter]);

  const newOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "NOVO"),
    [filteredOrders]
  );

  const preparingOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "EM_PREPARO"),
    [filteredOrders]
  );

  const readyOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "PRONTO"),
    [filteredOrders]
  );

  const deliveredCount = useMemo(
    () => orders.filter((o) => o.status === "ENTREGUE").length,
    [orders]
  );

  function handleAdvanceStatus(order: KdsOrder) {
    const nextStatusMap: Record<KdsOrderStatus, KdsOrderStatus> = {
      NOVO: "EM_PREPARO",
      EM_PREPARO: "PRONTO",
      PRONTO: "ENTREGUE",
      ENTREGUE: "ENTREGUE",
    };
    const nextStatus = nextStatusMap[order.status];
    const updated = updateKdsOrderStatus(order.id, nextStatus, eventInfo.slug);
    setOrders(updated);
  }

  function handlePrintKitchenDocket(order: KdsOrder) {
    const ok = printThermalTicket(
      {
        code: order.code,
        eventName: eventInfo.eventName,
        venueName: eventInfo.venueName,
        stationLabel:
          order.station === "COZINHA" ? "COZINHA / COMIDAS" : "BAR / BEBIDAS",
        originLabel: ORIGIN_LABELS[order.origin],
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          station: item.station,
          notes: item.notes,
        })),
        totalCents: order.totalCents,
        paymentMethod: order.paymentMethod,
        nsu: order.nsu,
        authCode: order.authCode,
        isKitchenDocket: true,
      },
      "80mm"
    );

    setToastMessage(
      ok
        ? `Comanda ${order.code} enviada para impressora térmica 80mm.`
        : "Permita pop-ups no navegador para imprimir a comanda 80mm."
    );
  }

  function handleSimulateOrder() {
    const preset = SIMULATED_PRESETS[simIndex % SIMULATED_PRESETS.length];
    setSimIndex((prev) => prev + 1);

    const created = pushKdsOrder({
      eventSlug: eventInfo.slug,
      station: preset.station,
      origin: preset.origin,
      items: preset.items,
      paymentMethod: preset.paymentMethod,
      customerLabel: preset.customerLabel,
    });

    setOrders(loadKdsOrders(eventInfo.slug));
    setToastMessage(
      `Novo pedido simulado ${created.code} (${created.station}) recebido na fila!`
    );
  }

  function renderOrderCard(order: KdsOrder) {
    const { label: elapsedLabel, elapsedSeconds } = formatElapsedMmSs(
      order.createdAt,
      nowMs
    );
    const isUrgent = elapsedSeconds >= 600 && order.status !== "PRONTO";
    const isWarning =
      elapsedSeconds >= 300 && elapsedSeconds < 600 && order.status !== "PRONTO";

    const isKitchen = order.station === "COZINHA";

    const nextActionLabel =
      order.status === "NOVO"
        ? "Iniciar Preparo"
        : order.status === "EM_PREPARO"
          ? "Marcar Pronto"
          : "Confirmar Retirada";

    const nextActionColor =
      order.status === "NOVO"
        ? "bg-amber-400 hover:bg-amber-300 text-black"
        : order.status === "EM_PREPARO"
          ? "bg-lime-400 hover:bg-lime-300 text-black"
          : "bg-emerald-400 hover:bg-emerald-300 text-black";

    return (
      <article
        key={order.id}
        className={`rounded-2xl border p-4 flex flex-col gap-3.5 transition shadow-lg ${
          isUrgent
            ? "bg-rose-950/35 border-rose-500/60"
            : order.status === "PRONTO"
              ? "bg-emerald-950/25 border-emerald-500/40"
              : "bg-zinc-950 border-white/12"
        }`}
      >
        {/* TOPO DO CARD: CÓDIGO + CRONÔMETRO */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-black uppercase border ${
                  isKitchen
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                    : "bg-cyan-500/15 text-cyan-300 border-cyan-500/35"
                }`}
              >
                {isKitchen ? (
                  <ChefHat className="w-3 h-3" />
                ) : (
                  <Wine className="w-3 h-3" />
                )}
                {isKitchen ? "COZINHA" : "BAR"}
              </span>

              <span
                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase border ${ORIGIN_STYLES[order.origin]}`}
              >
                {ORIGIN_LABELS[order.origin]}
              </span>
            </div>

            <div className="text-2xl font-black font-mono tracking-tight text-white">
              {order.code}
            </div>
            {order.customerLabel && (
              <div className="text-[11px] text-zinc-400 mt-0.5">
                {order.customerLabel}
              </div>
            )}
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-mono text-sm font-black border ${
              isUrgent
                ? "bg-rose-500/20 text-rose-200 border-rose-500/50 animate-pulse"
                : isWarning
                  ? "bg-amber-500/20 text-amber-200 border-amber-500/40"
                  : "bg-white/5 text-zinc-200 border-white/10"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{elapsedLabel}</span>
          </div>
        </div>

        {/* ITENS DO PEDIDO */}
        <ul className="space-y-2 border-y border-white/10 py-3">
          {order.items.map((item) => (
            <li key={item.id} className="text-sm">
              <div className="flex items-start gap-2">
                <span className="inline-flex items-center justify-center min-w-7 h-6 rounded-md bg-white/10 text-lime-300 font-black text-xs px-1.5 shrink-0">
                  {item.quantity}x
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white leading-snug">
                    {item.name}
                  </div>
                  {item.notes && (
                    <div className="mt-1 rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-1 text-xs font-semibold text-amber-200">
                      Obs: {item.notes}
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* RODAPÉ METADATA */}
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="truncate">{order.paymentMethod}</span>
          <span className="font-bold text-zinc-200 shrink-0">
            {formatBRL(order.totalCents)}
          </span>
        </div>

        {/* AÇÕES DO CARD */}
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => handleAdvanceStatus(order)}
            className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 px-3 text-sm font-black transition active:scale-[0.98] cursor-pointer ${nextActionColor}`}
          >
            <span>{nextActionLabel}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={() => handlePrintKitchenDocket(order)}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 py-2.5 px-3 text-xs font-bold text-zinc-200 transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-lime-400" />
            <span>Imprimir Comanda na Cozinha (80mm)</span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col">
      {/* HEADER OPERACIONAL KDS */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0A0C]/95 backdrop-blur-md px-4 sm:px-6 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-black flex items-center justify-center shadow-lg shadow-amber-500/20">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold tracking-[0.2em] uppercase text-amber-400">
                  MOOVA KDS • COZINHA &amp; BAR
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  <Radio className="w-3 h-3 animate-pulse" />
                  AO VIVO (Sync Totem)
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white">
                {eventInfo.eventName}
              </h1>
            </div>
          </div>

          {/* AÇÕES RÁPIDAS */}
          <div className="flex flex-wrap items-center gap-2.5">
            {printerSupport && (
              <div className="hidden xl:flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-zinc-300">
                <Printer className="w-4 h-4 text-lime-400" />
                <span>{printerSupport.summary}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSimulateOrder}
              className="inline-flex items-center gap-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black text-xs sm:text-sm px-4 py-2.5 transition active:scale-95 cursor-pointer shadow-md shadow-lime-400/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Simular Novo Pedido</span>
            </button>

            <Link
              href={`/totem/${eventInfo.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
            >
              <TabletSmartphone className="w-4 h-4 text-lime-400" />
              <span>Abrir Totem</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </Link>
          </div>
        </div>
      </header>

      {/* BARRA DE FILTROS + MÉTRICAS */}
      <div className="border-b border-white/10 bg-zinc-950/70 px-4 sm:px-6 py-3.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* FILTRO DE ESTAÇÃO */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "TODOS", label: "Todos", icon: Flame },
                {
                  id: "COZINHA",
                  label: "Cozinha / Comidas",
                  icon: UtensilsCrossed,
                },
                { id: "BAR", label: "Bar / Bebidas", icon: Wine },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = stationFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setStationFilter(id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-black transition cursor-pointer border ${
                    active
                      ? "bg-white text-black border-white"
                      : "bg-zinc-900 text-zinc-300 border-white/10 hover:bg-zinc-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* RESUMO NUMÉRICO */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 text-amber-300">
              Novos: {newOrders.length}
            </span>
            <span className="rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-3 py-1.5 text-cyan-300">
              Em Preparo: {preparingOrders.length}
            </span>
            <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 text-emerald-300">
              Prontos: {readyOrders.length}
            </span>
            <span className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-zinc-400">
              Entregues hoje: {deliveredCount}
            </span>
          </div>
        </div>
      </div>

      {/* TOAST DE FEEDBACK */}
      {toastMessage && (
        <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-2xl bg-lime-400/15 border border-lime-400/35 px-4 py-3 text-xs sm:text-sm font-bold text-lime-200 flex items-center gap-2">
            <Bell className="w-4 h-4 text-lime-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* BOARD KANBAN 3 COLUNAS */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* COLUNA 1: NOVOS PEDIDOS */}
        <section className="rounded-3xl bg-zinc-900/50 border border-amber-500/25 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
              <h2 className="text-base font-black uppercase tracking-wide text-amber-300">
                Novos Pedidos
              </h2>
            </div>
            <span className="rounded-lg bg-amber-400/20 px-2.5 py-0.5 text-sm font-black text-amber-300">
              {newOrders.length}
            </span>
          </div>

          {newOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-10 text-center text-xs text-zinc-500">
              Nenhum pedido novo aguardando.
            </div>
          ) : (
            <div className="space-y-3.5">{newOrders.map(renderOrderCard)}</div>
          )}
        </section>

        {/* COLUNA 2: EM PREPARO */}
        <section className="rounded-3xl bg-zinc-900/50 border border-cyan-500/25 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-black uppercase tracking-wide text-cyan-300">
                Em Preparo
              </h2>
            </div>
            <span className="rounded-lg bg-cyan-400/20 px-2.5 py-0.5 text-sm font-black text-cyan-300">
              {preparingOrders.length}
            </span>
          </div>

          {preparingOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-10 text-center text-xs text-zinc-500">
              Nenhum item em produção no momento.
            </div>
          ) : (
            <div className="space-y-3.5">
              {preparingOrders.map(renderOrderCard)}
            </div>
          )}
        </section>

        {/* COLUNA 3: PRONTOS PARA RETIRADA */}
        <section className="rounded-3xl bg-zinc-900/50 border border-emerald-500/30 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base font-black uppercase tracking-wide text-emerald-300">
                Prontos para Retirada
              </h2>
            </div>
            <span className="rounded-lg bg-emerald-400/20 px-2.5 py-0.5 text-sm font-black text-emerald-300">
              {readyOrders.length}
            </span>
          </div>

          {readyOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-10 text-center text-xs text-zinc-500">
              Nenhum pedido pronto aguardando retirada.
            </div>
          ) : (
            <div className="space-y-3.5">
              {readyOrders.map(renderOrderCard)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
