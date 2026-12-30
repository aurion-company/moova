"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChefHat,
  CreditCard,
  ExternalLink,
  Flame,
  Minus,
  Nfc,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Package,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  Wine,
  Zap,
} from "lucide-react";
import {
  createSoftPosCharge,
  SOFTPOS_PROVIDERS,
  type SoftPosChargeResult,
  type SoftPosProvider,
} from "@moova/shared-types";
import { formatBRL, type BarEventInfo } from "@/lib/bar-digital-data";
import {
  pushKdsOrder,
  type KdsOrder,
  type KdsStation,
} from "@/lib/kds-shared-store";
import {
  checkHardwarePrintersSupport,
  printThermalTicket,
  type HardwarePrintersSupport,
  type ThermalPaperWidth,
} from "@/lib/thermal-printer";

type TotemCategory =
  | "Destaques"
  | "Bebidas"
  | "Combos"
  | "Comidas / Cozinha"
  | "Sem Álcool";

type PaymentMethodKey = "TAP_TO_PAY" | "PIX" | "CASHLESS_NFC";

interface TotemProduct {
  id: string;
  name: string;
  description: string;
  category: Exclude<TotemCategory, "Destaques">;
  featured?: boolean;
  station: KdsStation;
  priceCents: number;
  badge?: string;
  prepMinutes: number;
}

const TOTEM_CATEGORIES: readonly TotemCategory[] = [
  "Destaques",
  "Bebidas",
  "Combos",
  "Comidas / Cozinha",
  "Sem Álcool",
] as const;

const TOTEM_MENU: TotemProduct[] = [
  {
    id: "totem-heineken",
    name: "Heineken Long Neck 330ml",
    description: "Estupidamente gelada, aberta na hora no balcão expresso.",
    category: "Bebidas",
    featured: true,
    station: "BAR",
    priceCents: 1800,
    badge: "Mais pedido",
    prepMinutes: 1,
  },
  {
    id: "totem-chopp-ipa",
    name: "Chopp IPA Artesanal 400ml",
    description: "Lúpulo cítrico, colarinho cremoso tirado direto da torneira.",
    category: "Bebidas",
    featured: true,
    station: "BAR",
    priceCents: 2200,
    badge: "Tap House",
    prepMinutes: 2,
  },
  {
    id: "totem-gin-tonica",
    name: "Gin Tônica Tanqueray",
    description: "Tanqueray, tônica premium, limão siciliano e alecrim fresco.",
    category: "Bebidas",
    featured: true,
    station: "BAR",
    priceCents: 3400,
    badge: "Favorito",
    prepMinutes: 3,
  },
  {
    id: "totem-moscow-mule",
    name: "Moscow Mule com Espuma",
    description: "Vodka premium, gengibre artesanal, limão e espuma cítrica.",
    category: "Bebidas",
    station: "BAR",
    priceCents: 3600,
    prepMinutes: 3,
  },
  {
    id: "totem-combo-balde",
    name: "Balde 6x Heineken Long Neck",
    description: "Balde térmico com gelo + 6 unidades para compartilhar.",
    category: "Combos",
    featured: true,
    station: "BAR",
    priceCents: 9600,
    badge: "Economize R$ 12",
    prepMinutes: 2,
  },
  {
    id: "totem-combo-gin-duplo",
    name: "Combo 2x Gin Tônica + Água",
    description: "Dois Gin Tônica Tanqueray + 1 água mineral 500ml.",
    category: "Combos",
    featured: true,
    station: "BAR",
    priceCents: 6800,
    badge: "Combo Squad",
    prepMinutes: 3,
  },
  {
    id: "totem-combo-burger-chopp",
    name: "Combo Smash + Batata Rústica",
    description: "Smash Burger Duplo Bacon + porção individual de batata.",
    category: "Combos",
    featured: true,
    station: "COZINHA",
    priceCents: 5800,
    badge: "Food Park",
    prepMinutes: 7,
  },
  {
    id: "totem-smash-burger",
    name: "Smash Burger Duplo Bacon",
    description: "Dois blends 90g, cheddar derretido, bacon crocante no brioche.",
    category: "Comidas / Cozinha",
    featured: true,
    station: "COZINHA",
    priceCents: 3600,
    badge: "Sai em 6 min",
    prepMinutes: 6,
  },
  {
    id: "totem-batata-rustica",
    name: "Batata Rústica Cheddar & Bacon",
    description: "Crocante por fora, cremosa com cheddar quente e farofa de bacon.",
    category: "Comidas / Cozinha",
    station: "COZINHA",
    priceCents: 2800,
    prepMinutes: 5,
  },
  {
    id: "totem-porcao-pastel",
    name: "Porção Pastel Misto (6 un.)",
    description: "Pastéis sequinhos fritos na hora (3 carne + 3 queijo).",
    category: "Comidas / Cozinha",
    station: "COZINHA",
    priceCents: 3200,
    badge: "Crocante",
    prepMinutes: 6,
  },
  {
    id: "totem-hotdog-prensado",
    name: "Hot Dog Prensado Artesanal",
    description: "Salsicha frankfurt, purê cremoso, vinagrete e queijo maçaricado.",
    category: "Comidas / Cozinha",
    station: "COZINHA",
    priceCents: 2400,
    prepMinutes: 5,
  },
  {
    id: "totem-agua",
    name: "Água Mineral Sem Gás 500ml",
    description: "Hidratação rápida e gelada para curtir o evento inteiro.",
    category: "Sem Álcool",
    station: "BAR",
    priceCents: 800,
    prepMinutes: 1,
  },
  {
    id: "totem-redbull",
    name: "Red Bull Energy Drink 250ml",
    description: "Tradicional, Sugar Free ou Tropical super gelado.",
    category: "Sem Álcool",
    featured: true,
    station: "BAR",
    priceCents: 1800,
    badge: "Energia",
    prepMinutes: 1,
  },
  {
    id: "totem-heineken-zero",
    name: "Heineken 0.0 Long Neck 330ml",
    description: "Todo o sabor da Heineken com 0.0% de álcool.",
    category: "Sem Álcool",
    station: "BAR",
    priceCents: 1600,
    badge: "Zero Álcool",
    prepMinutes: 1,
  },
];

