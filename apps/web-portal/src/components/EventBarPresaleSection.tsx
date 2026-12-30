"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Beer,
  Wine,
  Package,
  Droplets,
  UtensilsCrossed,
  Sparkles,
  Plus,
  Minus,
  Zap,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  Search,
  ShoppingBag,
} from "lucide-react";
import {
  BAR_CATEGORIES,
  DEFAULT_BAR_MENU,
  formatBRL,
  saveWalletBarVoucher,
  type BarCategory,
  type BarMenuItem,
  type BarPresaleCartItem,
} from "@/lib/bar-digital-data";

interface EventBarPresaleSectionProps {
  eventSlug: string;
  eventTitle: string;
  onBarCartChange: (items: BarPresaleCartItem[]) => void;
  onOpenUnifiedCheckout?: () => void;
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

export function EventBarPresaleSection({
  eventSlug,
  eventTitle,
  onBarCartChange,
  onOpenUnifiedCheckout,
}: EventBarPresaleSectionProps) {
  const [menu, setMenu] = useState<BarMenuItem[]>(DEFAULT_BAR_MENU);
  const [selectedCategory, setSelectedCategory] = useState<"Todos" | BarCategory>(
    "Todos"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [showAll, setShowAll] = useState(false);
  const [standaloneSaving, setStandaloneSaving] = useState(false);
  const [standaloneCode, setStandaloneCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/bar-presale?eventSlug=${encodeURIComponent(eventSlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.ok && Array.isArray(data.items) && data.items.length > 0) {
          setMenu(data.items);
        }
      })
      .catch(() => {
        // mantém DEFAULT_BAR_MENU
      });
    return () => {
      active = false;
    };
  }, [eventSlug]);

  const maxDiscountPercent = useMemo(() => {
    return menu.reduce(
      (max, item) => Math.max(max, item.presaleDiscountPercent),
      0
    );
  }, [menu]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      if (!item.available) return false;
      const catOk =
        selectedCategory === "Todos" || item.category === selectedCategory;
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [menu, selectedCategory, searchQuery]);

  const visibleItems = showAll ? filteredItems : filteredItems.slice(0, 6);

