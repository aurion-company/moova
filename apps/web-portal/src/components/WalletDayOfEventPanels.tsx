"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Link from "next/link";
import {
  Beer,
  Car,
  QrCode,
  Navigation,
  MapPin,
  CheckCircle2,
  Send,
  Coins,
  X,Save,
} from "lucide-react";
import {
  formatBRL,
  loadWalletBarVouchers,
  updateWalletBarVouchers,
  type WalletBarVoucherOrder,
} from "@/lib/bar-digital-data";
import {
  loadWalletParkingPasses,
  updateWalletParkingPasses,
  type WalletParkingPass,
} from "@/lib/parking-data";

function CompactQrSvg({ token }: { token: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(token, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: { dark: "#0A0A0C", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  if (!dataUrl) {
    return (
      <div className="w-44 h-44 mx-auto rounded-xl bg-white flex items-center justify-center text-[10px] font-bold text-zinc-400">
        Gerando QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code ${token}`}
      className="w-44 h-44 mx-auto rounded-xl bg-white p-1.5 object-contain"
    />
  );
}

const DEMO_BAR_VOUCHER: WalletBarVoucherOrder = {
  id: "bar-demo-eclipse",
  eventSlug: "eclipse-techno-setor-de-clubes",
  eventTitle: "ECLIPSE // Open Air Techno",
  pickupCode: "BAR-ECLIPSE1",
  isPresale: true,
  totalCents: 11190,
  subtotalOnSiteCents: 14200,
  savingsCents: 3010,
  unusedPolicy: "CONVERT_MOOVS",
  status: "PAID",
  createdAt: new Date().toISOString(),
  items: [
    {
      id: "bi-demo-1",
      menuItemId: "bar-heineken-ln",
      itemName: "Heineken Long Neck 330ml (Combo Antecipado)",
      pickupStation: "Bar Pista Central",
      unitPriceCents: 1400,
      onSitePriceCents: 1800,
      qtyPurchased: 6,
      qtyRedeemed: 1,
    },
    {
      id: "bi-demo-2",
      menuItemId: "bar-gin-tonica",
      itemName: "Gin Tônica Tanqueray Clássico",
      pickupStation: "Bar Mixologia",
      unitPriceCents: 2790,
      onSitePriceCents: 3400,
      qtyPurchased: 1,
      qtyRedeemed: 0,
    },
  ],
};

const DEMO_PARKING_PASS: WalletParkingPass = {
  id: "pkg-demo-eclipse",
  eventSlug: "eclipse-techno-setor-de-clubes",
  eventTitle: "ECLIPSE // Open Air Techno",
  lotName: "Estacionamento Oficial — Arena Orla",
  spotLabel: "Vaga A-05 • VIP Coberta",
  spotType: "VIP",
  qrCodeToken: "PKG-A05VIP99",
  vehiclePlate: "ABC1D23",
  onSitePriceCents: 9500,
  paidPriceCents: 6900,
  gateAddress: "Portão Sul — Setor de Clubes Sul, Brasília - DF",
  gateLat: -15.8152,
  gateLng: -47.8529,
  walkingMinutes: 1,
  savedSpotNote: "",
  status: "ACTIVE",
  createdAt: new Date().toISOString(),
};

export function WalletDayOfEventPanels({ isLight = false }: { isLight?: boolean }) {
  const [barOrders, setBarOrders] = useState<WalletBarVoucherOrder[]>([]);
  const [parkingPasses, setParkingPasses] = useState<WalletParkingPass[]>([]);
  const [activeBarQr, setActiveBarQr] = useState<{
    orderCode: string;
    itemName: string;
    station: string;
    qty: number;
    token: string;
  } | null>(null);
  const [activeParkingQr, setActiveParkingQr] =
    useState<WalletParkingPass | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const savedBar = loadWalletBarVouchers();
    setBarOrders(savedBar.length > 0 ? savedBar : [DEMO_BAR_VOUCHER]);

    const savedPkg = loadWalletParkingPasses();
    setParkingPasses(savedPkg.length > 0 ? savedPkg : [DEMO_PARKING_PASS]);
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  async function handlePartialRedeem(
    orderId: string,
    pickupCode: string,
    itemId: string,
    itemName: string,
    station: string
  ) {
    const nextOrders = barOrders.map((ord) => {
      if (ord.id !== orderId) return ord;
      const nextItems = ord.items.map((it) => {
        if (it.id !== itemId) return it;
        const remaining = it.qtyPurchased - it.qtyRedeemed;
        if (remaining <= 0) return it;
        return { ...it, qtyRedeemed: it.qtyRedeemed + 1 };
      });
      const allDone = nextItems.every((i) => i.qtyRedeemed >= i.qtyPurchased);
      return {
        ...ord,
        items: nextItems,
        status: (allDone ? "REDEEMED" : "PARTIALLY_REDEEMED") as WalletBarVoucherOrder["status"],
      };
    });

    setBarOrders(nextOrders);
    updateWalletBarVouchers(nextOrders);

    const token = `${pickupCode}-${itemId.slice(-4).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    setActiveBarQr({
      orderCode: pickupCode,
      itemName,
      station,
      qty: 1,
      token,
    });

    fetch("/api/bar-presale", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REDEEM_PARTIAL",
        pickupCode,
        barOrderItemId: itemId,
        qty: 1,
        station,
      }),
    }).catch(() => {});
  }

  function handleTransferBarItem(orderId: string, itemId: string, itemName: string) {
    const friend = window.prompt(
      `Enviar 1 ficha de "${itemName}" para qual amigo do Squad? (nome ou e-mail)`
    );
    if (!friend?.trim()) return;
    const next = barOrders.map((ord) =>
      ord.id !== orderId
        ? ord
        : {
            ...ord,
            items: ord.items.map((it) =>
              it.id === itemId && it.qtyPurchased - it.qtyRedeemed > 0
                ? {
                    ...it,
                    qtyRedeemed: it.qtyRedeemed + 1,
                    transferredTo: friend.trim(),
                  }
                : it
            ),
          }
    );
    setBarOrders(next);
    updateWalletBarVouchers(next);
    notify(`1 ficha de ${itemName} enviada para ${friend.trim()}!`);
  }

  function handleUpdateParkingField(
    passId: string,
    qrCodeToken: string,
    field: "vehiclePlate" | "savedSpotNote",
    value: string
  ) {
    const cleaned =
      field === "vehiclePlate"
        ? value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7)
        : value;
    const next = parkingPasses.map((p) =>
      p.id === passId ? { ...p, [field]: cleaned } : p
    );
    setParkingPasses(next);
    updateWalletParkingPasses(next);

    fetch("/api/parking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: field === "vehiclePlate" ? "UPDATE_PLATE" : "SAVE_SPOT_NOTE",
        qrCodeToken,
        [field]: cleaned,
      }),
    }).catch(() => {});
  }

  return (
    <section className="space-y-8">
      {toast && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-bold flex items-center gap-2 ${
            isLight
              ? "bg-[#b15edb]/12 border-[#b15edb]/40 text-[#5b2180]"
              : "bg-[#b15edb]/15 border-[#ebcb7f]/40 text-[#ebcb7f]"
          }`}
        >
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"}`} />
          {toast}
        </div>
      )}

      {/* A. FICHAS DO BAR ANTECIPADO (RETIRADA PARCIAL ITEM A ITEM) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black flex items-center gap-2">
              <Beer className="w-6 h-6 text-[#b15edb]" />
              Minhas Fichas do Bar Antecipado
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Retire de 1 em 1 gelada no balcão expresso, transfira fichas para o Squad ou converta sobras em Moovs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {barOrders.map((order) => (
            <div
              key={order.id}
              className={`rounded-3xl border p-5 space-y-4 transition-colors ${
                isLight
                  ? "bg-white border-[#b15edb]/30 text-[#141416] shadow-md"
                  : "bg-[#141418] border-[#b15edb]/30 shadow-xl"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        isLight
                          ? "bg-[#b15edb]/15 text-[#6b21a8] border-[#b15edb]/35"
                          : "bg-[#b15edb]/20 text-[#ebcb7f] border-[#b15edb]/35"
                      }`}
                    >
                      {order.pickupCode}
                    </span>
                    {order.savingsCents > 0 && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                          isLight
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        }`}
                      >
                        Economizou {formatBRL(order.savingsCents)}
                      </span>
                    )}
                  </div>
                  <h3 className={`font-black text-base ${isLight ? "text-[#141416]" : "text-white"}`}>
                    {order.eventTitle}
                  </h3>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`text-xs font-black ${isLight ? "text-zinc-700" : "text-zinc-300"}`}>
                    {formatBRL(order.totalCents)}
                  </span>
                  <Link
                    href={`/bar/${order.eventSlug}`}
                    className={`text-[11px] font-bold hover:underline whitespace-nowrap ${
                      isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"
                    }`}
                  >
                    + Mais itens deste bar →
                  </Link>
                </div>
              </div>

              <div className="space-y-2.5">
                {order.items.map((item) => {
                  const remaining = Math.max(
                    0,
                    item.qtyPurchased - item.qtyRedeemed
                  );
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-3.5 space-y-2.5 ${
                        isLight
                          ? "bg-[#FAF9F6] border-[#E7E5E0]"
                          : "bg-[#0A0A0C] border-white/10"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className={`text-xs sm:text-sm font-bold ${isLight ? "text-[#141416]" : "text-white"}`}>
                            {item.itemName}
                          </p>
                          <p className={`text-[11px] ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                            {item.pickupStation} • Retiradas:{" "}
                            <strong className={isLight ? "text-zinc-900" : "text-zinc-200"}>
                              {item.qtyRedeemed}/{item.qtyPurchased}
                            </strong>
                            {item.transferredTo
                              ? ` • 1 enviada p/ ${item.transferredTo}`
                              : ""}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black shrink-0 border ${
                            remaining > 0
                              ? isLight
                                ? "bg-[#b15edb]/15 text-[#6b21a8] border-[#b15edb]/35"
                                : "bg-[#b15edb]/20 text-[#ebcb7f] border-[#b15edb]/35"
                              : isLight
                                ? "bg-zinc-200 text-zinc-600 border-zinc-300"
                                : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          }`}
                        >
                          {remaining > 0
                            ? `${remaining} restante${remaining > 1 ? "s" : ""}`
                            : "Tudo retirado"}
                        </span>
                      </div>

                      {remaining > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handlePartialRedeem(
                                order.id,
                                order.pickupCode,
                                item.id,
                                item.itemName,
                                item.pickupStation
                              )
                            }
                            className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] hover:opacity-90 text-[#0A0A0C] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity"
                          >
                            <QrCode className="w-3.5 h-3.5" /> Retirar 1 Agora
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleTransferBarItem(
                                order.id,
                                item.id,
                                item.itemName
                              )
                            }
                            className={`py-2 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                              isLight
                                ? "bg-zinc-100 hover:bg-zinc-200 border-zinc-300 text-zinc-800"
                                : "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-200"
                            }`}
                          >
                            <Send className={`w-3.5 h-3.5 ${isLight ? "text-[#7e2cb0]" : "text-violet-400"}`} /> Enviar p/ Amigo
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                className={`flex items-center justify-between text-[11px] pt-1 border-t ${
                  isLight ? "text-zinc-600 border-[#E7E5E0]" : "text-zinc-400 border-white/10"
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <Coins className={`w-3.5 h-3.5 ${isLight ? "text-[#7e2cb0]" : "text-[#ebcb7f]"}`} />
                  Sem devolução ou estorno — sobras viram saldo na Wallet (Moovs)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    notify(
                      "Política de sobras: fichas do bar não utilizadas não possuem devolução nem estorno em dinheiro/Pix. O valor é convertido em saldo na sua Wallet (Moovs) para novos eventos e parceiros."
                    )
                  }
                  className={`hover:underline font-bold cursor-pointer ${
                    isLight ? "text-[#7e2cb0]" : "text-violet-400"
                  }`}
                >
                  Política de sobras
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* B. MEU ESTACIONAMENTO OFICIAL (QR CANCELA + WAZE + ONDE ESTACIONEI) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black flex items-center gap-2">
              <Car className="w-6 h-6 text-amber-400" />
              Meu Estacionamento Oficial
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Acesso expresso na cancela, rota Waze direta para o portão e lembrete de onde estacionou.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {parkingPasses.map((pass) => {
            const wazeUrl = `https://waze.com/ul?ll=${pass.gateLat},${pass.gateLng}&navigate=yes`;
            const savings = Math.max(
              0,
              pass.onSitePriceCents - pass.paidPriceCents
            );

            return (
              <div
                key={pass.id}
                className={`rounded-3xl border p-5 space-y-4 transition-colors ${
                  isLight
                    ? "bg-white border-amber-400/50 text-[#141416] shadow-md"
                    : "bg-[#141418] border-amber-400/25 shadow-xl"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                          isLight
                            ? "bg-amber-100 text-amber-900 border-amber-300"
                            : "bg-amber-400/15 text-amber-300 border-amber-400/30"
                        }`}
                      >
                        {pass.qrCodeToken}
                      </span>
                      {savings > 0 && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                            isLight
                              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          }`}
                        >
                          Economizou {formatBRL(savings)}
                        </span>
                      )}
                    </div>
                    <h3 className={`font-black text-base ${isLight ? "text-[#141416]" : "text-white"}`}>
                      {pass.spotLabel}
                    </h3>
                    <p className={`text-xs ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                      {pass.eventTitle}
                    </p>
                  </div>
                  <span className={`text-sm font-black ${isLight ? "text-amber-800" : "text-amber-300"}`}>
                    {formatBRL(pass.paidPriceCents)}
                  </span>
                </div>

                <p className={`text-xs flex items-center gap-1.5 ${isLight ? "text-zinc-700" : "text-zinc-300"}`}>
                  <MapPin className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                  {pass.gateAddress} (~{pass.walkingMinutes} min a pé)
                </p>

                {/* Placa Mercosul + Onde Estacionei */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                  <div className="space-y-1">
                    <label className={`text-[10px] font-bold uppercase ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                      Placa do Veículo (editável)
                    </label>
                    <input
                      type="text"
                      value={pass.vehiclePlate}
                      onChange={(e) =>
                        handleUpdateParkingField(
                          pass.id,
                          pass.qrCodeToken,
                          "vehiclePlate",
                          e.target.value
                        )
                      }
                      placeholder="ABC1D23"
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-mono uppercase tracking-widest outline-none focus:border-amber-500 ${
                        isLight
                          ? "bg-[#FAF9F6] border-[#E7E5E0] text-[#141416]"
                          : "bg-[#0A0A0C] border-white/10 text-white"
                      }`}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className={`text-[10px] font-bold uppercase flex items-center gap-1 ${isLight ? "text-zinc-600" : "text-zinc-400"}`}>
                      <Save className={`w-3 h-3 ${isLight ? "text-[#7e2cb0]" : "text-lime-400"}`} /> Onde estacionei?
                    </label>
                    <input
                      type="text"
                      value={pass.savedSpotNote ?? ""}
                      onChange={(e) =>
                        handleUpdateParkingField(
                          pass.id,
                          pass.qrCodeToken,
                          "savedSpotNote",
                          e.target.value
                        )
                      }
                      placeholder="Ex: Pilar 12 azul, fila A"
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-none focus:border-[#b15edb] ${
                        isLight
                          ? "bg-[#FAF9F6] border-[#E7E5E0] text-[#141416] placeholder:text-zinc-400"
                          : "bg-[#0A0A0C] border-white/10 text-white"
                      }`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveParkingQr(pass)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" /> Abrir QR da Cancela
                  </button>
                  <a
                    href={wazeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`py-2.5 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                      isLight
                        ? "bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-800"
                        : "bg-sky-500/15 hover:bg-sky-500/25 border-sky-400/35 text-sky-300"
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" /> Waze da Cancela
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal QR de Retirada Parcial do Bar */}
      {activeBarQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-[#141418] border border-[#b15edb]/45 p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#b15edb]/20 text-[#ebcb7f]">
                Ficha Expressa (1 unidade)
              </span>
              <button
                type="button"
                onClick={() => setActiveBarQr(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h3 className="font-black text-lg text-white">
                {activeBarQr.qty}x {activeBarQr.itemName}
              </h3>
              <p className="text-xs text-[#ebcb7f] font-bold mt-0.5">
                Retirar em: {activeBarQr.station}
              </p>
            </div>
            <CompactQrSvg token={activeBarQr.token} />
            <p className="font-mono text-xs text-zinc-400">{activeBarQr.token}</p>
            <p className="text-[11px] text-zinc-400">
              Mostre este QR ao bartender. As demais unidades continuam salvas na sua Wallet!
            </p>
          </div>
        </div>
      )}

      {/* Modal QR da Cancela do Estacionamento */}
      {activeParkingQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl bg-[#141418] border border-amber-400/40 p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300">
                <Car className="w-3 h-3" /> Cancela Expressa MOOVA
              </span>
              <button
                type="button"
                onClick={() => setActiveParkingQr(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h3 className="font-black text-lg text-white">
                {activeParkingQr.spotLabel}
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                {activeParkingQr.lotName}
                {activeParkingQr.vehiclePlate
                  ? ` • Placa ${activeParkingQr.vehiclePlate}`
                  : ""}
              </p>
            </div>
            <CompactQrSvg token={activeParkingQr.qrCodeToken} />
            <p className="font-mono text-xs text-amber-300 font-bold">
              {activeParkingQr.qrCodeToken}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
