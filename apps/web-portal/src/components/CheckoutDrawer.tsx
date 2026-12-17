"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Coins,
  CreditCard,
  QrCode,
  CheckCircle2,
  UserCheck,
  Users,
  Copy,
  Sparkles,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import {
  calculateOrderSplit,
  MOOVS_MIN_ORDER_CENTS,
  PAYMENT_GATEWAYS,
  type PaymentGatewayProvider,
  type MultiCardAllocation,
} from "@moova/shared-types";
import type { EventDetailDTO } from "@/lib/detail-data";
import {
  createOrderAction,
  type CreateOrderResult,
} from "@/app/actions/create-order";

interface SelectedTicketItem {
  tierId: string;
  tierName: string;
  unitPriceCents: number;
}

interface CheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  event: EventDetailDTO;
  items: SelectedTicketItem[];
}

export function CheckoutDrawer({
  open,
  onClose,
  event,
  items,
}: CheckoutDrawerProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [useMoovs, setUseMoovs] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CREDIT_CARD">("PIX");
  const [gatewayProvider, setGatewayProvider] =
    useState<PaymentGatewayProvider>("MERCADO_PAGO");
  const [cardCount, setCardCount] = useState<1 | 2 | 3>(1);
  const [webhookConfirmed, setWebhookConfirmed] = useState(false);
  const [holders, setHolders] = useState(() =>
    items.map((item) => ({
      ...item,
      holderName: event.activeUser.name,
      holderCpf: "111.222.333-01",
    }))
  );
  const [orderResult, setOrderResult] = useState<CreateOrderResult | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Sincroniza titulares quando quantidade de itens muda
  const normalizedHolders =
    holders.length === items.length
      ? holders
      : items.map((item, idx) => ({
          ...item,
          holderName: holders[idx]?.holderName ?? event.activeUser.name,
          holderCpf: holders[idx]?.holderCpf ?? "111.222.333-01",
        }));

  const subtotalCents = items.reduce((acc, i) => acc + i.unitPriceCents, 0);
  const isMoovaPassMember = event.activeUser.passTier !== "FREE";
  const couponDiscountCents =
    couponCode.trim().toUpperCase() === "MOOVA10"
      ? Math.round(subtotalCents * 0.1)
      : 0;

  const canUseMoovs =
    subtotalCents >= MOOVS_MIN_ORDER_CENTS &&
    event.activeUser.moovsBalanceCents > 0;

  const split = calculateOrderSplit({
    ticketNetAmountCents: subtotalCents,
    platformFeePercent: event.orgFeePercent,
    cashbackUsedCents: useMoovs && canUseMoovs ? event.activeUser.moovsBalanceCents : 0,
    couponDiscountCents,
    isMoovaPassMember,
    cashbackPercent: event.cashbackPercent,
  });

  const formatBRL = (cents: number) =>
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  function buildMultiCards(): MultiCardAllocation[] {
    const base = Math.floor(split.totalGrossCents / cardCount);
    const remainder = split.totalGrossCents - base * cardCount;
    return Array.from({ length: cardCount }, (_, idx) => ({
      cardIndex: (idx + 1) as 1 | 2 | 3,
      holderName: event.activeUser.name,
      last4: idx === 0 ? "4242" : idx === 1 ? "8819" : "3091",
      brand: idx === 0 ? "VISA" : idx === 1 ? "MASTERCARD" : "ELO",
      installments: 1,
      amountCents: idx === 0 ? base + remainder : base,
    }));
  }

  function handleConfirmOrder() {
    startTransition(async () => {
      const res = await createOrderAction({
        userId: event.activeUser.id,
        isMoovaPassMember,
        orgFeePercent: event.orgFeePercent,
        orgGatewayRecipientId: event.orgGatewayRecipientId,
        cashbackPercent: event.cashbackPercent,
        useMoovsCents:
          useMoovs && canUseMoovs ? event.activeUser.moovsBalanceCents : 0,
        couponCode,
        paymentMethod,
        gatewayProvider,
        cards: paymentMethod === "CREDIT_CARD" ? buildMultiCards() : undefined,
        holders: normalizedHolders,
      });
      setOrderResult(res);
    });
  }

  async function handleSimulatePixWebhook() {
    if (!orderResult) return;
    await fetch(orderResult.webhookEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "PAYMENT_CONFIRMED",
        orderId: orderResult.orderId,
        gatewayTxId: orderResult.gatewayTxId,
        paidAmountCents: orderResult.totalGrossCents,
      }),
    });
    setWebhookConfirmed(true);
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative z-10 w-full max-w-lg bg-[#0F0F13] border-l border-white/10 text-white h-full flex flex-col shadow-2xl"
          >
            {/* Header do Drawer */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-violet-400 font-bold">
                  Checkout em 3 Cliques
                </p>
                <h2 className="font-black text-lg truncate max-w-[300px]">
                  {event.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer"
                aria-label="Fechar checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Indicador de Passos */}
            {!orderResult && (
              <div className="px-5 pt-4 grid grid-cols-3 gap-2 text-[11px] font-bold">
                {[
                  { n: 1, label: "1. Resumo & Moovs" },
                  { n: 2, label: "2. Titulares" },
                  { n: 3, label: "3. Pagamento" },
                ].map((s) => (
                  <div
                    key={s.n}
                    className={`py-1.5 px-2.5 rounded-xl text-center border ${
                      step === s.n
                        ? "bg-violet-600/20 border-violet-500 text-violet-200"
                        : step > s.n
                          ? "bg-lime-400/10 border-lime-400/30 text-lime-300"
                          : "bg-white/5 border-white/10 text-zinc-500"
                    }`}
                  >
                    {s.label}
                  </div>
                ))}
              </div>
            )}

            {/* Corpo do Drawer */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {orderResult ? (
                /* TELA DE SUCESSO */
                <div className="space-y-5 py-4 text-center">
                  <div className="w-16 h-16 mx-auto rounded-full bg-lime-400/15 border border-lime-400/40 flex items-center justify-center text-lime-400">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black">
                      Ingressos Garantidos!
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      Pedido <span className="font-mono text-white">{orderResult.orderId}</span> confirmado com QR Code TOTP ativo.
                    </p>
                  </div>

                  {/* Breakdown do Split Financeiro */}
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-left text-xs space-y-2">
                    <p className="font-bold text-violet-300 uppercase tracking-wider text-[10px]">
                      Motor Financeiro (Split Automático)
                    </p>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Repasse Líquido Produtor:</span>
                      <span className="font-bold">{formatBRL(orderResult.producerSplitCents)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Receita Líquida Moova (NF-e):</span>
                      <span className="font-bold">{formatBRL(orderResult.platformSplitCents)}</span>
                    </div>
                    <div className="flex justify-between text-lime-300 pt-1 border-t border-white/10">
                      <span>Cashback gerado (+Moovs):</span>
                      <span className="font-bold">+{formatBRL(orderResult.moovsEarnedCents)}</span>
                    </div>
                  </div>

                  {orderResult.pixCopyPaste && (
                    <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-2.5 text-left">
                      <p className="text-xs font-bold flex items-center gap-1.5 text-lime-300">
                        <QrCode className="w-4 h-4" /> Pix Copia e Cola ({orderResult.gatewayProvider})
                      </p>
                      <p className="text-[11px] font-mono text-zinc-400 break-all line-clamp-2">
                        {orderResult.pixCopyPaste}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(orderResult.pixCopyPaste!);
                            setCopiedPix(true);
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400 hover:text-violet-300 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          {copiedPix ? "Código copiado!" : "Copiar código Pix"}
                        </button>

                        <button
                          type="button"
                          onClick={handleSimulatePixWebhook}
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                            webhookConfirmed
                              ? "bg-lime-400/20 text-lime-300"
                              : "bg-white/10 hover:bg-white/20 text-white"
                          }`}
                        >
                          {webhookConfirmed
                            ? "✓ Webhook PIX Confirmado"
                            : "Disparar Webhook PIX"}
                        </button>
                      </div>
                    </div>
                  )}

                  <Link
                    href="/wallet"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                  >
                    Abrir meus ingressos na Wallet
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : step === 1 ? (
                /* PASSO 1: RESUMO & MOOVS */
                <div className="space-y-4">
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5">
                    {items.map((item, idx) => (
                      <div
                        key={`${item.tierId}-${idx}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-zinc-200">{item.tierName}</span>
                        <span className="font-bold">
                          {formatBRL(item.unitPriceCents)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Cupom Promocional */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Cupom promocional (teste: <span className="text-violet-300 font-mono">MOOVA10</span>)
                    </label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Digite seu cupom"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                  </div>

                  {/* Toggle Moovs */}
                  <div className="rounded-2xl bg-lime-400/10 border border-lime-400/25 p-4 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-lime-300 flex items-center gap-1.5">
                        <Coins className="w-4 h-4" />
                        Usar saldo de Moovs ({formatBRL(event.activeUser.moovsBalanceCents)})
                      </p>
                      <p className="text-xs text-zinc-300">
                        {canUseMoovs
                          ? "Abate diretamente da taxa de conveniência."
                          : "Disponível para pedidos a partir de R$ 50,00."}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={useMoovs && canUseMoovs}
                      disabled={!canUseMoovs}
                      onChange={(e) => setUseMoovs(e.target.checked)}
                      className="w-5 h-5 accent-lime-400 cursor-pointer"
                    />
                  </div>

                  {/* Totais */}
                  <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-2 text-sm">
                    <div className="flex justify-between text-zinc-400">
                      <span>Ingressos (Produtor)</span>
                      <span>{formatBRL(split.ticketNetAmountCents)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>
                        Taxa de Conveniência{" "}
                        {isMoovaPassMember && (
                          <span className="text-violet-400 text-xs font-bold">
                            (Isento Moova Pass)
                          </span>
                        )}
                      </span>
                      <span>{formatBRL(split.platformFeeAmountCents)}</span>
                    </div>
                    {split.cashbackUsedCents > 0 && (
                      <div className="flex justify-between text-lime-300">
                        <span>Desconto Moovs</span>
                        <span>-{formatBRL(split.cashbackUsedCents)}</span>
                      </div>
                    )}
                    {split.couponDiscountCents > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Cupom MOOVA10</span>
                        <span>-{formatBRL(split.couponDiscountCents)}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-white/10 flex justify-between text-base font-black">
                      <span>Total no Checkout</span>
                      <span className="text-white">
                        {formatBRL(split.totalGrossCents)}
                      </span>
                    </div>
                    <p className="text-[11px] text-lime-300 flex items-center gap-1 pt-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Você vai ganhar +{formatBRL(split.moovsEarnedCents)} em Moovs nesta compra!
                    </p>
                  </div>
                </div>
              ) : step === 2 ? (
                /* PASSO 2: TITULARES */
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setHolders(
                          normalizedHolders.map((h) => ({
                            ...h,
                            holderName: event.activeUser.name,
                            holderCpf: "111.222.333-01",
                          }))
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-violet-600/20 border border-violet-500/40 text-violet-200 cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Preencher com meus dados
                    </button>

                    {event.goingFriends.slice(1, 3).map((friend) => (
                      <button
                        key={friend.name}
                        type="button"
                        onClick={() => {
                          const next = [...normalizedHolders];
                          if (next[next.length - 1]) {
                            next[next.length - 1] = {
                              ...next[next.length - 1],
                              holderName: friend.name,
                              holderCpf: friend.cpf,
                            };
                            setHolders(next);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 hover:border-violet-400 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-fuchsia-400" />+ {friend.name.split(" ")[0]} (Squad)
                      </button>
                    ))}
                  </div>

                  {normalizedHolders.map((h, idx) => (
                    <div
                      key={`${h.tierId}-${idx}`}
                      className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3"
                    >
                      <p className="text-xs font-bold text-violet-300">
                        Ingresso #{idx + 1} — {h.tierName}
                      </p>
                      <input
                        type="text"
                        value={h.holderName}
                        onChange={(e) => {
                          const next = [...normalizedHolders];
                          next[idx] = { ...next[idx], holderName: e.target.value };
                          setHolders(next);
                        }}
                        placeholder="Nome completo do titular"
                        className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                      />
                      <input
                        type="text"
                        value={h.holderCpf}
                        onChange={(e) => {
                          const next = [...normalizedHolders];
                          next[idx] = { ...next[idx], holderCpf: e.target.value };
                          setHolders(next);
                        }}
                        placeholder="CPF (000.000.000-00)"
                        className="w-full px-3 py-2 rounded-xl bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                /* PASSO 3: PAGAMENTO MULTI-GATEWAY, PIX WEBHOOK & ATÉ 3 CARTÕES */
                <div className="space-y-4">
                  {/* Seletor de API / Gateway */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-zinc-400">
                      Gateway de Pagamento (API com Split)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_GATEWAYS.map((gw) => (
                        <button
                          key={gw.id}
                          type="button"
                          onClick={() => setGatewayProvider(gw.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            gatewayProvider === gw.id
                              ? "bg-violet-600/20 border-violet-500 text-white"
                              : "bg-white/5 border-white/10 text-zinc-400"
                          }`}
                        >
                          <p className="text-xs font-bold">{gw.name}</p>
                          <p className="text-[10px] opacity-70 truncate">
                            {gw.badge}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PIX ou Até 3 Cartões */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("PIX")}
                      className={`p-4 rounded-2xl border text-left space-y-1.5 cursor-pointer transition-all ${
                        paymentMethod === "PIX"
                          ? "bg-lime-400/15 border-lime-400 text-lime-200"
                          : "bg-white/5 border-white/10 text-zinc-400"
                      }`}
                    >
                      <QrCode className="w-5 h-5" />
                      <p className="font-bold text-sm">Pix + Webhook</p>
                      <p className="text-[11px] opacity-75">Confirmação instantânea</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("CREDIT_CARD")}
                      className={`p-4 rounded-2xl border text-left space-y-1.5 cursor-pointer transition-all ${
                        paymentMethod === "CREDIT_CARD"
                          ? "bg-violet-600/20 border-violet-500 text-violet-200"
                          : "bg-white/5 border-white/10 text-zinc-400"
                      }`}
                    >
                      <CreditCard className="w-5 h-5" />
                      <p className="font-bold text-sm">Até 3 Cartões</p>
                      <p className="text-[11px] opacity-75">Divida o valor como quiser</p>
                    </button>
                  </div>

                  {/* Seletor de 1, 2 ou 3 cartões */}
                  {paymentMethod === "CREDIT_CARD" && (
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-300">
                          Quantos cartões deseja usar?
                        </span>
                        <div className="flex gap-1.5">
                          {([1, 2, 3] as const).map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setCardCount(n)}
                              className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                                cardCount === n
                                  ? "bg-violet-600 text-white"
                                  : "bg-white/10 text-zinc-400"
                              }`}
                            >
                              {n} {n === 1 ? "cartão" : "cartões"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        {buildMultiCards().map((c) => (
                          <div
                            key={c.cardIndex}
                            className="flex items-center justify-between rounded-xl bg-[#0A0A0C] border border-white/10 px-3 py-2 text-xs"
                          >
                            <span className="text-zinc-300 font-semibold">
                              Cartão {c.cardIndex} • {c.brand} •••• {c.last4}
                            </span>
                            <span className="font-black text-lime-300">
                              {formatBRL(c.amountCents)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl bg-[#141418] border border-white/10 p-4 space-y-2 text-xs">
                    <p className="font-bold text-zinc-300">
                      Resumo do Split Automático ({gatewayProvider})
                    </p>
                    <div className="flex justify-between text-zinc-400">
                      <span>Produtor ({event.orgGatewayRecipientId})</span>
                      <span className="font-bold text-white">
                        {formatBRL(split.producerSplitCents)}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Moova (Intermediação)</span>
                      <span className="font-bold text-white">
                        {formatBRL(split.platformSplitCents)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer com Ações */}
            {!orderResult && (
              <div className="p-5 border-t border-white/10 flex items-center gap-3">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                    className="px-4 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Voltar
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
                    className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Continuar ({formatBRL(split.totalGrossCents)})
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleConfirmOrder}
                    className="flex-1 py-3.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isPending
                      ? "Processando Split..."
                      : `Finalizar ${paymentMethod === "PIX" ? "via Pix" : "no Cartão"} • ${formatBRL(split.totalGrossCents)}`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