  const selectedBarItems: BarPresaleCartItem[] = useMemo(() => {
    return Object.entries(quantities)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = menu.find((m) => m.id === id);
        if (!item) return null;
        return {
          menuItemId: item.id,
          name: item.name,
          category: item.category,
          pickupStation: item.pickupStation,
          photoUrl: item.photoUrl,
          qty,
          onSitePriceCents: item.onSitePriceCents,
          presalePriceCents: item.presalePriceCents,
          discountPercent: item.presaleDiscountPercent,
        };
      })
      .filter(Boolean) as BarPresaleCartItem[];
  }, [quantities, menu]);

  useEffect(() => {
    onBarCartChange(selectedBarItems);
  }, [selectedBarItems, onBarCartChange]);

  const summary = useMemo(() => {
    let totalCount = 0;
    let totalPresaleCents = 0;
    let totalOnSiteCents = 0;
    for (const item of selectedBarItems) {
      totalCount += item.qty;
      totalPresaleCents += item.presalePriceCents * item.qty;
      totalOnSiteCents += item.onSitePriceCents * item.qty;
    }
    return {
      totalCount,
      totalPresaleCents,
      totalOnSiteCents,
      savingsCents: Math.max(0, totalOnSiteCents - totalPresaleCents),
    };
  }, [selectedBarItems]);

  function updateQty(itemId: string, delta: number, maxStock: number) {
    setStandaloneCode(null);
    setQuantities((prev) => {
      const next = Math.max(0, Math.min(Math.min(12, maxStock), (prev[itemId] ?? 0) + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  }

  async function handleStandaloneBarBuy() {
    if (selectedBarItems.length === 0 || standaloneSaving) return;
    setStandaloneSaving(true);
    try {
      const res = await fetch("/api/bar-presale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug,
          eventTitle,
          isPresale: true,
          paymentMethod: "PIX",
          unusedPolicy: "CONVERT_MOOVS",
          items: selectedBarItems.map((i) => ({
            menuItemId: i.menuItemId,
            name: i.name,
            pickupStation: i.pickupStation,
            photoUrl: i.photoUrl,
            qty: i.qty,
            unitPriceCents: i.presalePriceCents,
            onSitePriceCents: i.onSitePriceCents,
          })),
        }),
      });
      const data = await res.json();
      if (data?.ok && data.voucher) {
        saveWalletBarVoucher(data.voucher);
        setStandaloneCode(data.voucher.pickupCode);
        setQuantities({});
      }
    } finally {
      setStandaloneSaving(false);
    }
  }

  return (
    <section
      id="bar-antecipado"
      className="rounded-3xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-5 shadow-xl scroll-mt-24"
    >
      {/* Header Transparente com Ancoragem de Economia */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-lime-400/15 border border-lime-400/35 text-lime-300 text-[10px] font-black uppercase tracking-wider">
              <Zap className="w-3 h-3" /> Até {maxDiscountPercent}% OFF Antecipado
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[10px] font-bold">
              <Clock className="w-3 h-3" /> Válido até 2h antes da abertura
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Beer className="w-5 h-5 text-lime-400" />
            Cardápio Oficial do Bar &amp; Pré-venda
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl">
            Veja os valores reais do bar antes de ir, compre antecipado com desconto
            e retire <strong className="text-zinc-200">item por item, gelado e sem fila</strong>{" "}
            pelo QR Code na Wallet.
          </p>
        </div>

        <Link
          href={`/bar/${eventSlug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 shrink-0 self-start transition-colors"
        >
          Abrir Bar Tela Cheia <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Garantias Anti-Medo (Retirada Parcial + Sobra vira Moovs/Pix) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
        <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-lime-400 shrink-0" />
          <span className="text-zinc-300">
            <strong className="text-white">Retirada parcial:</strong> compre 6
            cervejas e pegue 1 por vez gelada
          </span>
        </div>
        <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-zinc-300">
            <strong className="text-white">Não retirou?</strong> 100% vira Moovs
            ou estorno Pix pós-evento
          </span>
        </div>
        <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 flex items-center gap-2.5">
          <Zap className="w-4 h-4 text-violet-400 shrink-0" />
          <span className="text-zinc-300">
            <strong className="text-white">+5% Moovs extras</strong> em compras
            antecipadas de bar
          </span>
        </div>
      </div>

      {/* Filtros + Busca */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 flex-1">
          {BAR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-lime-400 text-zinc-950 border-lime-400"
                  : "bg-[#0A0A0C] border-white/10 text-zinc-300 hover:border-white/25"
              }`}
            >
              <CategoryIcon category={cat} />
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-52">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar bebida ou comida..."
            className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#0A0A0C] border border-white/10 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-lime-400/60"
          />
        </div>
      </div>

      {/* Grid do Cardápio com Comparativo Preço no Local vs Antecipado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visibleItems.map((item) => {
          const qty = quantities[item.id] ?? 0;
          const unitSavings = Math.max(
            0,
            item.onSitePriceCents - item.presalePriceCents
          );

          return (
            <div
              key={item.id}
              className={`rounded-2xl p-3.5 border transition-all flex gap-3 ${
                qty > 0
                  ? "bg-lime-400/[0.08] border-lime-400/50"
                  : "bg-[#0A0A0C] border-white/10 hover:border-white/20"
              }`}
            >
              <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-zinc-900">
                <img
                  src={item.photoUrl}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                {item.presaleDiscountPercent > 0 && (
                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-lime-400 text-zinc-950 text-[10px] font-black leading-none shadow">
                    -{item.presaleDiscountPercent}%
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-start justify-between gap-1.5">
                    <h3 className="font-bold text-xs sm:text-sm text-white leading-snug line-clamp-2">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5">
                    {item.description}
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Retirada: <span className="text-zinc-300">{item.pickupStation}</span>
                  </p>
                </div>

                <div className="flex items-end justify-between gap-2 pt-1">
                  <div>
                    {item.presaleEnabled && (
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-zinc-500 line-through">
                          No dia {formatBRL(item.onSitePriceCents)}
                        </span>
                        <span className="text-emerald-400 font-bold">
                          -{formatBRL(unitSavings)}
                        </span>
                      </div>
                    )}
                    <p className="font-black text-sm sm:text-base text-lime-300 leading-tight">
                      {formatBRL(item.presalePriceCents)}
                    </p>
                  </div>

                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1, item.stockQty)}
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-lime-400 hover:text-zinc-950 text-white text-[11px] font-black inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-2 bg-zinc-900 border border-lime-400/40 rounded-full px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1, item.stockQty)}
                        className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                        aria-label={`Remover 1 ${item.name}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black w-4 text-center text-lime-300">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1, item.stockQty)}
                        className="w-6 h-6 rounded-full bg-lime-400 text-zinc-950 hover:bg-lime-300 flex items-center justify-center cursor-pointer"
                        aria-label={`Adicionar 1 ${item.name}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredItems.length > 6 && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-300 cursor-pointer transition-colors"
          >
            {showAll
              ? "Mostrar menos itens"
              : `Ver cardápio completo (${filteredItems.length} itens)`}
          </button>
        </div>
      )}

      {/* Barra de Resumo do Bar Antecipado */}
      {summary.totalCount > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-lime-400/15 via-emerald-500/10 to-violet-600/15 border border-lime-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-black text-lime-300 flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4" />
              {summary.totalCount}{" "}
              {summary.totalCount === 1 ? "item do bar" : "itens do bar"} no seu
              combo antecipado
            </p>
            <p className="text-xs text-zinc-300">
              Total antecipado:{" "}
              <strong className="text-white">
                {formatBRL(summary.totalPresaleCents)}
              </strong>{" "}
              <span className="line-through text-zinc-500">
                {formatBRL(summary.totalOnSiteCents)}
              </span>{" "}
              •{" "}
              <span className="text-emerald-300 font-bold">
                Você economiza {formatBRL(summary.savingsCents)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenUnifiedCheckout && (
              <button
                type="button"
                onClick={onOpenUnifiedCheckout}
                className="px-4 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer transition-colors"
              >
                Levar junto com o Ingresso
              </button>
            )}
            <button
              type="button"
              onClick={handleStandaloneBarBuy}
              disabled={standaloneSaving}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
            >
              {standaloneSaving
                ? "Gerando fichas..."
                : "Já tenho ingresso • Comprar só o Bar"}
            </button>
          </div>
        </div>
      )}

      {standaloneCode && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-emerald-300">
                Pré-venda de Bar confirmada! Código {standaloneCode}
              </p>
              <p className="text-emerald-200/80 mt-0.5">
                Suas fichas já estão na Wallet com retirada parcial liberada.
              </p>
            </div>
          </div>
          <Link
            href="/wallet"
            className="px-4 py-2 rounded-full bg-emerald-400 text-zinc-950 font-black shrink-0 text-center"
          >
            Abrir Fichas na Wallet
          </Link>
        </div>
      )}

      <p className="text-[10px] text-zinc-500">
        * Venda e retirada de bebidas alcoólicas proibida para menores de 18 anos
        (apresentação de documento na retirada).
      </p>
    </section>
  );
}
