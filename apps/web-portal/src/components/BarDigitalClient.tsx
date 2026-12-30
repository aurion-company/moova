"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Search,
  Plus,
  Minus,
  ShoppingBag,
  QrCode,
  Zap,
  Wallet,
  Coins,
  CheckCircle2,
  X,
  Clock,ChevronRight,
  Sun,
  Receipt,
  Beer,
  Wine,
  Package,
  Droplets,
  UtensilsCrossed,
  Printer,
} from "lucide-react";
import { printThermalBarTokens58mm } from "@/lib/thermal-print";
import {
  BAR_CATEGORIES,
  DEFAULT_BAR_MENU,
  formatBRL,
  saveWalletBarVoucher,
  type BarCategory,
  type BarEventInfo,
  type BarMenuItem,
} from "@/lib/bar-digital-data";

type PaymentMethod = "PIX" | "CASHLESS" | "MOOVS";

interface PickupVoucher {
  code: string;
  items: { item: BarMenuItem; qty: number }[];
  totalCents: number;
  paymentMethod: PaymentMethod;
  moovsEarnedCents: number;
  createdAt: string;
  pickupStation: string;
  redeemed: boolean;
}

function CategoryIcon({ category }: { category: "Todos" | BarCategory }) {
  switch (category) {
    case "Cervejas":
      return <Beer className="w-3.5 h-3.5" />;
    case "Drinks":
      return <Wine className="w-3.5 h-3.5" />;
    case "Combos":
      return <Package className="w-3.5 h-3.5" />;
    case "Sem Álcool":
      return <Droplets className="w-3.5 h-3.5" />;
    case "Comidas":
      return <UtensilsCrossed className="w-3.5 h-3.5" />;
    default:
      return null;
  }
}

/** Gera matriz determinística 21x21 estilizada de QR Code a partir do código da ficha */
function VectorQrCode({ code, dark = true }: { code: string; dark?: boolean }) {
  const size = 21;
  const cells = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < code.length; i++) {
      seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
    }

    const isFinder = (r: number, c: number) => {
      const topLeft = r < 7 && c < 7;
      const topRight = r < 7 && c >= size - 7;
      const bottomLeft = r >= size - 7 && c < 7;
      return topLeft || topRight || bottomLeft;
    };

    const finderPixel = (r: number, c: number) => {
      const lr = r >= size - 7 ? r - (size - 7) : r;
      const lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    const matrix: boolean[][] = [];
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) {
          row.push(finderPixel(r, c));
        } else if (r === 6 || c === 6) {
          row.push((r + c) % 2 === 0);
        } else {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          row.push(((seed >> 24) & 1) === 1);
        }
      }
      matrix.push(row);
    }
    return matrix;
  }, [code]);

  const fill = dark ? "#0A0A0C" : "#FAFAFC";

  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      className="w-44 h-44 mx-auto"
      role="img"
      aria-label={`QR Code da ficha ${code}`}
    >
      <rect
        x="0"
        y="0"
        width={size + 2}
        height={size + 2}
        rx="1.5"
        fill={dark ? "#FFFFFF" : "#111114"}
      />
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c + 1}
              y={r + 1}
              width="1"
              height="1"
              rx="0.18"
              fill={fill}
            />
          ) : null
        )
      )}
    </svg>
  );
}

function generateVoucherCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `#BAR-${suffix}`;
}