interface CompletedOrderBundle {
  primaryCode: string;
  orders: KdsOrder[];
  totalCents: number;
  paymentLabel: string;
  softPosResult?: SoftPosChargeResult;
  createdAt: string;
}

function DecorativeQrSvg({ code }: { code: string }) {
  // Gera padrão determinístico visual de QR Code a partir do código da ficha
  const seed = Array.from(code).reduce((acc, ch) => acc + ch.charCodeAt(0), 17);
  const cells: boolean[] = [];
  for (let i = 0; i < 49; i += 1) {
    const row = Math.floor(i / 7);
    const col = i % 7;
    const isCorner =
      (row < 2 && col < 2) ||
      (row < 2 && col > 4) ||
      (row > 4 && col < 2);
    cells.push(isCorner || ((seed * (i + 3) + row * 11 + col * 7) % 3 === 0));
  }

  return (
    <svg
      viewBox="0 0 70 70"
      className="w-32 h-32 rounded-xl bg-white p-2 shadow-inner"
      role="img"
      aria-label={`QR Code de retirada ${code}`}
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = (idx % 7) * 10;
        const y = Math.floor(idx / 7) * 10;
        return (
          <rect
            key={idx}
            x={x + 1}
            y={y + 1}
            width={8}
            height={8}
            rx={1.5}
            fill="#0A0A0C"
          />
        );
      })}
    </svg>
  );
}

