"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PortariaFaceVerifier } from "@/components/PortariaFaceVerifier";
import { PortariaOperationsExtras } from "@/components/PortariaOperationsExtras";
import {
  createSoftPosCharge,
  SOFTPOS_PROVIDERS,
  type SoftPosChargeResult,
  type SoftPosProvider,
} from "@moova/shared-types";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Beer,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  CloudOff,
  CloudUpload,
  Copy,
  CreditCard,
  Crown,
  Delete,
  Download,
  ExternalLink,
  Filter,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Minus,
  MonitorSmartphone,
  PackageCheck,
  Plus,
  Printer,
  QrCode,
  Radio,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Share,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Wallet,
  Wifi,
  WifiOff,
  X,
  XCircle,
  Zap,
} from "lucide-react";

type ProfileRole = "portaria" | "pdv" | "produtor";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

interface CheckinRecord {
  id: string;
  code: string;
  holderName: string;
  sector: string;
  batch: string;
  status: "liberado" | "vip_meia" | "bloqueado";
  reason: string;
  timestamp: string;
  synced: boolean;
  source: "qr" | "manual" | "lista";
}

interface VipGuest {
  id: string;
  name: string;
  document: string;
  listType: "Lista Amiga" | "VIP Produtor" | "Imprensa" | "Aniversariante";
  sector: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

type PosPaymentMethod =
  | "Tap to Pay (NFC)"
  | "Maquininha Chip (Contingência)"
  | "Pix"
  | "Cartão"
  | "Cashless"
  | "App MOOVA";

interface VoucherOrder {
  code: string;
  type: "BAR" | "MERCH";
  customerName: string;
  items: string[];
  total: number;
  paymentMethod: PosPaymentMethod;
  status: "pendente" | "entregue";
  deliveredAt?: string;
  softPos?: SoftPosChargeResult;
}

interface PosProduct {
  id: string;
  name: string;
  category: "Bebidas" | "Combos" | "Merch";
  price: number;
  tag?: string;
}

interface ComandaMenuItem {
  id: string;
  name: string;
  category: "Bebidas" | "Comidas" | "Combos";
  price: number;
  tag?: string;
}

interface NfcBandTransaction {
  id: string;
  type: "vinculo" | "recarga" | "consumo" | "bloqueio" | "devolucao";
  description: string;
  amount: number;
  timestamp: string;
}

interface NfcBandRecord {
  uid: string;
  customerName: string;
  balance: number;
  status: "ativa" | "bloqueada" | "devolvida";
  linkedAt: string;
  history: NfcBandTransaction[];
}

interface ComandaItem {
  id: string;
  productId: string;
  name: string;
  category: "Bebidas" | "Comidas" | "Combos";
  price: number;
  qty: number;
  sentToKds: boolean;
  addedAt: string;
}

interface ComandaRecord {
  id: string;
  label: string;
  customerName: string;
  nfcUid?: string;
  status: "aberta" | "fechada";
  openedAt: string;
  closedAt?: string;
  items: ComandaItem[];
  splitCount: number;
  lastKdsSentAt?: string;
  paymentMethod?: string;
  softPosResult?: SoftPosChargeResult;
}

interface SoftPosModalSession {
  mode: "pos" | "comanda";
  orderId: string;
  title: string;
  amount: number;
  cardMode: "CONTACTLESS_NFC" | "HARDWARE_CHIP_FALLBACK";
  comandaId?: string;
}

interface ThermalReceiptPayload {
  widthMm: 58 | 80;
  title: string;
  code: string;
  subtitle?: string;
  customerName?: string;
  items: Array<{ label: string; amount?: number }>;
  total: number;
  paymentMethod: string;
  softPos?: SoftPosChargeResult | null;
  splitCount?: number;
  footerNote?: string;
}

interface BatchLot {
  id: string;
  sector: string;
  currentBatch: number;
  maxBatch: number;
  price: number;
  nextPrice: number;
  sold: number;
  capacity: number;
}

interface BuyerRecord {
  id: string;
  name: string;
  email: string;
  ticketCode: string;
  sector: string;
  batch: string;
  amount: number;
  status: "Confirmado" | "Check-in Feito" | "VIP";
}

interface ScanFeedback {
  status: "liberado" | "vip_meia" | "bloqueado";
  title: string;
  subtitle: string;
  holderName: string;
  sector: string;
  code: string;
  timestamp: string;
}

const PIN_TO_ROLE: Record<string, ProfileRole> = {
  "1111": "portaria",
  "2222": "pdv",
  "9999": "produtor",
};

const STORAGE_KEYS = {
  checkins: "moova_pro_checkins_v1",
  vipGuests: "moova_pro_vip_guests_v1",
  vouchers: "moova_pro_vouchers_v1",
  posRevenue: "moova_pro_pos_revenue_v1",
  nfcBands: "moova_pro_nfc_bands_v1",
  comandas: "moova_pro_comandas_v1",
  kdsOrders: "moova_kds_orders_v1",
};

const SECTORS = [
  "Todos os Setores",
  "Pista Premium",
  "Camarote Open Bar",
  "Backstage VIP",
  "Meia-Entrada",
];

const INITIAL_VIP_GUESTS: VipGuest[] = [
  {
    id: "vip-1",
    name: "Camila Duarte",
    document: "***.482.191-**",
    listType: "VIP Produtor",
    sector: "Backstage VIP",
    checkedIn: false,
  },
  {
    id: "vip-2",
    name: "Rafael Nogueira",
    document: "***.719.302-**",
    listType: "Lista Amiga",
    sector: "Pista Premium",
    checkedIn: false,
  },
  {
    id: "vip-3",
    name: "Beatriz Alencar",
    document: "***.904.611-**",
    listType: "Aniversariante",
    sector: "Camarote Open Bar",
    checkedIn: false,
  },
  {
    id: "vip-4",
    name: "Thiago Mendonça",
    document: "***.115.844-**",
    listType: "Imprensa",
    sector: "Backstage VIP",
    checkedIn: true,
    checkedInAt: "21:42",
  },
  {
    id: "vip-5",
    name: "Larissa Vasconcelos",
    document: "***.620.498-**",
    listType: "Lista Amiga",
    sector: "Pista Premium",
    checkedIn: false,
  },
  {
    id: "vip-6",
    name: "Gustavo Peixoto",
    document: "***.338.771-**",
    listType: "VIP Produtor",
    sector: "Camarote Open Bar",
    checkedIn: false,
  },
];

const INITIAL_VOUCHERS: VoucherOrder[] = [
  {
    code: "#BAR-8492",
    type: "BAR",
    customerName: "Lucas Fernandes",
    items: ["2x Gin Tônica Tropical", "1x Água Mineral c/ Gás"],
    total: 74,
    paymentMethod: "App MOOVA",
    status: "pendente",
  },
  {
    code: "#MERCH-4821",
    type: "MERCH",
    customerName: "Mariana Costa",
    items: ["1x Camiseta Oversized MOOVA (M)", "1x Copo Eco + Tirante"],
    total: 149,
    paymentMethod: "App MOOVA",
    status: "pendente",
  },
  {
    code: "#BAR-3109",
    type: "BAR",
    customerName: "Pedro Henrique",
    items: ["1x Balde 6 Long Necks", "2x Energético 250ml"],
    total: 128,
    paymentMethod: "Pix",
    status: "pendente",
  },
  {
    code: "#MERCH-7710",
    type: "MERCH",
    customerName: "Ana Clara Reis",
    items: ["1x Boné MOOVA Sunset", "1x Ecobag Festival"],
    total: 115,
    paymentMethod: "Cartão",
    status: "entregue",
    deliveredAt: "22:08",
  },
];

const POS_PRODUCTS: PosProduct[] = [
  { id: "p1", name: "Gin Tônica Tropical", category: "Bebidas", price: 32, tag: "Mais vendido" },
  { id: "p2", name: "Long Neck Gelada", category: "Bebidas", price: 18 },
  { id: "p3", name: "Água Mineral 500ml", category: "Bebidas", price: 10 },
  { id: "p4", name: "Energético 250ml", category: "Bebidas", price: 22 },
  { id: "p5", name: "Balde 6 Long Necks", category: "Combos", price: 96, tag: "-11%" },
  { id: "p6", name: "Combo Vodka + 4 Energ.", category: "Combos", price: 280, tag: "VIP" },
  { id: "p7", name: "Copo Eco + Tirante", category: "Merch", price: 25 },
  { id: "p8", name: "Camiseta MOOVA Oficial", category: "Merch", price: 129, tag: "Limitada" },
];

const COMANDA_MENU: ComandaMenuItem[] = [
  { id: "cm1", name: "Gin Tônica Tropical", category: "Bebidas", price: 32, tag: "Bar" },
  { id: "cm2", name: "Long Neck Gelada", category: "Bebidas", price: 18 },
  { id: "cm3", name: "Drink Moscow Mule", category: "Bebidas", price: 36, tag: "Bar" },
  { id: "cm4", name: "Água Mineral 500ml", category: "Bebidas", price: 10 },
  { id: "cm5", name: "Smash Burger Artesanal", category: "Comidas", price: 38, tag: "Cozinha" },
  { id: "cm6", name: "Porção Batata Trufada", category: "Comidas", price: 34, tag: "Cozinha" },
  { id: "cm7", name: "Espetinho Gourmet Duo", category: "Comidas", price: 28, tag: "Cozinha" },
  { id: "cm8", name: "Combo Vodka + 4 Energ.", category: "Combos", price: 280, tag: "VIP" },
  { id: "cm9", name: "Balde 6 Long Necks", category: "Combos", price: 96 },
];

const INITIAL_NFC_BANDS: NfcBandRecord[] = [
  {
    uid: "NFC-04A8F29C",
    customerName: "Lucas Fernandes",
    balance: 145,
    status: "ativa",
    linkedAt: "21:10",
    history: [
      {
        id: "tx-1",
        type: "recarga",
        description: "Recarga inicial Caixa Central",
        amount: 200,
        timestamp: "21:10",
      },
      {
        id: "tx-2",
        type: "consumo",
        description: "1x Gin Tônica Tropical + 1x Energético",
        amount: -55,
        timestamp: "21:38",
      },
    ],
  },
  {
    uid: "NFC-9B12E74A",
    customerName: "Mariana Costa",
    balance: 60,
    status: "ativa",
    linkedAt: "21:24",
    history: [
      {
        id: "tx-3",
        type: "recarga",
        description: "Recarga Pix App MOOVA",
        amount: 100,
        timestamp: "21:24",
      },
      {
        id: "tx-4",
        type: "consumo",
        description: "2x Long Neck Gelada + Água",
        amount: -40,
        timestamp: "21:52",
      },
    ],
  },
  {
    uid: "NFC-77C3D10E",
    customerName: "Pedro Henrique",
    balance: 220,
    status: "ativa",
    linkedAt: "21:41",
    history: [
      {
        id: "tx-5",
        type: "recarga",
        description: "Recarga Tap to Pay NFC",
        amount: 220,
        timestamp: "21:41",
      },
    ],
  },
];

const INITIAL_COMANDAS: ComandaRecord[] = [
  {
    id: "cmd-1",
    label: "Mesa 12",
    customerName: "Fernanda Ribeiro",
    status: "aberta",
    openedAt: "21:15",
    splitCount: 2,
    lastKdsSentAt: "21:20",
    items: [
      {
        id: "ci-1",
        productId: "cm1",
        name: "Gin Tônica Tropical",
        category: "Bebidas",
        price: 32,
        qty: 2,
        sentToKds: true,
        addedAt: "21:16",
      },
      {
        id: "ci-2",
        productId: "cm6",
        name: "Porção Batata Trufada",
        category: "Comidas",
        price: 34,
        qty: 1,
        sentToKds: false,
        addedAt: "21:44",
      },
    ],
  },
  {
    id: "cmd-2",
    label: "Camarote 04",
    customerName: "Lucas Fernandes",
    nfcUid: "NFC-04A8F29C",
    status: "aberta",
    openedAt: "21:30",
    splitCount: 4,
    lastKdsSentAt: "21:34",
    items: [
      {
        id: "ci-3",
        productId: "cm8",
        name: "Combo Vodka + 4 Energ.",
        category: "Combos",
        price: 280,
        qty: 1,
        sentToKds: true,
        addedAt: "21:32",
      },
    ],
  },
];

const INITIAL_LOTS: BatchLot[] = [
  {
    id: "lot-1",
    sector: "Pista Premium",
    currentBatch: 2,
    maxBatch: 4,
    price: 110,
    nextPrice: 135,
    sold: 842,
    capacity: 900,
  },
  {
    id: "lot-2",
    sector: "Camarote Open Bar",
    currentBatch: 1,
    maxBatch: 3,
    price: 260,
    nextPrice: 310,
    sold: 318,
    capacity: 350,
  },
  {
    id: "lot-3",
    sector: "Backstage VIP",
    currentBatch: 2,
    maxBatch: 3,
    price: 420,
    nextPrice: 490,
    sold: 134,
    capacity: 150,
  },
];

const INITIAL_BUYERS: BuyerRecord[] = [
  {
    id: "b1",
    name: "Gabriel Martins",
    email: "gabriel.m@email.com",
    ticketCode: "MV-9041",
    sector: "Pista Premium",
    batch: "2º Lote",
    amount: 110,
    status: "Confirmado",
  },
  {
    id: "b2",
    name: "Sofia Carvalho",
    email: "sofia.carvalho@email.com",
    ticketCode: "MV-VIP7",
    sector: "Meia-Entrada",
    batch: "2º Lote",
    amount: 55,
    status: "VIP",
  },
  {
    id: "b3",
    name: "Matheus Oliveira",
    email: "matheus.o@email.com",
    ticketCode: "MV-USED",
    sector: "Camarote Open Bar",
    batch: "1º Lote",
    amount: 260,
    status: "Check-in Feito",
  },
  {
    id: "b4",
    name: "Isabela Rocha",
    email: "isabela.r@email.com",
    ticketCode: "MV-5520",
    sector: "Backstage VIP",
    batch: "2º Lote",
    amount: 420,
    status: "Check-in Feito",
  },
  {
    id: "b5",
    name: "Bruno Teixeira",
    email: "bruno.t@email.com",
    ticketCode: "MV-7194",
    sector: "Pista Premium",
    batch: "2º Lote",
    amount: 110,
    status: "Confirmado",
  },
];

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function nowTimeString(): string {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function playFeedbackTone(status: "liberado" | "vip_meia" | "bloqueado", enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const playBeep = (freq: number, start: number, duration: number, type: OscillatorType) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration + 0.02);
    };