export function BarDigitalClient({ eventInfo }: { eventInfo: BarEventInfo }) {
  const [menu] = useState<BarMenuItem[]>(DEFAULT_BAR_MENU);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | BarCategory>(
    "Todos"
  );
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cashlessBalance, setCashlessBalance] = useState(
    eventInfo.cashlessBalanceCents
  );
  const [moovsBalance, setMoovsBalance] = useState(eventInfo.moovsBalanceCents);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PIX");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeVoucher, setActiveVoucher] = useState<PickupVoucher | null>(null);
  const [vouchers, setVouchers] = useState<PickupVoucher[]>([]);
  const [counterMode, setCounterMode] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      if (!item.available) return false;
      const matchesCat =
        selectedCategory === "Todos" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [menu, searchQuery, selectedCategory]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menu.find((m) => m.id === id);
        return item ? { item, qty } : null;
      })
      .filter(Boolean) as { item: BarMenuItem; qty: number }[];
  }, [cart, menu]);

  const totalItems = useMemo(
    () => cartEntries.reduce((acc, entry) => acc + entry.qty, 0),
    [cartEntries]
  );

  const totalCents = useMemo(
    () =>
      cartEntries.reduce(
        (acc, entry) => acc + entry.item.presalePriceCents * entry.qty,
        0
      ),
    [cartEntries]
  );

  const totalOnSiteCents = useMemo(
    () =>
      cartEntries.reduce(
        (acc, entry) => acc + entry.item.onSitePriceCents * entry.qty,
        0
      ),
    [cartEntries]
  );

  const totalSavingsCents = Math.max(0, totalOnSiteCents - totalCents);

  function addItem(id: string) {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  function removeItem(id: string) {
    setCart((prev) => {
      const next = (prev[id] ?? 0) - 1;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  }

  const canPayCashless = cashlessBalance >= totalCents;
  const canPayMoovs = moovsBalance >= totalCents;

  function handleConfirmPayment() {
    if (cartEntries.length === 0 || isProcessing) return;
    if (paymentMethod === "CASHLESS" && !canPayCashless) return;
    if (paymentMethod === "MOOVS" && !canPayMoovs) return;

    setIsProcessing(true);

    setTimeout(() => {
      const moovsEarned =
        paymentMethod === "MOOVS" ? 0 : Math.round(totalCents * 0.02);

      if (paymentMethod === "CASHLESS") {
        setCashlessBalance((prev) => Math.max(0, prev - totalCents));
      } else if (paymentMethod === "MOOVS") {
        setMoovsBalance((prev) => Math.max(0, prev - totalCents));
      }

      if (moovsEarned > 0) {
        setMoovsBalance((prev) => prev + moovsEarned);
      }

      const now = new Date();
      const timeStr = now.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      });

      const primaryStation =
        cartEntries[0]?.item.pickupStation ?? "Bar Pista Central";

      const newVoucher: PickupVoucher = {
        code: generateVoucherCode(),
        items: cartEntries,
        totalCents,
        paymentMethod,
        moovsEarnedCents: moovsEarned,
        createdAt: timeStr,
        pickupStation: primaryStation,
        redeemed: false,
      };

      setVouchers((prev) => [newVoucher, ...prev]);
      setActiveVoucher(newVoucher);
      saveWalletBarVoucher({
        id: `bar-${Date.now()}`,
        eventSlug: eventInfo.slug,
        eventTitle: eventInfo.eventName,
        pickupCode: newVoucher.code.replace(/^#/, ""),
        isPresale: true,
        totalCents,
        subtotalOnSiteCents: totalOnSiteCents,
        savingsCents: totalSavingsCents,
        unusedPolicy: "CONVERT_MOOVS",
        status: "PAID",
        createdAt: new Date().toISOString(),
        items: cartEntries.map((entry, idx) => ({
          id: `bi-${Date.now()}-${idx}`,
          menuItemId: entry.item.id,
          itemName: entry.item.name,
          pickupStation: entry.item.pickupStation,
          photoUrl: entry.item.photoUrl,
          unitPriceCents: entry.item.presalePriceCents,
          onSitePriceCents: entry.item.onSitePriceCents,
          qtyPurchased: entry.qty,
          qtyRedeemed: 0,
        })),
      });
      fetch("/api/bar-presale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: eventInfo.slug,
          eventTitle: eventInfo.eventName,
          isPresale: true,
          paymentMethod,
          items: cartEntries.map((e) => ({
            menuItemId: e.item.id,
            name: e.item.name,
            pickupStation: e.item.pickupStation,
            photoUrl: e.item.photoUrl,
            qty: e.qty,
            unitPriceCents: e.item.presalePriceCents,
            onSitePriceCents: e.item.onSitePriceCents,
          })),
        }),
      }).catch(() => {});
      setCart({});
      setIsProcessing(false);
      setCheckoutOpen(false);
      setCounterMode(false);
    }, 450);
  }

  function handleMarkRedeemed(code: string) {
    setVouchers((prev) =>
      prev.map((v) => (v.code === code ? { ...v, redeemed: true } : v))
    );
    setActiveVoucher((prev) =>
      prev && prev.code === code ? { ...prev, redeemed: true } : prev
    );
    setCounterMode(false);
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-28">
      {/* HEADER FIXO DO EVENTO */}
      <header className="sticky top-0 z-30 bg-[#0A0A0C]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-2xl mx-auto px-4 pt-3 pb-3 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                href="/"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center shrink-0 transition-colors"
                aria-label="Voltar para a Home"
              >
                <ArrowLeft className="w-4 h-4 text-zinc-200" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-300 text-[10px] font-black uppercase tracking-wider">
                    <Zap className="w-2.5 h-2.5" /> Bar Digital sem Filas
                  </span>
                  <span className="text-[11px] text-zinc-400 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-violet-400" /> ~
                    {eventInfo.avgPickupMinutes} min
                  </span>
                </div>
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight truncate mt-0.5">
                  {eventInfo.eventName}
                </h1>
                <p className="text-[11px] text-zinc-400 truncate">
                  {eventInfo.venueName} • {eventInfo.neighborhood}
                </p>
              </div>
            </div>

            {vouchers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveVoucher(vouchers[0]);
                  setCounterMode(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-violet-200 text-xs font-bold shrink-0 cursor-pointer transition-colors"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Fichas ({vouchers.length})</span>
              </button>
            )}
          </div>

          {/* FLUXO EM 4 PASSOS */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-[11px]">
            {[
              { step: "1", label: "Escaneia", active: true },
              { step: "2", label: "Pede", active: true },
              {
                step: "3",
                label: "Paga no PIX/Cashless",
                active: totalItems > 0 || vouchers.length > 0,
              },
              { step: "4", label: "Retira", active: vouchers.length > 0 },
            ].map((s, idx, arr) => (
              <div key={s.step} className="flex items-center gap-1.5 shrink-0">
                <div
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                    s.active
                      ? "bg-violet-500/15 border-violet-500/40 text-violet-200"
                      : "bg-white/[0.03] border-white/10 text-zinc-400"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center ${
                      s.active
                        ? "bg-violet-500 text-white"
                        : "bg-white/10 text-zinc-400"
                    }`}
                  >
                    {s.step}
                  </span>
                  <span>{s.label}</span>
                </div>
                {idx < arr.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-zinc-600 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* SALDOS RÁPIDOS + BUSCA + CATEGORIAS */}
      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* Strip de saldos Cashless & Moovs */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#141418] border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                Saldo Cashless
              </p>
              <p className="text-sm font-black text-white mt-0.5">
                {formatBRL(cashlessBalance)}
              </p>
            </div>
            <Wallet className="w-4 h-4 text-violet-400" />
          </div>
          <div className="rounded-xl bg-[#141418] border border-white/10 px-3.5 py-2.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                Saldo Moovs
              </p>
              <p className="text-sm font-black text-lime-300 mt-0.5">
                {formatBRL(moovsBalance)}
              </p>
            </div>
            <Coins className="w-4 h-4 text-lime-400" />
          </div>
        </div>

        {/* Busca por item ou SKU */}
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar cerveja, drink, combo ou SKU (ex: CRV-001)..."
            className="w-full pl-10 pr-9 py-3 rounded-xl bg-[#141418] border border-white/10 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-violet-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Limpar busca"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtro por Categoria */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {BAR_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                  active
                    ? "bg-lime-400 text-zinc-950 border-lime-400"
                    : "bg-[#141418] text-zinc-300 border-white/10 hover:border-white/20"
                }`}
              >
                <CategoryIcon category={cat} />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Lista de Produtos */}
        <div className="space-y-3 pt-1">
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-8 text-center space-y-2">
              <p className="text-sm font-bold text-zinc-200">
                Nenhum item encontrado para &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-xs text-zinc-400">
                Tente buscar por Heineken, Gin, Combo ou limpe o filtro de categoria.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Todos");
                }}
                className="mt-2 px-4 py-2 rounded-lg bg-violet-600 text-xs font-bold text-white cursor-pointer"
              >
                Ver cardápio completo
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
              const qty = cart[item.id] ?? 0;
              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl bg-[#141418] border p-4 transition-colors ${
                    qty > 0
                      ? "border-lime-400/50 bg-lime-400/[0.03]"
                      : "border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-1.5 py-0.5 rounded">
                          {item.sku}
                        </span>
                        <span className="text-[10px] font-semibold text-violet-300 bg-violet-500/15 px-2 py-0.5 rounded-full">
                          {item.category}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] font-black text-lime-300 bg-lime-400/15 px-2 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <h2 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {item.name}
                      </h2>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-3 pt-1 text-[11px] text-zinc-500">
                        <span>Retirada: {item.pickupStation}</span>
                        {item.stockQty <= 20 && (
                          <span className="text-amber-400 font-semibold">
                            • Últimas {item.stockQty} un.
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Preço Antecipado + Economia + Controles + / - */}
                    <div className="flex flex-col items-end justify-between gap-2.5 shrink-0">
                      <div className="text-right">
                        {item.presaleEnabled && (
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="text-[11px] text-zinc-500 line-through">
                              {formatBRL(item.onSitePriceCents)}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-lime-400 text-zinc-950 text-[10px] font-black leading-none">
                              -{item.presaleDiscountPercent}%
                            </span>
                          </div>
                        )}
                        <p className="text-base sm:text-lg font-black text-lime-300">
                          {formatBRL(item.presalePriceCents)}
                        </p>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addItem(item.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 active:scale-95 text-xs font-extrabold text-white transition-all cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar</span>
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0C] border border-lime-400/40 p-1">
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                            aria-label={`Remover ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-black text-lime-300">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="w-7 h-7 rounded-lg bg-lime-400 hover:bg-lime-300 flex items-center justify-center text-zinc-950 cursor-pointer"
                            aria-label={`Adicionar mais ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </main>

      {/* BARRA INFERIOR FIXA DE CARRINHO */}
      <AnimatePresence>
        {totalItems > 0 && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            className="fixed bottom-0 inset-x-0 z-40 p-3 sm:p-4 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/95 to-transparent"
          >
            <div className="max-w-2xl mx-auto">
              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="w-full rounded-2xl bg-lime-400 hover:bg-lime-300 active:scale-[0.99] text-zinc-950 px-5 py-4 flex items-center justify-between shadow-[0_10px_40px_rgba(163,230,53,0.3)] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-950/15 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-black tracking-wide uppercase">
                      CARRINHO ({totalItems}) • {formatBRL(totalCents)}
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-800">
                      Toque para pagar sem fila e gerar ficha QR
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-black uppercase bg-zinc-950 text-lime-300 px-3 py-1.5 rounded-xl">
                  Pagar <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DE PAGAMENTO RÁPIDO */}
      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-5 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-lime-300">
                    Passo 3 de 4 • Pagamento Expresso
                  </span>
                  <h2 className="text-lg font-extrabold text-white mt-0.5">
                    Finalizar Pedido no Bar
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Resumo dos itens */}
              <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 space-y-2.5">
                {cartEntries.map(({ item, qty }) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-black">
                        {qty}x
                      </span>
                      <span className="text-zinc-200 truncate">{item.name}</span>
                    </div>
                    <span className="font-bold text-white shrink-0 ml-2">
                      {formatBRL(item.priceCents * qty)}
                    </span>
                  </div>
                ))}
                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-400">
                    Total a pagar
                  </span>
                  <span className="text-lg font-black text-lime-300">
                    {formatBRL(totalCents)}
                  </span>
                </div>
              </div>

              {/* Escolha da forma de pagamento */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold text-zinc-300">
                  Escolha como pagar:
                </p>

                {(
                  [
                    {
                      id: "PIX",
                      title: "Pix Instantâneo",
                      subtitle: "Aprovação imediata + 2% de cashback em Moovs",
                      icon: Zap,
                      available: true,
                      badge: "+2% Moovs",
                    },
                    {
                      id: "CASHLESS",
                      title: "Saldo Cashless",
                      subtitle: `Disponível: ${formatBRL(cashlessBalance)}`,
                      icon: Wallet,
                      available: canPayCashless,
                      badge: canPayCashless ? "Sem taxa" : "Saldo insuficiente",
                    },
                    {
                      id: "MOOVS",
                      title: "Saldo Moovs (Cashback)",
                      subtitle: `Disponível: ${formatBRL(moovsBalance)}`,
                      icon: Coins,
                      available: canPayMoovs,
                      badge: canPayMoovs ? "Use cashback" : "Saldo insuficiente",
                    },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const selected = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!opt.available}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`w-full text-left rounded-2xl p-3.5 border flex items-center justify-between gap-3 transition-all ${
                        !opt.available
                          ? "opacity-45 cursor-not-allowed bg-[#0A0A0C] border-white/5"
                          : selected
                            ? "bg-violet-600/15 border-violet-500 cursor-pointer"
                            : "bg-[#0A0A0C] border-white/10 hover:border-white/25 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            selected
                              ? "bg-violet-500 text-white"
                              : "bg-white/5 text-zinc-300"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">
                            {opt.title}
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            {opt.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-black px-2 py-1 rounded-full shrink-0 ${
                          opt.available
                            ? selected
                              ? "bg-lime-400 text-zinc-950"
                              : "bg-white/10 text-zinc-300"
                            : "bg-red-500/15 text-red-300"
                        }`}
                      >
                        {opt.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={
                  isProcessing ||
                  (paymentMethod === "CASHLESS" && !canPayCashless) ||
                  (paymentMethod === "MOOVS" && !canPayMoovs)
                }
                onClick={handleConfirmPayment}
                className="w-full py-4 rounded-2xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-sm font-black tracking-wide uppercase flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isProcessing ? (
                  <span>Confirmando pagamento...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      Confirmar {paymentMethod} • {formatBRL(totalCents)}
                    </span>
                  </>
                )}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DA FICHA DIGITAL DE RETIRADA */}
      <AnimatePresence>
        {activeVoucher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
              counterMode
                ? "bg-white text-zinc-950"
                : "bg-black/85 backdrop-blur-md text-white"
            }`}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className={`w-full max-w-md rounded-3xl p-6 space-y-5 relative ${
                counterMode
                  ? "bg-white border-2 border-zinc-900 shadow-2xl"
                  : "bg-[#141418] border border-lime-400/35"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveVoucher(null);
                  setCounterMode(false);
                }}
                className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                  counterMode
                    ? "bg-zinc-200 text-zinc-900"
                    : "bg-white/10 text-zinc-300 hover:text-white"
                }`}
                aria-label="Fechar ficha"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                    activeVoucher.redeemed
                      ? "bg-emerald-500/20 text-emerald-400"
                      : counterMode
                        ? "bg-zinc-950 text-lime-300"
                        : "bg-lime-400/15 text-lime-300"
                  }`}
                >
                  <Receipt className="w-3.5 h-3.5" />
                  {activeVoucher.redeemed
                    ? "Pedido Retirado"
                    : "Ficha Digital de Retirada"}
                </span>

                <p className="text-3xl font-black tracking-tight font-mono pt-1">
                  {activeVoucher.code}
                </p>
                <p
                  className={`text-xs font-semibold ${
                    counterMode ? "text-zinc-600" : "text-zinc-400"
                  }`}
                >
                  Retire em: <strong className={counterMode ? "text-zinc-950" : "text-white"}>{activeVoucher.pickupStation}</strong> • {activeVoucher.createdAt}
                </p>
              </div>

              {/* QR Code Vetorial Estilizado */}
              <div
                className={`rounded-2xl p-4 border text-center space-y-2 ${
                  counterMode
                    ? "bg-white border-zinc-300"
                    : "bg-white text-zinc-950 border-white/10"
                }`}
              >
                <VectorQrCode code={activeVoucher.code} dark />
                <p className="text-[11px] font-bold text-zinc-600">
                  Aponte este QR para o leitor do bar • Pago via{" "}
                  {activeVoucher.paymentMethod}
                </p>
              </div>

              {/* Itens da Ficha */}
              <div
                className={`rounded-2xl p-3.5 space-y-1.5 text-xs ${
                  counterMode
                    ? "bg-zinc-100 text-zinc-900"
                    : "bg-[#0A0A0C] border border-white/10 text-zinc-200"
                }`}
              >
                {activeVoucher.items.map(({ item, qty }) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between"
                  >
                    <span className="font-semibold">
                      {qty}x {item.name}
                    </span>
                    <span className="font-mono font-bold">
                      {formatBRL(item.priceCents * qty)}
                    </span>
                  </div>
                ))}
                {activeVoucher.moovsEarnedCents > 0 && (
                  <div className="pt-2 mt-1 border-t border-white/10 flex items-center justify-between text-[11px] text-lime-500 font-bold">
                    <span>Cashback Moovs creditado</span>
                    <span>+{formatBRL(activeVoucher.moovsEarnedCents)}</span>
                  </div>
                )}
              </div>

              {/* Ações */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setCounterMode((prev) => !prev)}
                  className={`w-full py-3.5 rounded-2xl text-xs font-black uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    counterMode
                      ? "bg-zinc-950 text-white hover:bg-zinc-800"
                      : "bg-lime-400 hover:bg-lime-300 text-zinc-950"
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>
                    {counterMode
                      ? "Sair do Modo Balcão (Alto Brilho)"
                      : "Apresentar no Balcão (Alto Contraste)"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    printThermalBarTokens58mm({
                      eventTitle: eventInfo.eventName,
                      pickupCode: activeVoucher.code,
                      paymentMethod: activeVoucher.paymentMethod,
                      totalCents: activeVoucher.totalCents,
                      items: activeVoucher.items.map((x) => ({
                        name: x.item.name,
                        qty: x.qty,
                        unitPriceCents: x.item.priceCents,
                      })),
                      paperWidth: "58mm",
                    })
                  }
                  className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    counterMode
                      ? "bg-zinc-200 text-zinc-900 hover:bg-zinc-300"
                      : "bg-white/10 hover:bg-white/15 text-white"
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir Ficha Térmica (58mm)</span>
                </button>

                {!activeVoucher.redeemed && (
                  <button
                    type="button"
                    onClick={() => handleMarkRedeemed(activeVoucher.code)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      counterMode
                        ? "bg-emerald-600 text-white"
                        : "bg-white/5 hover:bg-white/10 text-zinc-300"
                    }`}
                  >
                    Confirmar que retirei no balcão
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