export function TotemKioskClient({ eventInfo }: { eventInfo: BarEventInfo }) {
  const [selectedCategory, setSelectedCategory] =
    useState<TotemCategory>("Destaques");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodKey>("TAP_TO_PAY");
  const [softPosProvider, setSoftPosProvider] =
    useState<SoftPosProvider>("STONE_TAP");
  const [cashlessBalanceCents, setCashlessBalanceCents] = useState<number>(
    eventInfo.cashlessBalanceCents
  );

  const [paymentStage, setPaymentStage] = useState<
    "IDLE" | "AWAITING_TAP" | "AWAITING_PIX" | "AWAITING_CASHLESS" | "DONE"
  >("IDLE");
  const [completedBundle, setCompletedBundle] =
    useState<CompletedOrderBundle | null>(null);
  const [printFeedback, setPrintFeedback] = useState<string | null>(null);
  const [printerSupport, setPrinterSupport] =
    useState<HardwarePrintersSupport | null>(null);

  useEffect(() => {
    setPrinterSupport(checkHardwarePrintersSupport());
  }, []);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "Destaques") {
      return TOTEM_MENU.filter((item) => item.featured);
    }
    return TOTEM_MENU.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([productId, quantity]) => {
        const product = TOTEM_MENU.find((p) => p.id === productId);
        return product ? { product, quantity } : null;
      })
      .filter(
        (entry): entry is { product: TotemProduct; quantity: number } =>
          entry !== null
      );
  }, [cart]);

  const totalItemsCount = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.quantity, 0),
    [cartItems]
  );

  const totalCents = useMemo(
    () =>
      cartItems.reduce(
        (acc, item) => acc + item.product.priceCents * item.quantity,
        0
      ),
    [cartItems]
  );

  const stationsInCart = useMemo(() => {
    const hasKitchen = cartItems.some(
      (item) => item.product.station === "COZINHA"
    );
    const hasBar = cartItems.some((item) => item.product.station === "BAR");
    return { hasKitchen, hasBar };
  }, [cartItems]);

  function incrementItem(productId: string) {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] ?? 0) + 1,
    }));
  }

  function decrementItem(productId: string) {
    setCart((prev) => {
      const nextQty = (prev[productId] ?? 0) - 1;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

  function clearOrder() {
    setCart({});
    setPaymentStage("IDLE");
    setCompletedBundle(null);
    setPrintFeedback(null);
  }

  function finalizeAndDispatchToKds(
    paymentLabel: string,
    softPosResult?: SoftPosChargeResult
  ) {
    const kitchenItems = cartItems.filter(
      (item) => item.product.station === "COZINHA"
    );
    const barItems = cartItems.filter((item) => item.product.station === "BAR");

    const dispatchedOrders: KdsOrder[] = [];

    if (kitchenItems.length > 0) {
      const kitchenOrder = pushKdsOrder({
        eventSlug: eventInfo.slug,
        station: "COZINHA",
        origin: "TOTEM",
        items: kitchenItems.map(({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          quantity,
          unitPriceCents: product.priceCents,
          station: "COZINHA",
        })),
        paymentMethod: paymentLabel,
        customerLabel: "Totem Autoatendimento",
        nsu: softPosResult?.nsu,
        authCode: softPosResult?.authCode,
      });
      dispatchedOrders.push(kitchenOrder);
    }

    if (barItems.length > 0) {
      const barOrder = pushKdsOrder({
        eventSlug: eventInfo.slug,
        station: "BAR",
        origin: "TOTEM",
        items: barItems.map(({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          quantity,
          unitPriceCents: product.priceCents,
          station: "BAR",
        })),
        paymentMethod: paymentLabel,
        customerLabel: "Totem Autoatendimento",
        nsu: softPosResult?.nsu,
        authCode: softPosResult?.authCode,
      });
      dispatchedOrders.push(barOrder);
    }

    const primaryCode = dispatchedOrders[0]?.code ?? "#KDS-999";
    setCompletedBundle({
      primaryCode,
      orders: dispatchedOrders,
      totalCents,
      paymentLabel,
      softPosResult,
      createdAt: new Date().toISOString(),
    });
    setPaymentStage("DONE");
    setCart({});
  }

  function handleStartPayment() {
    if (cartItems.length === 0) return;

    if (paymentMethod === "TAP_TO_PAY") {
      setPaymentStage("AWAITING_TAP");
      return;
    }

    if (paymentMethod === "PIX") {
      setPaymentStage("AWAITING_PIX");
      return;
    }

    setPaymentStage("AWAITING_CASHLESS");
  }

  function confirmTapToPay() {
    const providerInfo = SOFTPOS_PROVIDERS.find(
      (p) => p.id === softPosProvider
    );
    const charge = createSoftPosCharge({
      provider: softPosProvider,
      orderId: `totem-${eventInfo.slug}-${Date.now()}`,
      amountCents: totalCents,
      cardMode: "CONTACTLESS_NFC",
      paymentType: "CREDIT",
      installments: 1,
    });
    finalizeAndDispatchToKds(
      `Tap to Pay (${providerInfo?.name ?? softPosProvider}) • ${charge.cardBrand} ****${charge.last4}`,
      charge
    );
  }

  function confirmPixPayment() {
    finalizeAndDispatchToKds("Pix QR Code Instantâneo");
  }

  function confirmCashlessPayment() {
    if (cashlessBalanceCents < totalCents) {
      setPrintFeedback(
        "Saldo insuficiente na pulseira cashless. Escolha Tap to Pay ou Pix."
      );
      setPaymentStage("IDLE");
      return;
    }
    setCashlessBalanceCents((prev) => Math.max(0, prev - totalCents));
    finalizeAndDispatchToKds("Pulseira / Cartão NFC Cashless");
  }

  function handlePrintBundle(width: ThermalPaperWidth) {
    if (!completedBundle) return;
    const allItems = completedBundle.orders.flatMap((order) =>
      order.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        station: item.station,
      }))
    );

    const stationsText = completedBundle.orders
      .map((o) => `${o.station} (${o.code})`)
      .join(" + ");

    const ok = printThermalTicket(
      {
        code: completedBundle.primaryCode,
        eventName: eventInfo.eventName,
        venueName: eventInfo.venueName,
        stationLabel: stationsText,
        originLabel: "TOTEM AUTOATENDIMENTO",
        createdAt: completedBundle.createdAt,
        items: allItems,
        totalCents: completedBundle.totalCents,
        paymentMethod: completedBundle.paymentLabel,
        nsu: completedBundle.softPosResult?.nsu,
        authCode: completedBundle.softPosResult?.authCode,
      },
      width
    );

    setPrintFeedback(
      ok
        ? `Ficha ${completedBundle.primaryCode} enviada para impressão térmica ${width}.`
        : "Permita pop-ups no navegador para abrir a janela de impressão térmica."
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-white flex flex-col selection:bg-lime-400 selection:text-black">
      {/* HEADER KIOSK */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0A0C]/95 backdrop-blur-md px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-lime-400 to-emerald-500 text-black flex items-center justify-center font-black text-xl shadow-lg shadow-lime-400/20">
              M
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold tracking-[0.2em] text-lime-400 uppercase">
                  MOOVA TOTEM KIOSK
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  KDS Conectado
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-white">
                {eventInfo.eventName}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {printerSupport && (
              <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs text-zinc-300">
                <Printer className="w-4 h-4 text-lime-400" />
                <span>{printerSupport.summary}</span>
              </div>
            )}

            <Link
              href={`/kds/${eventInfo.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white transition"
            >
              <ChefHat className="w-4 h-4 text-amber-400" />
              <span>Abrir KDS</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </Link>

            {(totalItemsCount > 0 || paymentStage !== "IDLE") && (
              <button
                type="button"
                onClick={clearOrder}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-200 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* TELA DE SUCESSO / FICHA KDS */}
      {paymentStage === "DONE" && completedBundle ? (
        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-2xl rounded-3xl bg-zinc-950 border border-lime-400/30 p-6 sm:p-8 shadow-2xl shadow-lime-400/10">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-lime-400/15 border border-lime-400/40 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-9 h-9 text-lime-400" />
              </div>
              <span className="text-xs font-extrabold tracking-[0.2em] uppercase text-lime-400">
                Pedido Enviado em Tempo Real para o KDS
              </span>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight mt-2 text-white">
                Ficha {completedBundle.primaryCode}
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                {completedBundle.paymentLabel} • Total{" "}
                <strong className="text-white">
                  {formatBRL(completedBundle.totalCents)}
                </strong>
              </p>

              {completedBundle.softPosResult && (
                <div className="mt-3 inline-flex flex-wrap justify-center gap-2 text-xs font-mono bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-zinc-300">
                  <span>NSU: {completedBundle.softPosResult.nsu}</span>
                  <span>•</span>
                  <span>AUTH: {completedBundle.softPosResult.authCode}</span>
                  <span>•</span>
                  <span>
                    {completedBundle.softPosResult.cardBrand} ****
                    {completedBundle.softPosResult.last4}
                  </span>
                </div>
              )}

              {/* FICHAS GERADAS POR ESTAÇÃO */}
              <div className="mt-6 w-full grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-white/[0.03] border border-white/10 rounded-2xl p-5">
                <div className="flex flex-col items-center justify-center gap-2">
                  <DecorativeQrSvg code={completedBundle.primaryCode} />
                  <span className="text-xs font-mono text-zinc-400">
                    QR de Retirada • {completedBundle.primaryCode}
                  </span>
                </div>

                <div className="text-left space-y-3">
                  {completedBundle.orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl bg-black/50 border border-white/10 p-3"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-black uppercase ${
                            order.station === "COZINHA"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                          }`}
                        >
                          {order.station === "COZINHA" ? (
                            <ChefHat className="w-3.5 h-3.5" />
                          ) : (
                            <Wine className="w-3.5 h-3.5" />
                          )}
                          {order.station}
                        </span>
                        <span className="font-mono font-black text-lime-300 text-sm">
                          {order.code}
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-zinc-300">
                        {order.items.map((it) => (
                          <li key={it.id} className="flex justify-between gap-2">
                            <span>
                              <strong className="text-white">
                                {it.quantity}x
                              </strong>{" "}
                              {it.name}
                            </span>
                            <span className="text-zinc-400">
                              {formatBRL(it.unitPriceCents * it.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {printFeedback && (
                <div className="mt-4 w-full rounded-xl bg-lime-400/10 border border-lime-400/30 px-4 py-2.5 text-xs font-semibold text-lime-200">
                  {printFeedback}
                </div>
              )}

              {/* AÇÕES DE IMPRESSÃO TÉRMICA + NOVO PEDIDO */}
              <div className="mt-6 w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handlePrintBundle("58mm")}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 py-4 px-4 text-sm font-black text-white transition active:scale-[0.98] cursor-pointer"
                >
                  <Printer className="w-5 h-5 text-lime-400" />
                  <span>Imprimir Ficha 58mm</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePrintBundle("80mm")}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 py-4 px-4 text-sm font-black text-white transition active:scale-[0.98] cursor-pointer"
                >
                  <Printer className="w-5 h-5 text-cyan-400" />
                  <span>Imprimir Ficha 80mm</span>
                </button>

                <button
                  type="button"
                  onClick={clearOrder}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-lime-400 hover:bg-lime-300 text-black py-4 px-4 text-sm font-black transition active:scale-[0.98] cursor-pointer shadow-lg shadow-lime-400/20"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Novo Pedido</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* FLUXO PRINCIPAL DO TOTEM */
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* COLUNA ESQUERDA: CATEGORIAS + PRODUTOS */}
          <section className="lg:col-span-8 flex flex-col gap-5">
            {/* CATEGORIAS GRANDES PARA TOQUE RÁPIDO */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {TOTEM_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm sm:text-base font-black transition active:scale-95 cursor-pointer border ${
                      active
                        ? "bg-lime-400 text-black border-lime-300 shadow-lg shadow-lime-400/20"
                        : "bg-zinc-900/90 text-zinc-200 border-white/10 hover:bg-zinc-800"
                    }`}
                  >
                    {category === "Destaques" && <Flame className="w-4 h-4" />}
                    {category === "Bebidas" && <Wine className="w-4 h-4" />}
                    {category === "Combos" && <Package className="w-4 h-4" />}
                    {category === "Comidas / Cozinha" && (
                      <UtensilsCrossed className="w-4 h-4" />
                    )}
                    {category === "Sem Álcool" && <Zap className="w-4 h-4" />}
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>

            {/* GRADE DE PRODUTOS TOUCH */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredProducts.map((product) => {
                const qty = cart[product.id] ?? 0;
                const isKitchen = product.station === "COZINHA";

                return (
                  <div
                    key={product.id}
                    className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition ${
                      qty > 0
                        ? "bg-zinc-900 border-lime-400/60 shadow-lg shadow-lime-400/10"
                        : "bg-zinc-950/90 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-black uppercase ${
                            isKitchen
                              ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                              : "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                          }`}
                        >
                          {isKitchen ? (
                            <ChefHat className="w-3.5 h-3.5" />
                          ) : (
                            <Wine className="w-3.5 h-3.5" />
                          )}
                          {isKitchen ? "Cozinha" : "Bar"}
                        </span>

                        {product.badge && (
                          <span className="rounded-lg bg-lime-400/15 border border-lime-400/30 px-2.5 py-1 text-[11px] font-bold text-lime-300">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black text-white leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/5">
                      <div>
                        <div className="text-2xl font-black text-lime-400 tracking-tight">
                          {formatBRL(product.priceCents)}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          Preparo ~{product.prepMinutes} min
                        </div>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => incrementItem(product.id)}
                          className="inline-flex items-center gap-1.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-black font-black text-sm px-5 py-3.5 transition active:scale-95 cursor-pointer shadow-md shadow-lime-400/15"
                        >
                          <Plus className="w-4 h-4 stroke-[3]" />
                          <span>Adicionar</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-2xl bg-black border border-lime-400/40 p-1.5">
                          <button
                            type="button"
                            onClick={() => decrementItem(product.id)}
                            aria-label={`Remover 1 ${product.name}`}
                            className="w-10 h-10 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center transition active:scale-90 cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center text-lg font-black text-lime-300">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => incrementItem(product.id)}
                            aria-label={`Adicionar 1 ${product.name}`}
                            className="w-10 h-10 rounded-xl bg-lime-400 hover:bg-lime-300 text-black flex items-center justify-center transition active:scale-90 cursor-pointer"
                          >
                            <Plus className="w-4 h-4 stroke-[3]" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* COLUNA DIREITA: CARRINHO + PAGAMENTO */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 rounded-3xl bg-zinc-950 border border-white/10 p-5 flex flex-col gap-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-lime-400/15 border border-lime-400/30 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-lime-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-white">
                      Seu Pedido
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {totalItemsCount}{" "}
                      {totalItemsCount === 1 ? "item" : "itens"} no carrinho
                    </p>
                  </div>
                </div>

                {totalItemsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCart({})}
                    className="text-xs font-bold text-zinc-400 hover:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Limpar
                  </button>
                )}
              </div>

              {/* AVISO DE SEPARAÇÃO AUTOMÁTICA KDS */}
              {stationsInCart.hasKitchen && stationsInCart.hasBar && (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-200">
                  <strong>Envio Inteligente KDS:</strong> itens de{" "}
                  <span className="font-bold">Cozinha</span> e{" "}
                  <span className="font-bold">Bar</span> serão roteados
                  automaticamente para suas filas separadas.
                </div>
              )}

              {/* LISTA DE ITENS */}
              {cartItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-10 px-4 text-center">
                  <ShoppingBag className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                  <p className="text-sm font-bold text-zinc-400">
                    Toque nos produtos ao lado
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Retire sua ficha térmica em segundos sem fila no caixa.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {cartItems.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.03] border border-white/5 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">
                          {product.name}
                        </div>
                        <div className="text-xs text-zinc-400">
                          {quantity}x {formatBRL(product.priceCents)} •{" "}
                          <span
                            className={
                              product.station === "COZINHA"
                                ? "text-amber-300"
                                : "text-cyan-300"
                            }
                          >
                            {product.station}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => decrementItem(product.id)}
                          className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-black">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementItem(product.id)}
                          className="w-8 h-8 rounded-xl bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* FORMAS DE PAGAMENTO */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                  Forma de Pagamento
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("TAP_TO_PAY")}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      paymentMethod === "TAP_TO_PAY"
                        ? "bg-lime-400/15 border-lime-400 text-white"
                        : "bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-lime-400 shrink-0" />
                      <div>
                        <div className="text-sm font-black">
                          Tap to Pay (Aproximação NFC)
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Cartão, Apple Pay ou Google Pay
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("PIX")}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      paymentMethod === "PIX"
                        ? "bg-emerald-400/15 border-emerald-400 text-white"
                        : "bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <QrCode className="w-5 h-5 text-emerald-400 shrink-0" />
                      <div>
                        <div className="text-sm font-black">Pix QR Code</div>
                        <div className="text-[11px] text-zinc-400">
                          Aprovação instantânea na tela
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("CASHLESS_NFC")}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      paymentMethod === "CASHLESS_NFC"
                        ? "bg-cyan-400/15 border-cyan-400 text-white"
                        : "bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Nfc className="w-5 h-5 text-cyan-400 shrink-0" />
                      <div>
                        <div className="text-sm font-black">
                          Pulseira / Cartão NFC Cashless
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Saldo atual:{" "}
                          <strong className="text-cyan-300">
                            {formatBRL(cashlessBalanceCents)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>

                {paymentMethod === "TAP_TO_PAY" && (
                  <div className="pt-1">
                    <label className="block text-[11px] font-bold text-zinc-400 mb-1">
                      Adquirente SoftPOS ativo no Totem
                    </label>
                    <select
                      value={softPosProvider}
                      onChange={(e) =>
                        setSoftPosProvider(e.target.value as SoftPosProvider)
                      }
                      className="w-full rounded-xl bg-zinc-900 border border-white/15 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-lime-400"
                    >
                      {SOFTPOS_PROVIDERS.map((provider) => (
                        <option key={provider.id} value={provider.id}>
                          {provider.name} — {provider.supportedOs}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {printFeedback && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                  {printFeedback}
                </div>
              )}

              {/* TOTAL + BOTÃO FINALIZAR */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-zinc-400">
                    Total a Pagar
                  </span>
                  <span className="text-3xl font-black text-lime-400">
                    {formatBRL(totalCents)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={cartItems.length === 0}
                  onClick={handleStartPayment}
                  className="w-full rounded-2xl bg-lime-400 hover:bg-lime-300 disabled:bg-zinc-800 disabled:text-zinc-500 text-black font-black text-base py-4 px-5 transition active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed shadow-lg shadow-lime-400/20"
                >
                  {cartItems.length === 0
                    ? "Adicione itens para continuar"
                    : `Pagar ${formatBRL(totalCents)}`}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* MODAL INTERATIVO DE PAGAMENTO (TAP TO PAY / PIX / CASHLESS) */}
      {(paymentStage === "AWAITING_TAP" ||
        paymentStage === "AWAITING_PIX" ||
        paymentStage === "AWAITING_CASHLESS") && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-zinc-950 border border-white/15 p-6 sm:p-7 text-center shadow-2xl">
            {paymentStage === "AWAITING_TAP" && (
              <>
                <div className="relative mx-auto w-24 h-24 flex items-center justify-center mb-5">
                  <span className="absolute inset-0 rounded-full bg-lime-400/20 animate-ping" />
                  <span className="relative w-20 h-20 rounded-full bg-lime-400/15 border-2 border-lime-400 flex items-center justify-center">
                    <Nfc className="w-10 h-10 text-lime-400" />
                  </span>
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-lime-400">
                  Tap to Pay SoftPOS
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  Aproxime seu Cartão ou Celular
                </h3>
                <p className="text-sm text-zinc-400 mt-2">
                  Encoste no leitor NFC do totem para autorizar{" "}
                  <strong className="text-white">
                    {formatBRL(totalCents)}
                  </strong>
                  .
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={confirmTapToPay}
                    className="w-full rounded-2xl bg-lime-400 hover:bg-lime-300 text-black font-black py-4 text-sm transition cursor-pointer"
                  >
                    Simular Aproximação Aprovada
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStage("IDLE")}
                    className="w-full rounded-2xl bg-white/10 hover:bg-white/15 text-zinc-300 font-bold py-3 text-sm transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}

            {paymentStage === "AWAITING_PIX" && (
              <>
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-400">
                  Pix Instantâneo Moova
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  Escaneie o QR Code Pix
                </h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Valor exato:{" "}
                  <strong className="text-emerald-300">
                    {formatBRL(totalCents)}
                  </strong>
                </p>
                <div className="my-5 flex justify-center">
                  <DecorativeQrSvg code={`PIX-${totalCents}-${eventInfo.slug}`} />
                </div>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={confirmPixPayment}
                    className="w-full rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-black font-black py-4 text-sm transition cursor-pointer"
                  >
                    Confirmar Pix Pago (Instantâneo)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStage("IDLE")}
                    className="w-full rounded-2xl bg-white/10 hover:bg-white/15 text-zinc-300 font-bold py-3 text-sm transition cursor-pointer"
                  >
                    Voltar
                  </button>
                </div>
              </>
            )}

            {paymentStage === "AWAITING_CASHLESS" && (
              <>
                <div className="relative mx-auto w-24 h-24 flex items-center justify-center mb-5">
                  <span className="absolute inset-0 rounded-full bg-cyan-400/20 animate-ping" />
                  <span className="relative w-20 h-20 rounded-full bg-cyan-400/15 border-2 border-cyan-400 flex items-center justify-center">
                    <Nfc className="w-10 h-10 text-cyan-400" />
                  </span>
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-400">
                  Cashless NFC Moova
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  Aproxime sua Pulseira NFC
                </h3>
                <p className="text-sm text-zinc-400 mt-2">
                  Débito de{" "}
                  <strong className="text-white">
                    {formatBRL(totalCents)}
                  </strong>{" "}
                  • Saldo disponível:{" "}
                  <strong className="text-cyan-300">
                    {formatBRL(cashlessBalanceCents)}
                  </strong>
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={confirmCashlessPayment}
                    className="w-full rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-black py-4 text-sm transition cursor-pointer"
                  >
                    Aproximar Pulseira & Debitar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentStage("IDLE")}
                    className="w-full rounded-2xl bg-white/10 hover:bg-white/15 text-zinc-300 font-bold py-3 text-sm transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