    if (status === "liberado") {
      playBeep(880, 0, 0.11, "sine");
      playBeep(1318, 0.12, 0.16, "sine");
    } else if (status === "vip_meia") {
      playBeep(660, 0, 0.14, "triangle");
      playBeep(660, 0.18, 0.16, "triangle");
    } else {
      playBeep(210, 0, 0.22, "sawtooth");
      playBeep(155, 0.24, 0.28, "sawtooth");
    }

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 700);
  } catch {
    // AudioContext blocked or unsupported
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function printThermalReceipt58or80(payload: ThermalReceiptPayload): void {
  if (typeof window === "undefined") return;
  const widthCss = payload.widthMm === 58 ? "58mm" : "80mm";
  const fontSize = payload.widthMm === 58 ? "11px" : "12px";
  const printWin = window.open("", "_blank", "width=420,height=680");
  if (!printWin) return;

  const dateStr = new Date().toLocaleString("pt-BR");
  const itemsHtml = payload.items
    .map(
      (item) => `
      <div class="row">
        <span>${escapeHtml(item.label)}</span>
        ${typeof item.amount === "number" ? `<span>${escapeHtml(formatBRL(item.amount))}</span>` : ""}
      </div>`
    )
    .join("");

  const softPosHtml = payload.softPos
    ? `
      <div class="divider"></div>
      <div class="section-title">COMPROVANTE SOFTPOS / TEF</div>
      <div class="row"><span>SDK:</span><span>${escapeHtml(payload.softPos.provider)}</span></div>
      <div class="row"><span>Bandeira:</span><span>${escapeHtml(payload.softPos.cardBrand)} •••• ${escapeHtml(payload.softPos.last4)}</span></div>
      <div class="row"><span>NSU:</span><span>${escapeHtml(payload.softPos.nsu)}</span></div>
      <div class="row"><span>Autorização:</span><span>${escapeHtml(payload.softPos.authCode)}</span></div>
      <div class="row"><span>Modo:</span><span>${payload.softPos.cardMode === "CONTACTLESS_NFC" ? "Tap to Pay (NFC)" : "Chip Contingência"}</span></div>
      <div class="row"><span>PIN on Glass:</span><span>${payload.softPos.pinOnGlassUsed ? "VERIFICADO (>= R$ 200)" : "Dispensado (< R$ 200)"}</span></div>
    `
    : "";

  const splitHtml =
    payload.splitCount && payload.splitCount > 1
      ? `<div class="row bold"><span>Divisão (${payload.splitCount}x):</span><span>${escapeHtml(formatBRL(payload.total / payload.splitCount))} / pessoa</span></div>`
      : "";

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>MOOVA Pro · Cupom Térmico ${widthCss}</title>
  <style>
    @page { size: ${widthCss} auto; margin: 0; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 4mm 3mm;
      width: ${widthCss};
      font-family: "Courier New", Courier, monospace;
      font-size: ${fontSize};
      line-height: 1.35;
      color: #000;
      background: #fff;
    }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .brand { font-size: 15px; font-weight: 900; letter-spacing: 1px; }
    .code {
      margin: 6px 0;
      padding: 6px 4px;
      border: 1.5px dashed #000;
      font-size: 16px;
      font-weight: 900;
      text-align: center;
      letter-spacing: 1px;
    }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    .section-title { font-weight: 700; text-align: center; margin-bottom: 4px; }
    .row { display: flex; justify-content: space-between; gap: 6px; margin: 2px 0; }
    .total { font-size: 14px; font-weight: 900; margin-top: 4px; }
    .muted { font-size: 10px; opacity: 0.85; }
  </style>
</head>
<body>
  <div class="center brand">MOOVA PRO · PDV</div>
  <div class="center muted">Sunset Cerrado Festival 2026 · Arena BRB</div>
  <div class="center muted">${escapeHtml(dateStr)} · Bobina ${widthCss}</div>
  <div class="divider"></div>
  <div class="center bold">${escapeHtml(payload.title)}</div>
  ${payload.subtitle ? `<div class="center muted">${escapeHtml(payload.subtitle)}</div>` : ""}
  <div class="code">${escapeHtml(payload.code)}</div>
  ${payload.customerName ? `<div class="row"><span>Cliente:</span><span>${escapeHtml(payload.customerName)}</span></div>` : ""}
  <div class="divider"></div>
  ${itemsHtml}
  <div class="divider"></div>
  <div class="row total"><span>TOTAL</span><span>${escapeHtml(formatBRL(payload.total))}</span></div>
  ${splitHtml}
  <div class="row"><span>Pagamento:</span><span>${escapeHtml(payload.paymentMethod)}</span></div>
  ${softPosHtml}
  <div class="divider"></div>
  <div class="center muted">${escapeHtml(payload.footerNote ?? "Apresente este comprovante no balcão de retirada.")}</div>
  <div class="center muted" style="margin-top:4px;">moovatickets.com.br</div>
  <script>
    window.onload = function() {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`;

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();
}

export default function MoovaProPwaClient() {
  // PWA & Connectivity state
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosInstallModal, setShowIosInstallModal] = useState(false);
  const [swStatus, setSwStatus] = useState<"idle" | "ready" | "error">("idle");
  const [browserOnline, setBrowserOnline] = useState(true);
  const [simulateOffline, setSimulateOffline] = useState(false);
  const isOffline = !browserOnline || simulateOffline;

  // Auth / Profile state
  const [activeRole, setActiveRole] = useState<ProfileRole | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Portaria state
  const [portariaTab, setPortariaTab] = useState<"scanner" | "listas" | "fila">("scanner");
  const [selectedSector, setSelectedSector] = useState<string>("Todos os Setores");
  const [manualCode, setManualCode] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [checkins, setCheckins] = useState<CheckinRecord[]>([]);
  const [vipGuests, setVipGuests] = useState<VipGuest[]>(INITIAL_VIP_GUESTS);
  const [vipSearch, setVipSearch] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const [scanFeedback, setScanFeedback] = useState<ScanFeedback | null>(null);

  // PDV / Bar & Merch state
  const [pdvTab, setPdvTab] = useState<"baixa" | "caixa" | "nfc" | "comandas">("baixa");
  const [vouchers, setVouchers] = useState<VoucherOrder[]>(INITIAL_VOUCHERS);
  const [voucherQuery, setVoucherQuery] = useState("");
  const [voucherAlert, setVoucherAlert] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);
  const [posCategory, setPosCategory] = useState<"Todos" | "Bebidas" | "Combos" | "Merch">("Todos");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<
    "Tap to Pay (NFC)" | "Maquininha Chip (Contingência)" | "Pix" | "Cashless"
  >("Tap to Pay (NFC)");
  const [softPosProvider, setSoftPosProvider] = useState<SoftPosProvider>("STONE_TAP");
  const [softPosSession, setSoftPosSession] = useState<SoftPosModalSession | null>(null);
  const [softPosProcessing, setSoftPosProcessing] = useState(false);
  const [posExtraRevenue, setPosExtraRevenue] = useState(0);
  const [issuedVoucher, setIssuedVoucher] = useState<VoucherOrder | null>(null);

  // PDV: Pulseira / Cartão NFC Cashless state
  const [nfcBands, setNfcBands] = useState<NfcBandRecord[]>(INITIAL_NFC_BANDS);
  const [selectedNfcUid, setSelectedNfcUid] = useState<string>("NFC-04A8F29C");
  const [nfcSearch, setNfcSearch] = useState("");
  const [newNfcUid, setNewNfcUid] = useState("");
  const [newNfcName, setNewNfcName] = useState("");
  const [newNfcInitialBalance, setNewNfcInitialBalance] = useState("50");
  const [nfcCustomDebitAmount, setNfcCustomDebitAmount] = useState("32");
  const [nfcCustomDebitDesc, setNfcCustomDebitDesc] = useState("Consumo Bar NFC");
  const [nfcAlert, setNfcAlert] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  // PDV: Mesas & Comandas (Pós-Pago) state
  const [comandas, setComandas] = useState<ComandaRecord[]>(INITIAL_COMANDAS);
  const [selectedComandaId, setSelectedComandaId] = useState<string>("cmd-1");
  const [newComandaLabel, setNewComandaLabel] = useState("");
  const [newComandaCustomer, setNewComandaCustomer] = useState("");
  const [newComandaNfcUid, setNewComandaNfcUid] = useState("");
  const [comandaMenuCategory, setComandaMenuCategory] = useState<
    "Todos" | "Bebidas" | "Comidas" | "Combos"
  >("Todos");
  const [comandaCloseMethod, setComandaCloseMethod] = useState<
    "Tap to Pay (NFC)" | "Maquininha Chip (Contingência)" | "Pix" | "Pulseira NFC"
  >("Tap to Pay (NFC)");
  const [comandaAlert, setComandaAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Produtor state
  const [lots, setLots] = useState<BatchLot[]>(INITIAL_LOTS);
  const [confirmingLotId, setConfirmingLotId] = useState<string | null>(null);
  const [buyerSearch, setBuyerSearch] = useState("");
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // Register Service Worker & PWA listeners
  useEffect(() => {
    if (typeof window === "undefined") return;

    setBrowserOnline(navigator.onLine);
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const standaloneMatch =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standaloneMatch) setIsInstalled(true);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(() => setSwStatus("ready"))
        .catch(() => setSwStatus("error"));
    }

    // Hydrate offline-first state from localStorage
    try {
      const savedCheckins = localStorage.getItem(STORAGE_KEYS.checkins);
      if (savedCheckins) {
        setCheckins(JSON.parse(savedCheckins) as CheckinRecord[]);
      }
      const savedVip = localStorage.getItem(STORAGE_KEYS.vipGuests);
      if (savedVip) {
        setVipGuests(JSON.parse(savedVip) as VipGuest[]);
      }
      const savedVouchers = localStorage.getItem(STORAGE_KEYS.vouchers);
      if (savedVouchers) {
        setVouchers(JSON.parse(savedVouchers) as VoucherOrder[]);
      }
      const savedPosRev = localStorage.getItem(STORAGE_KEYS.posRevenue);
      if (savedPosRev) {
        setPosExtraRevenue(Number(savedPosRev) || 0);
      }
      const savedNfcBands = localStorage.getItem(STORAGE_KEYS.nfcBands);
      if (savedNfcBands) {
        const parsed = JSON.parse(savedNfcBands) as NfcBandRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNfcBands(parsed);
          setSelectedNfcUid(parsed[0].uid);
        }
      }
      const savedComandas = localStorage.getItem(STORAGE_KEYS.comandas);
      if (savedComandas) {
        const parsed = JSON.parse(savedComandas) as ComandaRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setComandas(parsed);
          setSelectedComandaId(parsed[0].id);
        }
      }
    } catch {
      // Ignore storage parse issues
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  // Persist offline-first data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.checkins, JSON.stringify(checkins));
    } catch {
      // Ignore quota errors
    }
  }, [checkins]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.vipGuests, JSON.stringify(vipGuests));
    } catch {
      // Ignore quota errors
    }
  }, [vipGuests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.vouchers, JSON.stringify(vouchers));
    } catch {
      // Ignore quota errors
    }
  }, [vouchers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.posRevenue, String(posExtraRevenue));
    } catch {
      // Ignore quota errors
    }
  }, [posExtraRevenue]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.nfcBands, JSON.stringify(nfcBands));
    } catch {
      // Ignore quota errors
    }
  }, [nfcBands]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.comandas, JSON.stringify(comandas));
    } catch {
      // Ignore quota errors
    }
  }, [comandas]);

  // Camera cleanup helper
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Câmera não suportada neste navegador. Use a simulação ou código manual.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setCameraError(
        "Permissão de câmera negada ou dispositivo sem câmera traseira. Use os botões de simulação ou digite o código."
      );
      setCameraActive(false);
    }
  }, []);

  // PWA Install click
  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowIosInstallModal(true);
  };

  // PIN keypad logic
  const submitPin = useCallback((code: string) => {
    const matchedRole = PIN_TO_ROLE[code];
    if (matchedRole) {
      setActiveRole(matchedRole);
      setPinInput("");
      setPinError(null);
      playFeedbackTone("liberado", soundEnabled);
    } else {
      setPinError("PIN inválido. Use 1111 (Portaria), 2222 (PDV/Bar) ou 9999 (Produtor).");
      setPinInput("");
      playFeedbackTone("bloqueado", soundEnabled);
    }
  }, [soundEnabled]);

  const handleDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(null);
    if (next.length === 4) {
      window.setTimeout(() => submitPin(next), 120);
    }
  };

  const handleLogout = () => {
    stopCamera();
    setActiveRole(null);
    setPinInput("");
    setPinError(null);
    setScanFeedback(null);
  };

  // Portaria: Check-in processor
  const triggerFeedback = useCallback(
    (feedback: ScanFeedback) => {
      setScanFeedback(feedback);
      playFeedbackTone(feedback.status, soundEnabled);
    },
    [soundEnabled]
  );

  useEffect(() => {
    if (!scanFeedback) return;
    const timer = window.setTimeout(() => setScanFeedback(null), 2800);
    return () => window.clearTimeout(timer);
  }, [scanFeedback]);

  const processTicketCheckin = useCallback(
    (
      rawCode: string,
      preset?: {
        status: "liberado" | "vip_meia" | "bloqueado";
        holderName: string;
        sector: string;
        batch: string;
        reason?: string;
      },
      source: "qr" | "manual" | "lista" = "qr"
    ) => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) return;

      const timestamp = nowTimeString();
      const alreadyUsed = checkins.some(
        (item) => item.code === normalized && item.status !== "bloqueado"
      );

      let status: "liberado" | "vip_meia" | "bloqueado" = preset?.status ?? "liberado";
      let holderName = preset?.holderName ?? "Portador Ingresso MOOVA";
      let sector =
        preset?.sector ??
        (selectedSector === "Todos os Setores" ? "Pista Premium" : selectedSector);
      let batch = preset?.batch ?? "2º Lote";
      let reason = preset?.reason ?? "Ingresso válido e autenticado";

      if (!preset) {
        if (alreadyUsed || normalized.includes("USED") || normalized.includes("BLQ")) {
          status = "bloqueado";
          holderName = alreadyUsed ? "Ingresso Duplicado" : "Matheus Oliveira";
          reason = "BLOQUEADO / JÁ UTILIZADO";
        } else if (normalized.includes("VIP") || normalized.includes("MEIA")) {
          status = "vip_meia";
          holderName = "Sofia Carvalho";
          sector = "Meia-Entrada";
          reason = "Conferir documento oficial com foto / carteirinha";
        } else {
          const buyer = INITIAL_BUYERS.find((b) => b.ticketCode === normalized);
          if (buyer) {
            holderName = buyer.name;
            sector = buyer.sector;
            batch = buyer.batch;
            if (buyer.status === "Check-in Feito") {
              status = "bloqueado";
              reason = "Ingresso já validado anteriormente";
            } else if (buyer.status === "VIP" || buyer.sector === "Meia-Entrada") {
              status = "vip_meia";
              reason = "VIP / Meia-Entrada — Conferir documento";
            }
          }
        }
      } else if (alreadyUsed && preset.status !== "bloqueado") {
        status = "bloqueado";
        reason = "Código já utilizado nesta portaria";
      }

      const record: CheckinRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        code: normalized,
        holderName,
        sector,
        batch,
        status,
        reason,
        timestamp,
        synced: !isOffline,
        source,
      };

      setCheckins((prev) => [record, ...prev]);

      const titleMap: Record<CheckinRecord["status"], string> = {
        liberado: "LIBERADO",
        vip_meia: "VIP / MEIA-ENTRADA",
        bloqueado: "BLOQUEADO / JÁ UTILIZADO",
      };

      const subtitleMap: Record<CheckinRecord["status"], string> = {
        liberado: "Acesso autorizado — Catraca livre",
        vip_meia: "Conferir Documento Oficial / Carteirinha",
        bloqueado: reason,
      };

      triggerFeedback({
        status,
        title: titleMap[status],
        subtitle: subtitleMap[status],
        holderName,
        sector: `${sector} · ${batch}`,
        code: normalized,
        timestamp,
      });
    },
    [checkins, isOffline, selectedSector, triggerFeedback]
  );

  const handleSimulateScan = (kind: "liberado" | "vip_meia" | "bloqueado") => {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    if (kind === "liberado") {
      processTicketCheckin(
        `MV-${suffix}`,
        {
          status: "liberado",
          holderName: "Fernanda Ribeiro",
          sector: selectedSector === "Todos os Setores" ? "Pista Premium" : selectedSector,
          batch: "2º Lote",
        },
        "qr"
      );
    } else if (kind === "vip_meia") {
      processTicketCheckin(
        `MV-VIP-${suffix}`,
        {
          status: "vip_meia",
          holderName: "Eduardo Nascimento",
          sector: "Meia-Entrada / Estudante",
          batch: "2º Lote",
          reason: "Conferir carteirinha estudantil ou documento VIP",
        },
        "qr"
      );
    } else {
      processTicketCheckin(
        "MV-USED-0921",
        {
          status: "bloqueado",
          holderName: "Matheus Oliveira",
          sector: "Camarote Open Bar",
          batch: "1º Lote",
          reason: "Ingresso já validado às 21:18 no Portão B",
        },
        "qr"
      );
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    processTicketCheckin(manualCode, undefined, "manual");
    setManualCode("");
  };

  const handleVipCheckin = (guest: VipGuest) => {
    if (guest.checkedIn) {
      triggerFeedback({
        status: "bloqueado",
        title: "BLOQUEADO / JÁ UTILIZADO",
        subtitle: `Check-in já realizado às ${guest.checkedInAt ?? "agora"}`,
        holderName: guest.name,
        sector: `${guest.listType} · ${guest.sector}`,
        code: guest.id.toUpperCase(),
        timestamp: nowTimeString(),
      });
      return;
    }

    const time = nowTimeString().slice(0, 5);
    setVipGuests((prev) =>
      prev.map((g) => (g.id === guest.id ? { ...g, checkedIn: true, checkedInAt: time } : g))
    );
    processTicketCheckin(
      `LISTA-${guest.id.toUpperCase()}`,
      {
        status: guest.listType === "VIP Produtor" ? "vip_meia" : "liberado",
        holderName: guest.name,
        sector: guest.sector,
        batch: guest.listType,
        reason:
          guest.listType === "VIP Produtor"
            ? "VIP Produtor — Conferir documento na entrada"
            : `${guest.listType} liberada`,
      },
      "lista"
    );
  };

  const pendingSyncCount = useMemo(
    () => checkins.filter((c) => !c.synced).length,
    [checkins]
  );

  const handleSyncOfflineQueue = () => {
    if (isOffline) {
      setSyncBanner("Dispositivo offline. Desative o modo offline ou reconecte-se para sincronizar.");
      return;
    }
    setSyncing(true);
    setSyncBanner(null);
    window.setTimeout(() => {
      setCheckins((prev) => prev.map((item) => ({ ...item, synced: true })));
      setSyncing(false);
      setSyncBanner("Todos os check-ins locais foram sincronizados com o servidor MOOVA!");
      playFeedbackTone("liberado", soundEnabled);
    }, 750);
  };

  // PDV: Voucher redemption
  const normalizedVoucherQuery = voucherQuery.trim().toUpperCase();
  const matchedVoucher = useMemo(() => {
    if (!normalizedVoucherQuery) return null;
    const withHash = normalizedVoucherQuery.startsWith("#")
      ? normalizedVoucherQuery
      : `#${normalizedVoucherQuery}`;
    return (
      vouchers.find((v) => v.code.toUpperCase() === withHash) ??
      vouchers.find((v) => v.code.toUpperCase().includes(normalizedVoucherQuery)) ??
      null
    );
  }, [normalizedVoucherQuery, vouchers]);

  const handleDeliverVoucher = (code: string) => {
    const target = vouchers.find((v) => v.code === code);
    if (!target) return;
    if (target.status === "entregue") {
      setVoucherAlert({
        type: "error",
        message: `BLOQUEADO: Ficha ${target.code} já foi entregue às ${target.deliveredAt ?? "anteriormente"}. Reutilização bloqueada.`,
      });
      playFeedbackTone("bloqueado", soundEnabled);
      return;
    }
    const time = nowTimeString().slice(0, 5);
    setVouchers((prev) =>
      prev.map((v) => (v.code === code ? { ...v, status: "entregue", deliveredAt: time } : v))
    );
    setVoucherAlert({
      type: "success",
      message: `Baixa confirmada! Ficha ${code} (${target.customerName}) marcada como ENTREGUE às ${time}.`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  // PDV: Smart POS Cart
  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = POS_PRODUCTS.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter((entry): entry is { product: PosProduct; qty: number } => entry !== null);
  }, [cart]);

  const cartTotal = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [cartEntries]
  );

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const finalizePosOrder = (softPosResult?: SoftPosChargeResult) => {
    if (cartEntries.length === 0) return;
    const hasMerchOnly = cartEntries.every((e) => e.product.category === "Merch");
    const prefix = hasMerchOnly ? "MERCH" : "BAR";
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newOrder: VoucherOrder = {
      code: `#${prefix}-${randomNum}`,
      type: prefix,
      customerName: "Venda Balcão Smart POS",
      items: cartEntries.map((e) => `${e.qty}x ${e.product.name}`),
      total: cartTotal,
      paymentMethod,
      status: "pendente",
      softPos: softPosResult,
    };
    setVouchers((prev) => [newOrder, ...prev]);
    setPosExtraRevenue((prev) => prev + cartTotal);
    setCart({});
    setIssuedVoucher(newOrder);
    playFeedbackTone("liberado", soundEnabled);
  };

  const handleCheckoutPos = () => {
    if (cartEntries.length === 0) return;
    if (
      paymentMethod === "Tap to Pay (NFC)" ||
      paymentMethod === "Maquininha Chip (Contingência)"
    ) {
      setSoftPosSession({
        mode: "pos",
        orderId: `POS-${Date.now()}`,
        title: "Venda Balcão Smart POS",
        amount: cartTotal,
        cardMode:
          paymentMethod === "Tap to Pay (NFC)" ? "CONTACTLESS_NFC" : "HARDWARE_CHIP_FALLBACK",
      });
      return;
    }
    finalizePosOrder();
  };

  const handleConfirmSoftPosTap = () => {
    if (!softPosSession || softPosProcessing) return;
    setSoftPosProcessing(true);
    const currentSession = softPosSession;

    window.setTimeout(() => {
      const result = createSoftPosCharge({
        provider: softPosProvider,
        orderId: currentSession.orderId,
        amountCents: Math.round(currentSession.amount * 100),
        cardMode: currentSession.cardMode,
        paymentType: "CREDIT",
      });

      setSoftPosProcessing(false);
      setSoftPosSession(null);

      if (currentSession.mode === "pos") {
        finalizePosOrder(result);
      } else if (currentSession.mode === "comanda" && currentSession.comandaId) {
        const closedTime = nowTimeString().slice(0, 5);
        setComandas((prev) =>
          prev.map((c) =>
            c.id === currentSession.comandaId
              ? {
                  ...c,
                  status: "fechada",
                  closedAt: closedTime,
                  paymentMethod:
                    currentSession.cardMode === "CONTACTLESS_NFC"
                      ? `Tap to Pay NFC (${result.cardBrand})`
                      : `Maquininha Chip (${result.cardBrand})`,
                  softPosResult: result,
                }
              : c
          )
        );
        setPosExtraRevenue((prev) => prev + currentSession.amount);
        setComandaAlert({
          type: "success",
          message: `Conta fechada via SoftPOS! NSU ${result.nsu} · ${result.cardBrand} •••• ${result.last4} · Auth ${result.authCode}`,
        });
        playFeedbackTone("liberado", soundEnabled);
      }
    }, 550);
  };

  // PDV: Pulseira / Cartão NFC handlers
  const selectedNfcBand = useMemo(
    () => nfcBands.find((b) => b.uid === selectedNfcUid) ?? nfcBands[0] ?? null,
    [nfcBands, selectedNfcUid]
  );

  const filteredNfcBands = useMemo(() => {
    const q = nfcSearch.trim().toLowerCase();
    if (!q) return nfcBands;
    return nfcBands.filter(
      (b) => b.uid.toLowerCase().includes(q) || b.customerName.toLowerCase().includes(q)
    );
  }, [nfcBands, nfcSearch]);

  const handleSimulateNfcUidRead = () => {
    const hex = Math.floor(0x10000000 + Math.random() * 0xefffffff)
      .toString(16)
      .toUpperCase();
    setNewNfcUid(`NFC-${hex}`);
  };

  const handleLinkNfcBand = (e: React.FormEvent) => {
    e.preventDefault();
    const uid = newNfcUid.trim().toUpperCase();
    const name = newNfcName.trim();
    const initialBal = Math.max(0, Number(newNfcInitialBalance) || 0);
    if (!uid || !name) {
      setNfcAlert({ type: "error", message: "Informe o UID físico da pulseira e o nome do cliente." });
      return;
    }
    if (nfcBands.some((b) => b.uid.toUpperCase() === uid)) {
      setSelectedNfcUid(uid);
      setNfcAlert({ type: "error", message: `Pulseira ${uid} já está vinculada. Selecionada para consulta.` });
      return;
    }
    const time = nowTimeString().slice(0, 5);
    const created: NfcBandRecord = {
      uid,
      customerName: name,
      balance: initialBal,
      status: "ativa",
      linkedAt: time,
      history: [
        {
          id: `tx-${Date.now()}`,
          type: "vinculo",
          description: initialBal > 0 ? `Vínculo NFC + recarga inicial` : "Vínculo NFC realizado",
          amount: initialBal,
          timestamp: time,
        },
      ],
    };
    setNfcBands((prev) => [created, ...prev]);
    setSelectedNfcUid(uid);
    if (initialBal > 0) setPosExtraRevenue((prev) => prev + initialBal);
    setNewNfcUid("");
    setNewNfcName("");
    setNfcAlert({
      type: "success",
      message: `Pulseira ${uid} vinculada a ${name} com saldo ${formatBRL(initialBal)}.`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  const handleNfcTopUp = (uid: string, amount: number) => {
    const target = nfcBands.find((b) => b.uid === uid);
    if (!target) return;
    if (target.status !== "ativa") {
      setNfcAlert({
        type: "error",
        message: `Pulseira ${uid} está ${target.status.toUpperCase()}. Reative antes de recarregar.`,
      });
      playFeedbackTone("bloqueado", soundEnabled);
      return;
    }
    const time = nowTimeString().slice(0, 5);
    setNfcBands((prev) =>
      prev.map((b) =>
        b.uid === uid
          ? {
              ...b,
              balance: b.balance + amount,
              history: [
                {
                  id: `tx-${Date.now()}`,
                  type: "recarga",
                  description: `Recarga rápida PDV (+${formatBRL(amount)})`,
                  amount,
                  timestamp: time,
                },
                ...b.history,
              ],
            }
          : b
      )
    );
    setPosExtraRevenue((prev) => prev + amount);
    setNfcAlert({
      type: "success",
      message: `Recarga de ${formatBRL(amount)} creditada na pulseira ${uid} (${target.customerName}).`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  const handleNfcDebit = (uid: string, amount: number, description: string) => {
    const target = nfcBands.find((b) => b.uid === uid);
    if (!target || amount <= 0) return;
    if (target.status !== "ativa") {
      setNfcAlert({
        type: "error",
        message: `Débito negado: pulseira ${uid} está ${target.status.toUpperCase()}.`,
      });
      playFeedbackTone("bloqueado", soundEnabled);
      return;
    }
    if (target.balance < amount) {
      setNfcAlert({
        type: "error",
        message: `Saldo insuficiente na pulseira ${uid} (${formatBRL(target.balance)} disponíveis). Faça uma recarga.`,
      });
      playFeedbackTone("bloqueado", soundEnabled);
      return;
    }
    const time = nowTimeString().slice(0, 5);
    setNfcBands((prev) =>
      prev.map((b) =>
        b.uid === uid
          ? {
              ...b,
              balance: b.balance - amount,
              history: [
                {
                  id: `tx-${Date.now()}`,
                  type: "consumo",
                  description,
                  amount: -amount,
                  timestamp: time,
                },
                ...b.history,
              ],
            }
          : b
      )
    );
    setNfcAlert({
      type: "success",
      message: `Débito por aproximação aprovado: -${formatBRL(amount)} (${description}) em ${uid}.`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  const handleToggleBlockNfc = (uid: string) => {
    const target = nfcBands.find((b) => b.uid === uid);
    if (!target || target.status === "devolvida") return;
    const nextStatus: NfcBandRecord["status"] =
      target.status === "ativa" ? "bloqueada" : "ativa";
    const time = nowTimeString().slice(0, 5);
    setNfcBands((prev) =>
      prev.map((b) =>
        b.uid === uid
          ? {
              ...b,
              status: nextStatus,
              history: [
                {
                  id: `tx-${Date.now()}`,
                  type: "bloqueio",
                  description:
                    nextStatus === "bloqueada"
                      ? "Pulseira bloqueada por segurança"
                      : "Pulseira reativada no PDV",
                  amount: 0,
                  timestamp: time,
                },
                ...b.history,
              ],
            }
          : b
      )
    );
    setNfcAlert({
      type: nextStatus === "bloqueada" ? "error" : "success",
      message:
        nextStatus === "bloqueada"
          ? `Pulseira ${uid} bloqueada com sucesso. Novos débitos impedidos.`
          : `Pulseira ${uid} reativada e pronta para uso.`,
    });
    playFeedbackTone(nextStatus === "bloqueada" ? "vip_meia" : "liberado", soundEnabled);
  };

  const handleReturnNfcBand = (uid: string) => {
    const target = nfcBands.find((b) => b.uid === uid);
    if (!target || target.status === "devolvida") return;
    const refunded = target.balance;
    const time = nowTimeString().slice(0, 5);
    setNfcBands((prev) =>
      prev.map((b) =>
        b.uid === uid
          ? {
              ...b,
              balance: 0,
              status: "devolvida",
              history: [
                {
                  id: `tx-${Date.now()}`,
                  type: "devolucao",
                  description: `Pulseira devolvida (estorno ${formatBRL(refunded)})`,
                  amount: -refunded,
                  timestamp: time,
                },
                ...b.history,
              ],
            }
          : b
      )
    );
    setNfcAlert({
      type: "success",
      message: `Pulseira ${uid} devolvida! Saldo residual de ${formatBRL(refunded)} zerado para estorno.`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  // PDV: Mesas & Comandas handlers
  const selectedComanda = useMemo(
    () => comandas.find((c) => c.id === selectedComandaId) ?? comandas[0] ?? null,
    [comandas, selectedComandaId]
  );

  const selectedComandaTotal = useMemo(() => {
    if (!selectedComanda) return 0;
    return selectedComanda.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [selectedComanda]);

  const filteredComandaMenu = useMemo(() => {
    if (comandaMenuCategory === "Todos") return COMANDA_MENU;
    return COMANDA_MENU.filter((m) => m.category === comandaMenuCategory);
  }, [comandaMenuCategory]);

  const handleOpenComanda = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newComandaLabel.trim();
    const customer = newComandaCustomer.trim() || "Cliente Mesa";
    if (!label) {
      setComandaAlert({
        type: "error",
        message: "Informe o nome da mesa ou comanda (ex: Mesa 12, Camarote 04).",
      });
      return;
    }
    const created: ComandaRecord = {
      id: `cmd-${Date.now()}`,
      label,
      customerName: customer,
      nfcUid: newComandaNfcUid.trim().toUpperCase() || undefined,
      status: "aberta",
      openedAt: nowTimeString().slice(0, 5),
      items: [],
      splitCount: 1,
    };
    setComandas((prev) => [created, ...prev]);
    setSelectedComandaId(created.id);
    setNewComandaLabel("");
    setNewComandaCustomer("");
    setNewComandaNfcUid("");
    setComandaAlert({
      type: "success",
      message: `Comanda ${created.label} aberta para ${created.customerName}.`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  const handleAddComandaItem = (comandaId: string, menuItem: ComandaMenuItem) => {
    const target = comandas.find((c) => c.id === comandaId);
    if (!target || target.status !== "aberta") return;
    const time = nowTimeString().slice(0, 5);
    setComandas((prev) =>
      prev.map((c) => {
        if (c.id !== comandaId) return c;
        const existingPending = c.items.find(
          (i) => i.productId === menuItem.id && !i.sentToKds
        );
        if (existingPending) {
          return {
            ...c,
            items: c.items.map((i) =>
              i.id === existingPending.id ? { ...i, qty: i.qty + 1 } : i
            ),
          };
        }
        return {
          ...c,
          items: [
            ...c.items,
            {
              id: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              productId: menuItem.id,
              name: menuItem.name,
              category: menuItem.category,
              price: menuItem.price,
              qty: 1,
              sentToKds: false,
              addedAt: time,
            },
          ],
        };
      })
    );
  };

  const handleUpdateComandaItemQty = (comandaId: string, itemId: string, delta: number) => {
    setComandas((prev) =>
      prev.map((c) => {
        if (c.id !== comandaId || c.status !== "aberta") return c;
        const updatedItems = c.items
          .map((i) => (i.id === itemId ? { ...i, qty: i.qty + delta } : i))
          .filter((i) => i.qty > 0);
        return { ...c, items: updatedItems };
      })
    );
  };

  const handleSendComandaToKds = (comanda: ComandaRecord) => {
    const unsent = comanda.items.filter((i) => !i.sentToKds);
    if (unsent.length === 0) {
      setComandaAlert({
        type: "error",
        message: "Todos os itens desta comanda já foram enviados para o KDS Cozinha/Bar.",
      });
      return;
    }

    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const kdsCode = `#KDS-${orderNum}`;
    const hasFood = unsent.some((i) => i.category === "Comidas");
    const hasDrink = unsent.some((i) => i.category === "Bebidas" || i.category === "Combos");
    const station = hasFood && hasDrink ? "COZINHA_BAR" : hasFood ? "COZINHA" : "BAR";
    const time = nowTimeString().slice(0, 5);

    const kdsOrderPayload = {
      id: `kds-${Date.now()}`,
      code: kdsCode,
      orderCode: kdsCode,
      source: "COMANDA_PDV",
      tableName: comanda.label,
      customerName: comanda.customerName,
      station,
      status: "PENDENTE",
      items: unsent.map((i) => ({
        name: i.name,
        qty: i.qty,
        category: i.category,
        price: i.price,
      })),
      total: unsent.reduce((s, i) => s + i.price * i.qty, 0),
      createdAt: new Date().toISOString(),
      timeLabel: time,
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.kdsOrders);
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      const nextList = Array.isArray(existing)
        ? [kdsOrderPayload, ...existing]
        : [kdsOrderPayload];
      localStorage.setItem(STORAGE_KEYS.kdsOrders, JSON.stringify(nextList));
    } catch {
      // Ignore storage error
    }

    setComandas((prev) =>
      prev.map((c) =>
        c.id === comanda.id
          ? {
              ...c,
              lastKdsSentAt: time,
              items: c.items.map((i) => ({ ...i, sentToKds: true })),
            }
          : c
      )
    );
    setComandaAlert({
      type: "success",
      message: `Pedido ${kdsCode} (${comanda.label}) enviado para o KDS Cozinha/Bar às ${time}!`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  const handleUpdateComandaSplit = (comandaId: string, delta: number) => {
    setComandas((prev) =>
      prev.map((c) =>
        c.id === comandaId
          ? { ...c, splitCount: Math.max(1, Math.min(12, c.splitCount + delta)) }
          : c
      )
    );
  };

  const handleCloseComanda = (comanda: ComandaRecord) => {
    if (comanda.status !== "aberta") return;
    const total = comanda.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    if (total <= 0) {
      setComandaAlert({
        type: "error",
        message: "Adicione ao menos 1 item antes de fechar a comanda.",
      });
      return;
    }

    if (
      comandaCloseMethod === "Tap to Pay (NFC)" ||
      comandaCloseMethod === "Maquininha Chip (Contingência)"
    ) {
      setSoftPosSession({
        mode: "comanda",
        comandaId: comanda.id,
        orderId: `CMD-${comanda.id.slice(-4)}-${Date.now()}`,
        title: `Fechamento ${comanda.label} (${comanda.customerName})`,
        amount: total,
        cardMode:
          comandaCloseMethod === "Tap to Pay (NFC)"
            ? "CONTACTLESS_NFC"
            : "HARDWARE_CHIP_FALLBACK",
      });
      return;
    }

    if (comandaCloseMethod === "Pulseira NFC") {
      if (!comanda.nfcUid) {
        setComandaAlert({
          type: "error",
          message: "Esta comanda não possui pulseira NFC vinculada. Selecione Tap to Pay ou Pix.",
        });
        return;
      }
      const band = nfcBands.find((b) => b.uid === comanda.nfcUid);
      if (!band || band.status !== "ativa" || band.balance < total) {
        setComandaAlert({
          type: "error",
          message: `Saldo insuficiente ou pulseira ${comanda.nfcUid} inativa. Saldo atual: ${formatBRL(band?.balance ?? 0)}.`,
        });
        playFeedbackTone("bloqueado", soundEnabled);
        return;
      }
      handleNfcDebit(band.uid, total, `Fechamento ${comanda.label}`);
    }

    const closedTime = nowTimeString().slice(0, 5);
    setComandas((prev) =>
      prev.map((c) =>
        c.id === comanda.id
          ? {
              ...c,
              status: "fechada",
              closedAt: closedTime,
              paymentMethod: comandaCloseMethod,
            }
          : c
      )
    );
    if (comandaCloseMethod !== "Pulseira NFC") {
      setPosExtraRevenue((prev) => prev + total);
    }
    setComandaAlert({
      type: "success",
      message: `Conta ${comanda.label} fechada via ${comandaCloseMethod} (${formatBRL(total)})!`,
    });
    playFeedbackTone("liberado", soundEnabled);
  };

  const handlePrintComandaThermal = (comanda: ComandaRecord, widthMm: 58 | 80) => {
    const total = comanda.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    printThermalReceipt58or80({
      widthMm,
      title: `CONTA PÓS-PAGA · ${comanda.label.toUpperCase()}`,
      subtitle: comanda.nfcUid ? `Pulseira NFC: ${comanda.nfcUid}` : "Fechamento de Mesa / Comanda",
      code: comanda.label.toUpperCase(),
      customerName: comanda.customerName,
      items: comanda.items.map((i) => ({
        label: `${i.qty}x ${i.name}`,
        amount: i.price * i.qty,
      })),
      total,
      paymentMethod: comanda.paymentMethod ?? comandaCloseMethod,
      softPos: comanda.softPosResult,
      splitCount: comanda.splitCount,
      footerNote:
        comanda.status === "fechada"
          ? `Conta encerrada às ${comanda.closedAt ?? nowTimeString().slice(0, 5)}. Obrigado!`
          : "Conferência de conta aberta — Não vale como documento fiscal.",
    });
  };

  // Produtor metrics & batch advance
  const baseTicketRevenue = 184620;
  const baseBarMerchRevenue = 42890 + posExtraRevenue;
  const totalRevenue = baseTicketRevenue + baseBarMerchRevenue;
  const platformFeeAmount = Math.round(totalRevenue * 0.08);
  const producerNetAmount = totalRevenue - platformFeeAmount;
  const liveCheckinsTotal =
    1148 + checkins.filter((c) => c.status !== "bloqueado").length;
  const totalCapacity = 1400;

  const handleAdvanceLot = (lotId: string) => {
    setLots((prev) =>
      prev.map((lot) => {
        if (lot.id !== lotId || lot.currentBatch >= lot.maxBatch) return lot;
        return {
          ...lot,
          currentBatch: lot.currentBatch + 1,
          price: lot.nextPrice,
          nextPrice: Math.round(lot.nextPrice * 1.18),
        };
      })
    );
    setConfirmingLotId(null);
    playFeedbackTone("liberado", soundEnabled);
  };

  const getWhatsAppStaffMessage = () => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://moovatickets.com.br";
    return [
      "🎟️ *MOOVA Pro — Link Oficial da Equipe*",
      "Evento: Sunset Cerrado Festival 2026",
      `Acesse pelo celular (funciona Offline): ${origin}/portaria`,
      "",
      "🔐 *PINs de Acesso:*",
      "• Portaria / Check-in (Staff): *1111*",
      "• PDV / Bar Digital & Merch: *2222*",
      "",
      "Dica: Toque em 'Instalar App na Tela Inicial' para usar em tela cheia.",
    ].join("\n");
  };

  const handleShareWhatsApp = () => {
    const text = getWhatsAppStaffMessage();
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(getWhatsAppStaffMessage());
      setCopiedWhatsApp(true);
      window.setTimeout(() => setCopiedWhatsApp(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const filteredVipGuests = useMemo(() => {
    const q = vipSearch.trim().toLowerCase();
    return vipGuests.filter((g) => {
      const matchesSector =
        selectedSector === "Todos os Setores" || g.sector === selectedSector;
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.listType.toLowerCase().includes(q) ||
        g.sector.toLowerCase().includes(q);
      return matchesSector && matchesQuery;
    });
  }, [vipGuests, vipSearch, selectedSector]);

  const filteredBuyers = useMemo(() => {
    const q = buyerSearch.trim().toLowerCase();
    if (!q) return INITIAL_BUYERS;
    return INITIAL_BUYERS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.ticketCode.toLowerCase().includes(q) ||
        b.sector.toLowerCase().includes(q)
    );
  }, [buyerSearch]);

  const filteredPosProducts = useMemo(() => {
    if (posCategory === "Todos") return POS_PRODUCTS;
    return POS_PRODUCTS.filter((p) => p.category === posCategory);
  }, [posCategory]);

  const roleMeta: Record<
    ProfileRole,
    { label: string; badgeClass: string; icon: React.ReactNode }
  > = {
    portaria: {
      label: "Portaria / Staff",
      badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
      icon: <QrCode className="w-3.5 h-3.5" />,
    },
    pdv: {
      label: "PDV / Bar & Merch",
      badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/40",
      icon: <Beer className="w-3.5 h-3.5" />,
    },
    produtor: {
      label: "Produtor / Admin",
      badgeClass: "bg-violet-500/15 text-violet-300 border-violet-500/40",
      icon: <Crown className="w-3.5 h-3.5" />,
    },
  };

  return (
    <div className="min-h-screen bg-[#090A0F] text-slate-100 selection:bg-violet-500/40 pb-20">
      {/* FULL-SCREEN AUDIO-VISUAL FEEDBACK OVERLAY (PORTARIA) */}
      {scanFeedback && (
        <button
          type="button"
          onClick={() => setScanFeedback(null)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center transition-all animate-in fade-in duration-150 ${
            scanFeedback.status === "liberado"
              ? "bg-emerald-600 text-white"
              : scanFeedback.status === "vip_meia"
                ? "bg-amber-400 text-slate-950"
                : "bg-rose-600 text-white"
          }`}
          aria-live="assertive"
        >
          <div className="mb-6 rounded-full bg-black/20 p-6">
            {scanFeedback.status === "liberado" && (
              <CheckCircle2 className="w-24 h-24 stroke-[2.2]" />
            )}
            {scanFeedback.status === "vip_meia" && (
              <AlertTriangle className="w-24 h-24 stroke-[2.2]" />
            )}
            {scanFeedback.status === "bloqueado" && (
              <XCircle className="w-24 h-24 stroke-[2.2]" />
            )}
          </div>
          <p className="text-4xl sm:text-5xl font-black tracking-tight uppercase">
            {scanFeedback.title}
          </p>
          <p className="mt-3 text-lg sm:text-xl font-bold opacity-95 max-w-md">
            {scanFeedback.subtitle}
          </p>
          <div className="mt-8 w-full max-w-sm rounded-2xl bg-black/20 p-4 backdrop-blur-sm text-left space-y-1">
            <p className="text-xs uppercase tracking-wider opacity-80">Portador</p>
            <p className="text-xl font-extrabold">{scanFeedback.holderName}</p>
            <p className="text-sm font-semibold opacity-90">{scanFeedback.sector}</p>
            <div className="pt-2 flex items-center justify-between text-xs font-mono opacity-85 border-t border-white/20">
              <span>{scanFeedback.code}</span>
              <span>{scanFeedback.timestamp}</span>
            </div>
          </div>
          <span className="mt-8 text-xs font-bold uppercase tracking-widest opacity-80">
            Toque em qualquer lugar para continuar
          </span>
        </button>
      )}

      {/* IOS / MANUAL PWA INSTALL MODAL */}
      {showIosInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#12141E] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Instalar MOOVA Pro (PWA)</h2>
                  <p className="text-xs text-slate-400">
                    Acesso instantâneo em tela cheia e modo offline
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosInstallModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Fechar instruções"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-300">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="font-bold text-white flex items-center gap-2">
                  <Share className="w-4 h-4 text-violet-400" />
                  No iPhone / iPad (iOS Safari)
                </p>
                <ol className="mt-2 list-decimal list-inside space-y-1.5 text-xs text-slate-300">
                  <li>
                    Toque no botão <strong className="text-white">Compartilhar</strong> (ícone de
                    quadrado com seta para cima) na barra inferior.
                  </li>
                  <li>
                    Role para baixo e toque em{" "}
                    <strong className="text-white">Adicionar à Tela de Início</strong>.
                  </li>
                  <li>
                    Confirme em <strong className="text-white">Adicionar</strong> no canto superior
                    direito.
                  </li>
                </ol>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <p className="font-bold text-white flex items-center gap-2">
                  <Download className="w-4 h-4 text-emerald-400" />
                  No Android (Chrome / Edge)
                </p>
                <p className="mt-1.5 text-xs text-slate-300">
                  Toque no menu <strong className="text-white">⋮</strong> no canto superior direito
                  e selecione <strong className="text-white">Instalar aplicativo</strong> ou{" "}
                  <strong className="text-white">Adicionar à tela inicial</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIosInstallModal(false)}
              className="mt-5 w-full rounded-xl bg-violet-600 py-3 text-sm font-bold text-white hover:bg-violet-500 transition-colors"
            >
              Entendi
            </button>
          </div>
        </div>
      )}

      {/* SOFTPOS TAP TO PAY (NFC) / CHIP CONTINGÊNCIA MODAL */}
      {softPosSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-violet-500/40 bg-[#12141E] p-6 text-center shadow-2xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 font-bold text-violet-200">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                {SOFTPOS_PROVIDERS.find((p) => p.id === softPosProvider)?.name ?? "SoftPOS"}
              </span>
              <button
                type="button"
                disabled={softPosProcessing}
                onClick={() => setSoftPosSession(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
                aria-label="Cancelar cobrança SoftPOS"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Animated NFC Antenna Waves */}
            <div className="relative mx-auto my-6 flex h-32 w-32 items-center justify-center">
              <span className="absolute h-32 w-32 rounded-full border-2 border-violet-500/30 animate-ping" />
              <span className="absolute h-24 w-24 rounded-full border-2 border-cyan-400/50 animate-pulse" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/40">
                {softPosSession.cardMode === "CONTACTLESS_NFC" ? (
                  <Smartphone className="w-8 h-8" />
                ) : (
                  <CreditCard className="w-8 h-8" />
                )}
              </div>
            </div>

            <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              {softPosSession.cardMode === "CONTACTLESS_NFC"
                ? "Tap to Pay · NFC Ativo"
                : "Maquininha Chip · Contingência"}
            </p>
            <h3 className="mt-1.5 text-xl font-black text-white">
              {softPosSession.cardMode === "CONTACTLESS_NFC"
                ? "Aproxime o Cartão ou Celular na Antena NFC"
                : "Insira o Cartão na Maquininha Chip (Contingência)"}
            </h3>
            <p className="mt-1 text-xs text-slate-400">{softPosSession.title}</p>

            <div className="mt-4 rounded-2xl border border-white/10 bg-black/50 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Valor a Cobrar</p>
              <p className="mt-0.5 text-3xl font-black text-white">
                {formatBRL(softPosSession.amount)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {SOFTPOS_PROVIDERS.find((p) => p.id === softPosProvider)?.sdkName} ·{" "}
                {SOFTPOS_PROVIDERS.find((p) => p.id === softPosProvider)?.supportedOs}
              </p>
            </div>

            {/* Automatic PIN on Glass Notice */}
            <div
              className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs font-bold flex items-center justify-center gap-2 ${
                softPosSession.amount >= 200
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                  : "border-white/10 bg-white/[0.03] text-slate-300"
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {softPosSession.amount >= 200
                  ? "Acima de R$ 200 exige PIN on Glass (Teclado seguro PCI MPoC será exibido)"
                  : "Acima de R$ 200 exige PIN on Glass · Esta transação dispensa senha"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={softPosProcessing}
                onClick={() => setSoftPosSession(null)}
                className="rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-bold text-slate-200 hover:bg-white/10 disabled:opacity-40"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={softPosProcessing}
                onClick={handleConfirmSoftPosTap}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:opacity-95 disabled:opacity-50"
              >
                {softPosProcessing
                  ? "Autorizando..."
                  : softPosSession.cardMode === "CONTACTLESS_NFC"
                    ? "Simular Aproximação"
                    : "Confirmar Chip"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SMART POS VOUCHER RECEIPT MODAL */}
      {issuedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-[#12141E] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Receipt className="w-7 h-7" />
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-widest text-emerald-400">
              Venda Aprovada · {issuedVoucher.paymentMethod}
            </p>
            <h3 className="mt-1 text-3xl font-black tracking-tight text-white font-mono">
              {issuedVoucher.code}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Apresente esta ficha no balcão para retirada
            </p>
            <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3 text-left text-xs space-y-1">
              {issuedVoucher.items.map((item, idx) => (
                <p key={idx} className="text-slate-200 font-medium">
                  • {item}
                </p>
              ))}
              <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between font-bold text-sm text-white">
                <span>Total Pago</span>
                <span>{formatBRL(issuedVoucher.total)}</span>
              </div>
            </div>

            {/* SoftPOS Transaction Details */}
            {issuedVoucher.softPos && (
              <div className="mt-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-left text-xs space-y-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-violet-300">
                  Comprovante SoftPOS ({issuedVoucher.softPos.provider})
                </p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                  <span className="text-slate-400">Bandeira:</span>
                  <span className="font-mono font-bold text-white text-right">
                    {issuedVoucher.softPos.cardBrand} •••• {issuedVoucher.softPos.last4}
                  </span>
                  <span className="text-slate-400">NSU:</span>
                  <span className="font-mono font-bold text-emerald-300 text-right">
                    {issuedVoucher.softPos.nsu}
                  </span>
                  <span className="text-slate-400">Código Autorização:</span>
                  <span className="font-mono font-bold text-emerald-300 text-right">
                    {issuedVoucher.softPos.authCode}
                  </span>
                  <span className="text-slate-400">PIN on Glass:</span>
                  <span className="font-bold text-slate-200 text-right">
                    {issuedVoucher.softPos.pinOnGlassUsed ? "Verificado (>= R$ 200)" : "Dispensado"}
                  </span>
                </div>
              </div>
            )}

            {/* Thermal Printer 58mm / 80mm */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  printThermalReceipt58or80({
                    widthMm: 58,
                    title:
                      issuedVoucher.type === "BAR"
                        ? "FICHA BAR DIGITAL"
                        : "COMPROVANTE LOJA MERCH",
                    code: issuedVoucher.code,
                    customerName: issuedVoucher.customerName,
                    items: issuedVoucher.items.map((item) => ({ label: item })),
                    total: issuedVoucher.total,
                    paymentMethod: issuedVoucher.paymentMethod,
                    softPos: issuedVoucher.softPos,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2.5 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/25"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir Ficha 58mm
              </button>
              <button
                type="button"
                onClick={() =>
                  printThermalReceipt58or80({
                    widthMm: 80,
                    title:
                      issuedVoucher.type === "BAR"
                        ? "FICHA BAR DIGITAL"
                        : "COMPROVANTE LOJA MERCH",
                    code: issuedVoucher.code,
                    customerName: issuedVoucher.customerName,
                    items: issuedVoucher.items.map((item) => ({ label: item })),
                    total: issuedVoucher.total,
                    paymentMethod: issuedVoucher.paymentMethod,
                    softPos: issuedVoucher.softPos,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 py-2.5 text-xs font-extrabold text-violet-200 hover:bg-violet-500/25"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir 80mm
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleDeliverVoucher(issuedVoucher.code);
                  setIssuedVoucher(null);
                }}
                className="rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Já Entregar Agora
              </button>
              <button
                type="button"
                onClick={() => setIssuedVoucher(null)}
                className="rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-bold text-white hover:bg-white/10"
              >
                Nova Venda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP OPERATIONAL BAR */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090A0F]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 font-black text-white shadow-lg shadow-violet-600/30">
              M
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-white">
                  MOOVA <span className="text-violet-400">Pro</span>
                </h1>
                {activeRole && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${roleMeta[activeRole].badgeClass}`}
                  >
                    {roleMeta[activeRole].icon}
                    {roleMeta[activeRole].label}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Sunset Cerrado Festival 2026 · Arena BRB
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Online / Offline Badge */}
            <button
              type="button"
              onClick={() => setSimulateOffline((prev) => !prev)}
              title="Clique para alternar simulação de queda de sinal"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                isOffline
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
                  : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              }`}
            >
              {isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 animate-pulse" />
                  Offline (Cache Local)
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  Online
                </>
              )}
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label={soundEnabled ? "Silenciar bipes" : "Ativar bipes"}
              title={soundEnabled ? "Som ativado" : "Som silenciado"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Install PWA Button */}
            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-500 transition-colors shadow-md shadow-violet-600/25"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Instalar App na Tela Inicial (PWA)</span>
                <span className="sm:hidden">Instalar PWA</span>
              </button>
            )}

            {/* Logout / Switch Role */}
            {activeRole && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                Trocar Perfil
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {/* ============================================================
            TELA DE SELEÇÃO DE PERFIL / CONTROLE DE ACESSO POR PIN
           ============================================================ */}
        {!activeRole && (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left: PIN Pad */}
            <section className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#11131C] p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-300">
                  <Lock className="w-3.5 h-3.5" />
                  Acesso por PIN Operacional
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  SW: {swStatus === "ready" ? "Offline Pronto" : "Ativo"}
                </span>
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
                Digite o PIN da sua função
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Cada perfil libera apenas as telas autorizadas para sua equipe no evento.
              </p>

              {/* 4-digit PIN indicators */}
              <div className="mt-6 flex items-center justify-center gap-3">
                {[0, 1, 2, 3].map((idx) => {
                  const filled = idx < pinInput.length;
                  return (
                    <div
                      key={idx}
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-2xl font-black transition-all ${
                        filled
                          ? "border-violet-500 bg-violet-500/20 text-white scale-105"
                          : "border-white/15 bg-black/40 text-slate-600"
                      }`}
                    >
                      {filled ? "•" : ""}
                    </div>
                  );
                })}
              </div>

              {pinError && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-center text-xs font-semibold text-rose-200">
                  {pinError}
                </div>
              )}

              {/* Numeric Keypad */}
              <div className="mt-6 grid grid-cols-3 gap-2.5">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigit(digit)}
                    className="h-14 rounded-2xl border border-white/10 bg-white/[0.04] text-xl font-extrabold text-white hover:bg-white/10 active:scale-95 transition-all"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPinInput("");
                    setPinError(null);
                  }}
                  className="h-14 rounded-2xl border border-white/10 bg-white/[0.02] text-xs font-bold uppercase text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  Limpar
                </button>
                <button
                  type="button"
                  onClick={() => handleDigit("0")}
                  className="h-14 rounded-2xl border border-white/10 bg-white/[0.04] text-xl font-extrabold text-white hover:bg-white/10 active:scale-95 transition-all"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinInput((prev) => prev.slice(0, -1))}
                  className="flex h-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/10 hover:text-white"
                  aria-label="Apagar último dígito"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>
            </section>

            {/* Right: Profile Cards + Quick Demo Access */}
            <section className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-r from-violet-950/60 via-[#12141E] to-[#12141E] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Acesso Rápido de Demonstração
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Toque em qualquer perfil abaixo para testar instantaneamente sem digitar o PIN.
                  </p>
                </div>
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-600/20 px-3.5 py-2 text-xs font-bold text-violet-200 hover:bg-violet-600/30"
                  >
                    <Smartphone className="w-4 h-4" />
                    Instalar PWA
                  </button>
                )}
              </div>

              {/* Perfil 1 Card */}
              <div className="rounded-3xl border border-emerald-500/30 bg-[#11131C] p-5 hover:border-emerald-400/60 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      <QrCode className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-white">
                          Perfil 1 — Portaria / Check-in (B2B Staff)
                        </h3>
                        <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                          PIN 1111
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Câmera QR Code, feedback tela cheia sonoro/visual, modo 100% Offline-First,
                        filtro por setor e Listas VIP/Amiga.{" "}
                        <strong className="text-emerald-300">Sem acesso a financeiro/vendas.</strong>
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => submitPin("1111")}
                  className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-emerald-500 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  Entrar como Portaria (PIN 1111)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Perfil 2 Card */}
              <div className="rounded-3xl border border-amber-500/30 bg-[#11131C] p-5 hover:border-amber-400/60 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      <Beer className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-white">
                          Perfil 2 — PDV / Bar Digital & Merch (Smart POS)
                        </h3>
                        <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                          PIN 2222
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Baixa instantânea de fichas QR (<span className="font-mono">#BAR-XXXX</span>{" "}
                        e <span className="font-mono">#MERCH-XXXX</span>), Caixa Rápido Smart POS
                        com <strong className="text-amber-300">Tap to Pay NFC</strong> &amp;
                        impressão térmica 58/80mm, Pulseiras NFC Cashless e Mesas/Comandas (KDS).
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => submitPin("2222")}
                  className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  Entrar como PDV / Bar & Merch (PIN 2222)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Perfil 3 Card */}
              <div className="rounded-3xl border border-violet-500/30 bg-[#11131C] p-5 hover:border-violet-400/60 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400 border border-violet-500/30">
                      <Crown className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-white">
                          Perfil 3 — Produtor / Organizador (Admin/Dono)
                        </h3>
                        <span className="rounded-md bg-violet-500/20 px-2 py-0.5 font-mono text-xs font-bold text-violet-300">
                          PIN 9999
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Faturamento em tempo real (Bilheteria + Bar + Merch), saldo de repasse
                        (Split), check-ins ao vivo, virada de lote em 1 toque e envio do link da
                        equipe no WhatsApp.
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => submitPin("9999")}
                  className="mt-4 w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-violet-500 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  Entrar como Produtor / Admin (PIN 9999)
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ============================================================
            PERFIL 1 — PORTARIA / CHECK-IN (B2B STAFF · PIN 1111)
           ============================================================ */}
        {activeRole === "portaria" && (
          <div className="space-y-5">
            {/* Offline-First Banner & Sync Queue */}
            <div className="rounded-2xl border border-white/10 bg-[#11131C] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isOffline
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {isOffline ? <CloudOff className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Modo Portaria Offline-First{" "}
                    <span className="text-xs font-normal text-slate-400">
                      (Sem acesso a financeiro)
                    </span>
                  </p>
                  <p className="text-xs text-slate-400">
                    {pendingSyncCount > 0
                      ? `${pendingSyncCount} check-in(s) salvos localmente aguardando envio.`
                      : "Base sincronizada no dispositivo. Pode operar mesmo sem sinal."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSimulateOffline((prev) => !prev)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                    simulateOffline
                      ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                      : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {simulateOffline ? "Restaurar Sinal" : "Simular Queda de Sinal"}
                </button>
                <button
                  type="button"
                  onClick={handleSyncOfflineQueue}
                  disabled={syncing || pendingSyncCount === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-500 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  <CloudUpload className={`w-4 h-4 ${syncing ? "animate-pulse" : ""}`} />
                  {syncing
                    ? "Sincronizando..."
                    : `Sincronizar com Servidor${pendingSyncCount > 0 ? ` (${pendingSyncCount})` : ""}`}
                </button>
              </div>
            </div>

            {syncBanner && (
              <div className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2.5 text-xs font-semibold text-violet-100 flex items-center justify-between gap-2">
                <span>{syncBanner}</span>
                <button
                  type="button"
                  onClick={() => setSyncBanner(null)}
                  className="text-violet-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Sub-tabs + Sector Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#11131C] p-1.5">
                <button
                  type="button"
                  onClick={() => setPortariaTab("scanner")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    portariaTab === "scanner"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  Scanner QR
                </button>
                <button
                  type="button"
                  onClick={() => setPortariaTab("listas")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    portariaTab === "listas"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Listas VIP / Amiga
                </button>
                <button
                  type="button"
                  onClick={() => setPortariaTab("fila")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
                    portariaTab === "fila"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <RefreshCw className="w-4 h-4" />
                  Fila ({checkins.length})
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#11131C] px-3 py-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <label htmlFor="sector-filter" className="sr-only">
                  Filtrar por Setor/Lote
                </label>
                <select
                  id="sector-filter"
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="bg-transparent text-xs font-bold text-white focus:outline-none"
                >
                  {SECTORS.map((sec) => (
                    <option key={sec} value={sec} className="bg-[#11131C] text-white">
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* PORTARIA TAB 1: SCANNER */}
            {portariaTab === "scanner" && (
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Camera Viewport */}
                <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-[#11131C] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-white flex items-center gap-2">
                      <Camera className="w-4 h-4 text-emerald-400" />
                      Leitor de QR Code (Câmera Traseira)
                    </p>
                    <button
                      type="button"
                      onClick={cameraActive ? stopCamera : startCamera}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                        cameraActive
                          ? "bg-rose-600/20 text-rose-300 border border-rose-500/40 hover:bg-rose-600/30"
                          : "bg-emerald-600 text-white hover:bg-emerald-500"
                      }`}
                    >
                      {cameraActive ? (
                        <>
                          <CameraOff className="w-3.5 h-3.5" />
                          Parar Câmera
                        </>
                      ) : (
                        <>
                          <Camera className="w-3.5 h-3.5" />
                          Ativar Câmera Real
                        </>
                      )}
                    </button>
                  </div>

                  {/* Viewfinder Box */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/15 bg-black flex items-center justify-center">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
                    />

                    {!cameraActive && (
                      <div className="flex flex-col items-center justify-center p-6 text-center">
                        <QrCode className="w-16 h-16 text-slate-600 mb-3" />
                        <p className="text-sm font-bold text-slate-300">
                          Câmera em standby para economizar bateria
                        </p>
                        <p className="mt-1 text-xs text-slate-500 max-w-xs">
                          Clique em &ldquo;Ativar Câmera Real&rdquo; para abrir o vídeo traseiro ou
                          use os botões de simulação ao lado.
                        </p>
                      </div>
                    )}

                    {/* QR Reticle Overlay */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="relative h-48 w-48 sm:h-56 sm:w-56">
                        <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-xl border-l-4 border-t-4 border-emerald-400" />
                        <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-xl border-r-4 border-t-4 border-emerald-400" />
                        <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-4 border-l-4 border-emerald-400" />
                        <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-4 border-r-4 border-emerald-400" />
                        <div className="absolute inset-x-3 top-1/2 h-0.5 bg-emerald-400/80 shadow-[0_0_14px_#34d399] animate-pulse" />
                      </div>
                    </div>

                    <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-sm">
                      Setor: {selectedSector}
                    </div>
                  </div>

                  {cameraError && (
                    <p className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                      {cameraError}
                    </p>
                  )}
                </div>

                {/* Right Controls: Quick Simulation + Manual Entry */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Simulação Rápida de Leitura (Teste)
                    </p>
                    <div className="mt-3 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => handleSimulateScan("liberado")}
                        className="w-full flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3.5 text-left text-sm font-extrabold text-emerald-300 hover:bg-emerald-500/25 active:scale-[0.99] transition-all"
                      >
                        <span className="flex items-center gap-2.5">
                          <CheckCircle2 className="w-5 h-5" />
                          Ingresso Válido
                        </span>
                        <span className="text-[11px] uppercase tracking-wider bg-emerald-500/20 px-2 py-0.5 rounded-md">
                          Verde
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSimulateScan("vip_meia")}
                        className="w-full flex items-center justify-between rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3.5 text-left text-sm font-extrabold text-amber-300 hover:bg-amber-500/25 active:scale-[0.99] transition-all"
                      >
                        <span className="flex items-center gap-2.5">
                          <AlertTriangle className="w-5 h-5" />
                          VIP / Meia-Entrada
                        </span>
                        <span className="text-[11px] uppercase tracking-wider bg-amber-500/20 px-2 py-0.5 rounded-md">
                          Amarelo
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSimulateScan("bloqueado")}
                        className="w-full flex items-center justify-between rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3.5 text-left text-sm font-extrabold text-rose-300 hover:bg-rose-500/25 active:scale-[0.99] transition-all"
                      >
                        <span className="flex items-center gap-2.5">
                          <XCircle className="w-5 h-5" />
                          Já Utilizado
                        </span>
                        <span className="text-[11px] uppercase tracking-wider bg-rose-500/20 px-2 py-0.5 rounded-md">
                          Vermelho
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Manual Code Form */}
                  <form
                    onSubmit={handleManualSubmit}
                    className="rounded-3xl border border-white/10 bg-[#11131C] p-5"
                  >
                    <label
                      htmlFor="manual-ticket-code"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-400"
                    >
                      Validação por Código Manual
                    </label>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Teste com <span className="font-mono text-slate-300">MV-9041</span>,{" "}
                      <span className="font-mono text-slate-300">MV-VIP7</span> ou{" "}
                      <span className="font-mono text-slate-300">MV-USED</span>.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <input
                        id="manual-ticket-code"
                        type="text"
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value)}
                        placeholder="Ex: MV-9041"
                        className="flex-1 rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm font-mono uppercase text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold uppercase text-white hover:bg-emerald-500"
                      >
                        Validar
                      </button>
                    </div>
                  </form>

                  {/* Passo 2: Validação Facial 1:1 (Embeddings 128d) ou Documento (LGPD) */}
                  <PortariaFaceVerifier
                    holderName="Ana Clara Silva"
                    ticketCode={manualCode.trim() || "MV-9041"}
                    sector="Pista Premium"
                    onApproved={() => handleSimulateScan("liberado")}
                    onRejected={() => handleSimulateScan("bloqueado")}
                  />
                </div>
              </div>
            )}

            {/* PORTARIA TAB 2: LISTAS VIP / AMIGA */}
            {portariaTab === "listas" && (
              <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={vipSearch}
                    onChange={(e) => setVipSearch(e.target.value)}
                    placeholder="Buscar convidado por nome, lista (Amiga, VIP, Imprensa) ou setor..."
                    className="w-full rounded-xl border border-white/15 bg-black/50 pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="divide-y divide-white/10">
                  {filteredVipGuests.map((guest) => (
                    <div
                      key={guest.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-white">{guest.name}</p>
                          <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-bold text-violet-300">
                            {guest.listType}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {guest.sector} · CPF {guest.document}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleVipCheckin(guest)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-colors ${
                          guest.checkedIn
                            ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "bg-emerald-600 text-white hover:bg-emerald-500"
                        }`}
                      >
                        <UserCheck className="w-4 h-4" />
                        {guest.checkedIn
                          ? `Entrada às ${guest.checkedInAt}`
                          : "Check-in em 1 Toque"}
                      </button>
                    </div>
                  ))}
                  {filteredVipGuests.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-400">
                      Nenhum convidado encontrado com esse filtro.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* PORTARIA TAB 3: FILA OFFLINE & HISTÓRICO */}
            {portariaTab === "fila" && (
              <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-extrabold text-white">
                    Histórico Local de Validações ({checkins.length})
                  </h3>
                  <span className="text-xs text-slate-400">
                    Persistido em localStorage (Offline-First)
                  </span>
                </div>
                {checkins.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-400">
                    Nenhuma leitura realizada ainda nesta sessão.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {checkins.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-black/40 p-3.5"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${
                                item.status === "liberado"
                                  ? "bg-emerald-400"
                                  : item.status === "vip_meia"
                                    ? "bg-amber-400"
                                    : "bg-rose-500"
                              }`}
                            />
                            <p className="text-sm font-bold text-white">{item.holderName}</p>
                            <span className="font-mono text-xs text-slate-400">{item.code}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {item.sector} · {item.batch} · {item.timestamp}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            item.synced
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {item.synced ? "Sincronizado" : "Pendente (Offline)"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            PERFIL 2 — PDV / BAR DIGITAL & MERCH (SMART POS · PIN 2222)
           ============================================================ */}
        {activeRole === "pdv" && (
          <div className="space-y-5">
            {/* Sub-tabs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 rounded-2xl border border-white/10 bg-[#11131C] p-1.5">
              <button
                type="button"
                onClick={() => setPdvTab("baixa")}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-extrabold transition-colors ${
                  pdvTab === "baixa"
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <PackageCheck className="w-4 h-4 shrink-0" />
                <span>Baixa de Fichas</span>
              </button>
              <button
                type="button"
                onClick={() => setPdvTab("caixa")}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-extrabold transition-colors ${
                  pdvTab === "caixa"
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <CreditCard className="w-4 h-4 shrink-0" />
                <span>Caixa Rápido POS</span>
              </button>
              <button
                type="button"
                onClick={() => setPdvTab("nfc")}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-extrabold transition-colors ${
                  pdvTab === "nfc"
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <Radio className="w-4 h-4 shrink-0" />
                <span>Pulseira / Cartão NFC</span>
              </button>
              <button
                type="button"
                onClick={() => setPdvTab("comandas")}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-extrabold transition-colors ${
                  pdvTab === "comandas"
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                <span>Mesas &amp; Comandas</span>
              </button>
            </div>

            {/* PDV TAB 1: BAIXA DE FICHAS QR */}
            {pdvTab === "baixa" && (
              <div className="space-y-4">
                <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5">
                  <label
                    htmlFor="voucher-code-input"
                    className="block text-xs font-bold uppercase tracking-wider text-amber-300"
                  >
                    Digitar ou Escanear Código do Bar Digital / Merch
                  </label>
                  <div className="mt-2.5 flex gap-2">
                    <input
                      id="voucher-code-input"
                      type="text"
                      value={voucherQuery}
                      onChange={(e) => {
                        setVoucherQuery(e.target.value);
                        setVoucherAlert(null);
                      }}
                      placeholder="Ex: #BAR-8492 ou #MERCH-4821"
                      className="flex-1 rounded-xl border border-white/15 bg-black/60 px-4 py-3 font-mono text-sm uppercase text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    {voucherQuery && (
                      <button
                        type="button"
                        onClick={() => setVoucherQuery("")}
                        className="rounded-xl border border-white/15 bg-white/5 px-3 text-slate-300 hover:text-white"
                        aria-label="Limpar busca"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Quick chips */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-slate-400">Códigos de teste:</span>
                    {vouchers.slice(0, 4).map((v) => (
                      <button
                        key={v.code}
                        type="button"
                        onClick={() => {
                          setVoucherQuery(v.code);
                          setVoucherAlert(null);
                        }}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-xs font-bold text-slate-200 hover:border-amber-400/50 hover:text-amber-300"
                      >
                        {v.code}
                      </button>
                    ))}
                  </div>

                  {voucherAlert && (
                    <div
                      className={`mt-4 rounded-xl border p-3.5 text-xs font-bold ${
                        voucherAlert.type === "success"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                          : "border-rose-500/50 bg-rose-500/15 text-rose-200"
                      }`}
                    >
                      {voucherAlert.message}
                    </div>
                  )}

                  {/* Matched Voucher Highlight */}
                  {matchedVoucher && (
                    <div className="mt-4 rounded-2xl border border-amber-500/40 bg-black/50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-lg font-black text-white">
                            {matchedVoucher.code}
                          </span>
                          <span
                            className={`ml-2 rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                              matchedVoucher.type === "BAR"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-fuchsia-500/20 text-fuchsia-300"
                            }`}
                          >
                            {matchedVoucher.type === "BAR" ? "Bar Digital" : "Loja Merch"}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
                            matchedVoucher.status === "pendente"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-rose-500/20 text-rose-300"
                          }`}
                        >
                          {matchedVoucher.status === "pendente"
                            ? "Pronto p/ Retirada"
                            : `Entregue (${matchedVoucher.deliveredAt})`}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        Cliente: <strong className="text-white">{matchedVoucher.customerName}</strong>{" "}
                        · Pago via {matchedVoucher.paymentMethod} ({formatBRL(matchedVoucher.total)})
                      </p>

                      <ul className="mt-3 space-y-1 rounded-xl bg-white/[0.03] p-3 text-sm font-semibold text-slate-100">
                        {matchedVoucher.items.map((item, i) => (
                          <li key={i}>• {item}</li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => handleDeliverVoucher(matchedVoucher.code)}
                        className={`mt-4 w-full rounded-xl py-3.5 text-sm font-extrabold uppercase tracking-wider transition-colors ${
                          matchedVoucher.status === "pendente"
                            ? "bg-emerald-600 text-white hover:bg-emerald-500"
                            : "bg-rose-600/30 text-rose-200 border border-rose-500/40 hover:bg-rose-600/40"
                        }`}
                      >
                        {matchedVoucher.status === "pendente"
                          ? "Entregar / Dar Baixa Agora"
                          : "Ficha Já Entregue (Bloqueada)"}
                      </button>
                    </div>
                  )}
                </div>

                {/* All Active Vouchers Queue */}
                <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5">
                  <h3 className="text-sm font-extrabold text-white mb-3">
                    Fila de Fichas do Bar & Merch ({vouchers.length})
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {vouchers.map((v) => (
                      <div
                        key={v.code}
                        className="rounded-2xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-black text-white">
                              {v.code}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                v.status === "pendente"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-slate-700 text-slate-300"
                              }`}
                            >
                              {v.status === "pendente" ? "Pendente" : `Entregue ${v.deliveredAt}`}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-slate-300">
                            {v.customerName}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">{v.items.join(" · ")}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeliverVoucher(v.code)}
                          className={`w-full rounded-xl py-2 text-xs font-extrabold transition-colors ${
                            v.status === "pendente"
                              ? "bg-emerald-600 text-white hover:bg-emerald-500"
                              : "border border-rose-500/30 bg-rose-500/10 text-rose-300"
                          }`}
                        >
                          {v.status === "pendente"
                            ? "Entregar / Dar Baixa"
                            : "Já Utilizada (Testar Bloqueio)"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PDV TAB 2: CAIXA RÁPIDO SMART POS */}
            {pdvTab === "caixa" && (
              <div className="grid gap-5 lg:grid-cols-12 items-start">
                {/* Product Grid */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {(["Todos", "Bebidas", "Combos", "Merch"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPosCategory(cat)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                          posCategory === cat
                            ? "bg-amber-500 text-slate-950"
                            : "border border-white/10 bg-[#11131C] text-slate-300 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {filteredPosProducts.map((product) => {
                      const qty = cart[product.id] ?? 0;
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          className={`relative rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                            qty > 0
                              ? "border-amber-400 bg-amber-500/15"
                              : "border-white/10 bg-[#11131C] hover:border-white/25"
                          }`}
                        >
                          {product.tag && (
                            <span className="inline-block rounded-md bg-violet-600/30 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-200 mb-2">
                              {product.tag}
                            </span>
                          )}
                          {qty > 0 && (
                            <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-slate-950">
                              {qty}
                            </span>
                          )}
                          <p className="text-sm font-extrabold text-white leading-snug">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">{product.category}</p>
                          <p className="mt-3 text-base font-black text-amber-300">
                            {formatBRL(product.price)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Smart POS Cart / Maquininha */}
                <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-[#11131C] p-5 sticky top-20">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-amber-400" />
                      Pedido do Balcão
                    </h3>
                    {cartEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setCart({})}
                        className="text-xs font-semibold text-rose-400 hover:text-rose-300"
                      >
                        Limpar
                      </button>
                    )}
                  </div>

                  {cartEntries.length === 0 ? (
                    <div className="my-8 rounded-2xl border border-dashed border-white/15 py-8 text-center text-xs text-slate-400">
                      Toque nos produtos ao lado para montar a venda.
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {cartEntries.map(({ product, qty }) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-black/40 p-2.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-white">{product.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {formatBRL(product.price * qty)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                              aria-label="Remover 1"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-black text-white">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400"
                              aria-label="Adicionar 1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Payment Method Selector */}
                  <div className="mt-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Forma de Pagamento
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          "Tap to Pay (NFC)",
                          "Maquininha Chip (Contingência)",
                          "Pix",
                          "Cashless",
                        ] as const
                      ).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`rounded-xl border px-2.5 py-2.5 text-[11px] font-extrabold transition-colors text-center ${
                            paymentMethod === method
                              ? "border-amber-400 bg-amber-500/20 text-amber-300"
                              : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SoftPOS SDK Selector */}
                  {(paymentMethod === "Tap to Pay (NFC)" ||
                    paymentMethod === "Maquininha Chip (Contingência)") && (
                    <div className="mt-4 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-200 flex items-center gap-1.5">
                          <Radio className="w-3.5 h-3.5 text-cyan-300" />
                          SDK SoftPOS Ativo
                        </span>
                        <span className="rounded-md bg-black/40 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                          {paymentMethod === "Tap to Pay (NFC)"
                            ? "NFC no Celular"
                            : "Chip Contingência"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {SOFTPOS_PROVIDERS.map((prov) => (
                          <button
                            key={prov.id}
                            type="button"
                            onClick={() => setSoftPosProvider(prov.id)}
                            className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                              softPosProvider === prov.id
                                ? "border-cyan-400 bg-cyan-500/20 text-white"
                                : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                            }`}
                          >
                            <p className="text-[11px] font-extrabold leading-tight">{prov.name}</p>
                            <p className="text-[10px] opacity-75 truncate">{prov.supportedOs}</p>
                          </button>
                        ))}
                      </div>
                      <p
                        className={`text-[11px] font-semibold ${
                          cartTotal >= 200 ? "text-amber-300" : "text-slate-300"
                        }`}
                      >
                        {cartTotal >= 200
                          ? "Acima de R$ 200 exige PIN on Glass nesta cobrança."
                          : "ℹ️ Acima de R$ 200 exige PIN on Glass (PCI MPoC)."}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 border-t border-white/10 pt-4 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-400">Total</span>
                    <span className="text-2xl font-black text-white">{formatBRL(cartTotal)}</span>
                  </div>

                  <button
                    type="button"
                    disabled={cartEntries.length === 0}
                    onClick={handleCheckoutPos}
                    className="mt-4 w-full rounded-xl bg-amber-500 py-3.5 text-sm font-extrabold uppercase tracking-wider text-slate-950 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {paymentMethod === "Tap to Pay (NFC)"
                      ? "Cobrar via Tap to Pay (NFC)"
                      : paymentMethod === "Maquininha Chip (Contingência)"
                        ? "Cobrar na Maquininha Chip"
                        : "Finalizar & Emitir Ficha"}
                  </button>
                </div>
              </div>
            )}

            {/* PDV TAB 3: PULSEIRA / CARTÃO NFC CASHLESS */}
            {pdvTab === "nfc" && (
              <div className="space-y-5">
                {nfcAlert && (
                  <div
                    className={`rounded-2xl border p-3.5 text-xs font-bold flex items-center justify-between gap-2 ${
                      nfcAlert.type === "success"
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                        : "border-rose-500/50 bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    <span>{nfcAlert.message}</span>
                    <button
                      type="button"
                      onClick={() => setNfcAlert(null)}
                      className="opacity-70 hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="grid gap-5 lg:grid-cols-12 items-start">
                  {/* Left: Link New NFC Band + Search & List */}
                  <div className="lg:col-span-5 space-y-4">
                    <form
                      onSubmit={handleLinkNfcBand}
                      className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                          <Radio className="w-4 h-4 text-cyan-400" />
                          Vincular Pulseira / Cartão NFC
                        </h3>
                        <button
                          type="button"
                          onClick={handleSimulateNfcUidRead}
                          className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25"
                        >
                          Ler UID NFC
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={newNfcUid}
                          onChange={(e) => setNewNfcUid(e.target.value)}
                          placeholder="UID físico (ex: NFC-04A8F29C)"
                          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono text-xs uppercase text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={newNfcName}
                          onChange={(e) => setNewNfcName(e.target.value)}
                          placeholder="Nome do cliente"
                          className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-slate-400 shrink-0">
                            Carga inicial (R$):
                          </span>
                          <input
                            type="number"
                            min={0}
                            value={newNfcInitialBalance}
                            onChange={(e) => setNewNfcInitialBalance(e.target.value)}
                            className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-xl bg-cyan-500 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:bg-cyan-400 transition-colors"
                      >
                        Vincular Pulseira Cashless
                      </button>
                    </form>

                    <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-3">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={nfcSearch}
                          onChange={(e) => setNfcSearch(e.target.value)}
                          placeholder="Consultar por UID ou cliente..."
                          className="w-full rounded-xl border border-white/15 bg-black/50 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {filteredNfcBands.map((band) => {
                          const isSelected = selectedNfcBand?.uid === band.uid;
                          return (
                            <button
                              key={band.uid}
                              type="button"
                              onClick={() => {
                                setSelectedNfcUid(band.uid);
                                setNfcAlert(null);
                              }}
                              className={`w-full rounded-2xl border p-3 text-left transition-all ${
                                isSelected
                                  ? "border-cyan-400 bg-cyan-500/15"
                                  : "border-white/10 bg-black/40 hover:border-white/25"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-black text-white">
                                  {band.uid}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                    band.status === "ativa"
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : band.status === "bloqueada"
                                        ? "bg-rose-500/20 text-rose-300"
                                        : "bg-slate-700 text-slate-300"
                                  }`}
                                >
                                  {band.status}
                                </span>
                              </div>
                              <div className="mt-1 flex items-center justify-between text-xs">
                                <span className="text-slate-300 font-semibold">
                                  {band.customerName}
                                </span>
                                <span className="font-black text-amber-300">
                                  {formatBRL(band.balance)}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right: Selected NFC Band Operations */}
                  <div className="lg:col-span-7 space-y-4">
                    {selectedNfcBand ? (
                      <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-5">
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-lg font-black text-cyan-300">
                                {selectedNfcBand.uid}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                  selectedNfcBand.status === "ativa"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : selectedNfcBand.status === "bloqueada"
                                      ? "bg-rose-500/20 text-rose-300"
                                      : "bg-slate-700 text-slate-300"
                                }`}
                              >
                                {selectedNfcBand.status}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-bold text-white">
                              {selectedNfcBand.customerName}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Vinculada às {selectedNfcBand.linkedAt} · Cashless em tempo real
                            </p>
                          </div>

                          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                              Saldo Disponível
                            </p>
                            <p className="text-2xl font-black text-white">
                              {formatBRL(selectedNfcBand.balance)}
                            </p>
                          </div>
                        </div>

                        {/* Quick Top-up */}
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                            Recarga Rápida na Pulseira
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {[50, 100, 200].map((val) => (
                              <button
                                key={val}
                                type="button"
                                disabled={selectedNfcBand.status !== "ativa"}
                                onClick={() => handleNfcTopUp(selectedNfcBand.uid, val)}
                                className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40"
                              >
                                +R$ {val}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Debit Consumption by Proximity */}
                        <div className="rounded-2xl border border-amber-500/30 bg-black/40 p-4 space-y-3">
                          <p className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                            <Zap className="w-4 h-4" />
                            Debitar Consumo por Aproximação NFC
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {POS_PRODUCTS.slice(0, 6).map((prod) => (
                              <button
                                key={prod.id}
                                type="button"
                                disabled={selectedNfcBand.status !== "ativa"}
                                onClick={() =>
                                  handleNfcDebit(
                                    selectedNfcBand.uid,
                                    prod.price,
                                    `1x ${prod.name}`
                                  )
                                }
                                className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-left hover:border-amber-400/50 disabled:opacity-40"
                              >
                                <p className="text-[11px] font-bold text-white truncate">
                                  {prod.name}
                                </p>
                                <p className="text-xs font-black text-amber-300">
                                  -{formatBRL(prod.price)}
                                </p>
                              </button>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                            <input
                              type="text"
                              value={nfcCustomDebitDesc}
                              onChange={(e) => setNfcCustomDebitDesc(e.target.value)}
                              placeholder="Descrição do consumo"
                              className="flex-1 min-w-[140px] rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                            />
                            <input
                              type="number"
                              min={1}
                              value={nfcCustomDebitAmount}
                              onChange={(e) => setNfcCustomDebitAmount(e.target.value)}
                              className="w-24 rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs font-bold text-white focus:border-amber-400 focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={selectedNfcBand.status !== "ativa"}
                              onClick={() =>
                                handleNfcDebit(
                                  selectedNfcBand.uid,
                                  Number(nfcCustomDebitAmount) || 0,
                                  nfcCustomDebitDesc.trim() || "Consumo Bar NFC"
                                )
                              }
                              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
                            >
                              Debitar NFC
                            </button>
                          </div>
                        </div>

                        {/* Security Actions: Block / Return */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={selectedNfcBand.status === "devolvida"}
                            onClick={() => handleToggleBlockNfc(selectedNfcBand.uid)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-extrabold transition-colors disabled:opacity-40 ${
                              selectedNfcBand.status === "bloqueada"
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                                : "border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
                            }`}
                          >
                            <Ban className="w-4 h-4" />
                            {selectedNfcBand.status === "bloqueada"
                              ? "Reativar Pulseira"
                              : "Bloquear Pulseira"}
                          </button>
                          <button
                            type="button"
                            disabled={selectedNfcBand.status === "devolvida"}
                            onClick={() => handleReturnNfcBand(selectedNfcBand.uid)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-extrabold text-slate-200 hover:bg-white/10 disabled:opacity-40"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Devolver / Estornar Saldo
                          </button>
                        </div>

                        {/* History */}
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                            Extrato da Pulseira ({selectedNfcBand.history.length})
                          </p>
                          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                            {selectedNfcBand.history.map((tx) => (
                              <div
                                key={tx.id}
                                className="flex items-center justify-between rounded-xl bg-black/40 px-3 py-2 text-xs"
                              >
                                <div>
                                  <p className="font-semibold text-slate-200">{tx.description}</p>
                                  <p className="text-[10px] text-slate-500">{tx.timestamp}</p>
                                </div>
                                <span
                                  className={`font-mono font-extrabold ${
                                    tx.amount > 0
                                      ? "text-emerald-300"
                                      : tx.amount < 0
                                        ? "text-amber-300"
                                        : "text-slate-400"
                                  }`}
                                >
                                  {tx.amount > 0 ? `+${formatBRL(tx.amount)}` : formatBRL(tx.amount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-white/10 bg-[#11131C] p-10 text-center text-sm text-slate-400">
                        Selecione ou vincule uma pulseira NFC para operar.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* PDV TAB 4: MESAS & COMANDAS (PÓS-PAGO + KDS) */}
            {pdvTab === "comandas" && (
              <div className="space-y-5">
                {comandaAlert && (
                  <div
                    className={`rounded-2xl border p-3.5 text-xs font-bold flex items-center justify-between gap-2 ${
                      comandaAlert.type === "success"
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                        : "border-rose-500/50 bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    <span>{comandaAlert.message}</span>
                    <button
                      type="button"
                      onClick={() => setComandaAlert(null)}
                      className="opacity-70 hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="grid gap-5 lg:grid-cols-12 items-start">
                  {/* Left: Open New Comanda + Active/Closed Comandas List */}
                  <div className="lg:col-span-4 space-y-4">
                    <form
                      onSubmit={handleOpenComanda}
                      className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-3"
                    >
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-amber-400" />
                        Abrir Nova Mesa / Comanda
                      </h3>
                      <input
                        type="text"
                        value={newComandaLabel}
                        onChange={(e) => setNewComandaLabel(e.target.value)}
                        placeholder="Ex: Mesa 15, Camarote 08..."
                        className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newComandaCustomer}
                        onChange={(e) => setNewComandaCustomer(e.target.value)}
                        placeholder="Nome do cliente / grupo"
                        className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                      <select
                        value={newComandaNfcUid}
                        onChange={(e) => setNewComandaNfcUid(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                      >
                        <option value="" className="bg-[#11131C]">
                          Sem vínculo de pulseira NFC (opcional)
                        </option>
                        {nfcBands
                          .filter((b) => b.status === "ativa")
                          .map((b) => (
                            <option key={b.uid} value={b.uid} className="bg-[#11131C]">
                              Vincular {b.uid} ({b.customerName})
                            </option>
                          ))}
                      </select>
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:bg-amber-400 transition-colors"
                      >
                        Abrir Comanda Pós-Paga
                      </button>
                    </form>

                    <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-2.5">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                        Mesas &amp; Comandas ({comandas.length})
                      </p>
                      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                        {comandas.map((cmd) => {
                          const total = cmd.items.reduce((s, i) => s + i.price * i.qty, 0);
                          const isSelected = selectedComanda?.id === cmd.id;
                          return (
                            <button
                              key={cmd.id}
                              type="button"
                              onClick={() => {
                                setSelectedComandaId(cmd.id);
                                setComandaAlert(null);
                              }}
                              className={`w-full rounded-2xl border p-3 text-left transition-all ${
                                isSelected
                                  ? "border-amber-400 bg-amber-500/15"
                                  : "border-white/10 bg-black/40 hover:border-white/25"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-black text-white">{cmd.label}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                                    cmd.status === "aberta"
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : "bg-slate-700 text-slate-300"
                                  }`}
                                >
                                  {cmd.status}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-slate-300">{cmd.customerName}</p>
                              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                                <span>
                                  {cmd.nfcUid ? `NFC ${cmd.nfcUid}` : `Aberta ${cmd.openedAt}`}
                                </span>
                                <span className="font-black text-amber-300">
                                  {formatBRL(total)}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right: Selected Comanda Details, Menu, KDS Dispatch & Closing */}
                  <div className="lg:col-span-8 space-y-4">
                    {selectedComanda ? (
                      <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-xl font-black text-white">
                                {selectedComanda.label}
                              </h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                                  selectedComanda.status === "aberta"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-slate-700 text-slate-300"
                                }`}
                              >
                                {selectedComanda.status === "aberta"
                                  ? "Comanda Aberta"
                                  : `Fechada às ${selectedComanda.closedAt}`}
                              </span>
                              {selectedComanda.nfcUid && (
                                <span className="rounded-md border border-cyan-500/30 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200">
                                  {selectedComanda.nfcUid}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-400">
                              Responsável:{" "}
                              <strong className="text-white">{selectedComanda.customerName}</strong>{" "}
                              · Aberta às {selectedComanda.openedAt}
                              {selectedComanda.lastKdsSentAt &&
                                ` · Último envio KDS: ${selectedComanda.lastKdsSentAt}`}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Total da Comanda
                            </p>
                            <p className="text-2xl font-black text-amber-300">
                              {formatBRL(selectedComandaTotal)}
                            </p>
                          </div>
                        </div>

                        {/* Add Menu Items (when open) */}
                        {selectedComanda.status === "aberta" && (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                                Adicionar do Cardápio (Bar &amp; Cozinha)
                              </p>
                              <div className="flex gap-1.5">
                                {(["Todos", "Bebidas", "Comidas", "Combos"] as const).map((cat) => (
                                  <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setComandaMenuCategory(cat)}
                                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                      comandaMenuCategory === cat
                                        ? "bg-amber-500 text-slate-950"
                                        : "border border-white/10 bg-black/40 text-slate-300"
                                    }`}
                                  >
                                    {cat}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {filteredComandaMenu.map((item) => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => handleAddComandaItem(selectedComanda.id, item)}
                                  className="rounded-xl border border-white/10 bg-black/40 p-2.5 text-left hover:border-amber-400/50 active:scale-[0.98] transition-all"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] font-bold text-slate-400">
                                      {item.category}
                                    </span>
                                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                                  </div>
                                  <p className="mt-0.5 text-xs font-bold text-white leading-tight">
                                    {item.name}
                                  </p>
                                  <p className="mt-1 text-xs font-black text-amber-300">
                                    {formatBRL(item.price)}
                                  </p>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Comanda Items List */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                              Itens Lançados ({selectedComanda.items.length})
                            </p>
                            {selectedComanda.status === "aberta" && (
                              <button
                                type="button"
                                onClick={() => handleSendComandaToKds(selectedComanda)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-violet-500 transition-colors"
                              >
                                <Send className="w-3.5 h-3.5" />
                                Enviar Pedido p/ Cozinha/Bar (KDS)
                              </button>
                            )}
                          </div>

                          {selectedComanda.items.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-white/15 py-6 text-center text-xs text-slate-400">
                              Nenhum item lançado nesta comanda ainda.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {selectedComanda.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/40 px-3.5 py-2.5"
                                >
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="text-xs font-bold text-white">
                                        {item.qty}x {item.name}
                                      </p>
                                      <span
                                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                          item.sentToKds
                                            ? "bg-emerald-500/15 text-emerald-300"
                                            : "bg-amber-500/20 text-amber-300"
                                        }`}
                                      >
                                        {item.sentToKds ? "Enviado KDS" : "Novo (Pendente KDS)"}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-400">
                                      {item.category} · {formatBRL(item.price * item.qty)}
                                    </p>
                                  </div>

                                  {selectedComanda.status === "aberta" && (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateComandaItemQty(selectedComanda.id, item.id, -1)
                                        }
                                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                                        aria-label="Diminuir quantidade"
                                      >
                                        <Minus className="w-3.5 h-3.5" />
                                      </button>
                                      <span className="w-6 text-center text-xs font-black text-white">
                                        {item.qty}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateComandaItemQty(selectedComanda.id, item.id, 1)
                                        }
                                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400"
                                        aria-label="Aumentar quantidade"
                                      >
                                        <Plus className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Split Bill & Close Comanda */}
                        <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-extrabold text-white">
                                Dividir Conta por Pessoas
                              </p>
                              <p className="text-[11px] text-slate-400">
                                Valor por pessoa:{" "}
                                <strong className="text-emerald-300">
                                  {formatBRL(
                                    selectedComandaTotal / Math.max(1, selectedComanda.splitCount)
                                  )}
                                </strong>
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleUpdateComandaSplit(selectedComanda.id, -1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/10"
                                aria-label="Menos 1 pessoa"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-16 text-center text-xs font-black text-white">
                                {selectedComanda.splitCount}x pessoas
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateComandaSplit(selectedComanda.id, 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/10"
                                aria-label="Mais 1 pessoa"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {selectedComanda.status === "aberta" ? (
                            <>
                              <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                  Cobrança no Fechamento
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  {(
                                    [
                                      "Tap to Pay (NFC)",
                                      "Maquininha Chip (Contingência)",
                                      "Pix",
                                      "Pulseira NFC",
                                    ] as const
                                  ).map((m) => (
                                    <button
                                      key={m}
                                      type="button"
                                      onClick={() => setComandaCloseMethod(m)}
                                      className={`rounded-xl border px-2 py-2 text-[11px] font-extrabold transition-colors ${
                                        comandaCloseMethod === m
                                          ? "border-amber-400 bg-amber-500/20 text-amber-300"
                                          : "border-white/10 bg-black/50 text-slate-400 hover:text-white"
                                      }`}
                                    >
                                      {m}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="grid sm:grid-cols-2 gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => handleCloseComanda(selectedComanda)}
                                  className="rounded-xl bg-emerald-600 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-emerald-500 transition-colors"
                                >
                                  Fechar Conta ({formatBRL(selectedComandaTotal)})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handlePrintComandaThermal(selectedComanda, 80)}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 py-3 text-xs font-extrabold text-violet-200 hover:bg-violet-500/25"
                                >
                                  <Printer className="w-4 h-4" />
                                  Imprimir Conferência 80mm
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="space-y-3">
                              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                                <p className="font-extrabold">
                                  Conta Paga · {selectedComanda.paymentMethod}
                                </p>
                                {selectedComanda.softPosResult && (
                                  <p className="mt-1 font-mono text-[11px] text-emerald-100">
                                    NSU {selectedComanda.softPosResult.nsu} ·{" "}
                                    {selectedComanda.softPosResult.cardBrand} ••••{" "}
                                    {selectedComanda.softPosResult.last4} · Auth{" "}
                                    {selectedComanda.softPosResult.authCode}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handlePrintComandaThermal(selectedComanda, 80)}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-violet-500"
                              >
                                <Printer className="w-4 h-4" />
                                Imprimir Conta Térmica 80mm
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-3xl border border-white/10 bg-[#11131C] p-10 text-center text-sm text-slate-400">
                        Selecione ou abra uma comanda para lançar pedidos.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            PERFIL 3 — PRODUTOR / ORGANIZADOR (ADMIN/DONO · PIN 9999)
           ============================================================ */}
        {activeRole === "produtor" && (
          <div className="space-y-5">
            {/* Real-time KPIs */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-violet-500/30 bg-gradient-to-br from-violet-950/60 to-[#11131C] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-300">
                    Faturamento Total
                  </span>
                  <TrendingUp className="w-4 h-4 text-violet-400" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-black text-white">
                  {formatBRL(totalRevenue)}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-300">
                  Bilheteria {formatBRL(baseTicketRevenue)} · Bar/Merch{" "}
                  {formatBRL(baseBarMerchRevenue)}
                </p>
              </div>

              <div className="rounded-3xl border border-emerald-500/30 bg-[#11131C] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Saldo de Repasse (Split)
                  </span>
                  <Wallet className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-black text-emerald-300">
                  {formatBRL(producerNetAmount)}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Taxa MOOVA separada: {formatBRL(platformFeeAmount)} (8%)
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-[#11131C] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Check-ins ao Vivo
                  </span>
                  <Users className="w-4 h-4 text-cyan-400" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-black text-white">
                  {liveCheckinsTotal}{" "}
                  <span className="text-sm font-bold text-slate-400">/ {totalCapacity}</span>
                </p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all"
                    style={{
                      width: `${Math.min(100, Math.round((liveCheckinsTotal / totalCapacity) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* WhatsApp Team Share + Quick Shortcuts */}
            <div className="rounded-3xl border border-emerald-500/30 bg-[#11131C] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold text-white flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  Distribuição Rápida para Equipe da Portaria & Bar
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Envie o link <span className="font-mono text-slate-200">/portaria</span> com os
                  PINs de staff (<span className="font-mono text-emerald-300">1111</span> Portaria ·{" "}
                  <span className="font-mono text-amber-300">2222</span> PDV) direto no WhatsApp.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar Link da Portaria no WhatsApp
                </button>
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/10"
                >
                  {copiedWhatsApp ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copiar
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Virada de Lote em 1 Toque */}
            <section className="rounded-3xl border border-white/10 bg-[#11131C] p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Virada de Lote em 1 Toque
                  </h3>
                  <p className="text-xs text-slate-400">
                    Atualiza imediatamente o preço e o lote ativo na bilheteria online.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {lots.map((lot) => {
                  const pct = Math.round((lot.sold / lot.capacity) * 100);
                  const isMax = lot.currentBatch >= lot.maxBatch;
                  const isConfirming = confirmingLotId === lot.id;
                  return (
                    <div
                      key={lot.id}
                      className="rounded-2xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-extrabold text-white">{lot.sector}</p>
                          <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[11px] font-bold text-violet-300">
                            {lot.currentBatch}º Lote
                          </span>
                        </div>
                        <p className="mt-2 text-xl font-black text-white">
                          {formatBRL(lot.price)}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            {lot.sold} / {lot.capacity} vendidos
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {isMax ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 py-2 text-center text-xs font-bold text-slate-400">
                          Último lote ativo
                        </div>
                      ) : isConfirming ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleAdvanceLot(lot.id)}
                            className="rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
                          >
                            Confirmar ({formatBRL(lot.nextPrice)})
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmingLotId(null)}
                            className="rounded-xl border border-white/15 bg-white/5 py-2 text-xs font-bold text-slate-300"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmingLotId(lot.id)}
                          className="w-full rounded-xl bg-violet-600 py-2.5 text-xs font-extrabold text-white hover:bg-violet-500 transition-colors"
                        >
                          Virar para {lot.currentBatch + 1}º Lote ({formatBRL(lot.nextPrice)})
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Searchable Buyers List */}
            <section className="rounded-3xl border border-white/10 bg-[#11131C] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-white">
                  Lista de Compradores ({filteredBuyers.length})
                </h3>
                <div className="relative w-full sm:w-80">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={buyerSearch}
                    onChange={(e) => setBuyerSearch(e.target.value)}
                    placeholder="Buscar nome, e-mail, código ou setor..."
                    className="w-full rounded-xl border border-white/15 bg-black/50 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="pb-2.5 font-bold">Comprador</th>
                      <th className="pb-2.5 font-bold">Código</th>
                      <th className="pb-2.5 font-bold">Setor / Lote</th>
                      <th className="pb-2.5 font-bold">Valor</th>
                      <th className="pb-2.5 font-bold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {filteredBuyers.map((buyer) => (
                      <tr key={buyer.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 pr-3">
                          <p className="font-bold text-white">{buyer.name}</p>
                          <p className="text-[11px] text-slate-400">{buyer.email}</p>
                        </td>
                        <td className="py-3 pr-3 font-mono font-bold text-violet-300">
                          {buyer.ticketCode}
                        </td>
                        <td className="py-3 pr-3 text-slate-300">
                          {buyer.sector} · {buyer.batch}
                        </td>
                        <td className="py-3 pr-3 font-bold text-white">
                          {formatBRL(buyer.amount)}
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              buyer.status === "Check-in Feito"
                                ? "bg-emerald-500/15 text-emerald-300"
                                : buyer.status === "VIP"
                                  ? "bg-amber-500/15 text-amber-300"
                                  : "bg-violet-500/15 text-violet-300"
                            }`}
                          >
                            {buyer.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Direct Shortcuts to Totem, KDS, /parceiro and /promoter */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/totem/eclipse-open-air-bsb"
                className="flex items-center justify-between rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-cyan-950/60 to-[#11131C] p-4 hover:border-cyan-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
                    <MonitorSmartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Abrir Totem Autoatendimento ↗
                    </p>
                    <p className="text-xs text-slate-400">
                      Autoatendimento de bebidas, fichas e ingressos no evento
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-5 h-5 text-cyan-400 shrink-0" />
              </Link>

              <Link
                href="/kds/eclipse-open-air-bsb"
                className="flex items-center justify-between rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-950/50 to-[#11131C] p-4 hover:border-amber-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                    <ChefHat className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      Abrir KDS Cozinha/Bar ↗
                    </p>
                    <p className="text-xs text-slate-400">
                      Monitor de preparo em tempo real integrado às comandas
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-5 h-5 text-amber-400 shrink-0" />
              </Link>

              <Link
                href="/parceiro"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#11131C] p-4 hover:border-violet-500/50 transition-colors"
              >
                <div>
                  <p className="text-sm font-extrabold text-white">Painel Completo do Parceiro</p>
                  <p className="text-xs text-slate-400">
                    Criar eventos, cupons, mapa de setores e relatórios completos
                  </p>
                </div>
                <ExternalLink className="w-5 h-5 text-violet-400 shrink-0" />
              </Link>

              <Link
                href="/promoter"
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#11131C] p-4 hover:border-violet-500/50 transition-colors"
              >
                <div>
                  <p className="text-sm font-extrabold text-white">Portal de Promoters</p>
                  <p className="text-xs text-slate-400">
                    Acompanhar links rastreáveis, ranking e comissões em tempo real
                  </p>
                </div>
                <ExternalLink className="w-5 h-5 text-violet-400 shrink-0" />
              </Link>
            </div>
          </div>
        )}

        {/* MOOVA Pay (QR 15s), Cancela Estacionamento & Baixa Parcial de Bar */}
        <PortariaOperationsExtras />

        {/* Security footer notice */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-violet-400" />
            MOOVA Pro PWA · Operação segura com isolamento por PIN e cache offline local
          </span>
          <Link href="/" className="text-slate-400 hover:text-white underline underline-offset-4">
            Voltar para MOOVA B2C
          </Link>
        </footer>
      </main>
    </div>
  );
}
