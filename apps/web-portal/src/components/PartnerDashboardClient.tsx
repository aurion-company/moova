"use client";

import { useState } from "react";
import Link from "next/link";
import { BarSupplierManager } from "@/components/BarSupplierManager";
import { RestaurantScheduleIntegrationPanel } from "@/components/RestaurantScheduleIntegrationPanel";
import { PartnerPhotosIaPanel } from "@/components/PartnerPhotosIaPanel";
import { PartnerGrowthCrmPanel } from "@/components/PartnerGrowthCrmPanel";
import { PartnerTeamRbacPanel } from "@/components/PartnerTeamRbacPanel";
import { PartnerAiEventBuilderPanel } from "@/components/PartnerAiEventBuilderPanel";
import { PartnerByoGatewayPanel } from "@/components/PartnerByoGatewayPanel";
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
  Beer,
  TicketPercent,
  Palette,
  ExternalLink,
  CreditCard,
  Zap,
  QrCode,
  Minus,
  Copy,
  Trophy,
  Globe,
  Activity,
  Save,
  TrendingUp,
  Ticket,
  ScanLine,
  ShoppingBag,
  Truck,
  Package,
  Images,
  Link2,
  Trash2,
  Camera,
  Upload,
  Cloud,
  Mail,
  ShieldCheck,
  ScanFace,
  Send,
  Gift,
  FileText,
  Ban,
  Monitor,
  ChefHat,
  Smartphone,
  UserCheck,
  Clock,
  Download,
} from "lucide-react";
import {
  exportBorderoCsv,
  exportBorderoPdf,
  exportBuyersCsv,
  exportPromotersCsv,
} from "@/lib/partner-export";
import {
  calculateOrderSplit,
  simulateAnticipation,
  emitFiscalNfcePreview,
  type FeeAbsorptionMode,
  type FiscalNfceProvider,
  type FiscalNfceResponse,
} from "@moova/shared-types";
import type { HomeDataPayload } from "@/lib/home-data";
import {
  DEFAULT_BAR_MENU,
  formatBRL,
  type BarCategory,
  type BarMenuItem,
} from "@/lib/bar-digital-data";
import { LanguageSwitcherPill } from "@/components/LanguageSwitcherPill";
import { createPartnerEventWithAutoI18nAction } from "@/app/actions/admin-partner-actions";
import {
  PARTNER_I18N,
  useMoovaLang,
  type StoredTranslationsMap,
} from "@/lib/i18n";

type TopTab =
  | "EVENTS"
  | "BAR_PDV"
  | "MERCH_STORE"
  | "MOOVA_FOTOS"
  | "COUPONS"
  | "CRM_GROWTH"
  | "COURTESY_FISCAL"
  | "WHITE_LABEL"
  | "MY_PAGE"
  | "MARKETING"
  | "ANALYTICS"
  | "FINANCE";

type SideSection =
  | "OVERVIEW"
  | "SALES"
  | "DEMOGRAPHICS"
  | "TRAFFIC"
  | "RESERVATIONS";

interface PartnerCoupon {
  id: string;
  code: string;
  discountPercent: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  batchTarget: string;
  active: boolean;
}

interface EventBatchConfig {
  id: string;
  eventTitle: string;
  batchName: string;
  priceCents: number;
  turnRule: "STOCK" | "DATE";
  maxPerCpf: number;
  soldCount: number;
  capacity: number;
}

type CourtesyStatus = "Emitida" | "Utilizada" | "Expirada" | "Revogada";
type CourtesySector =
  | "Cortesia VIP"
  | "Imprensa"
  | "Passaporte"
  | "Backstage / Artista";

interface PartnerCourtesy {
  id: string;
  code: string;
  guestName: string;
  guestCpf: string;
  guestEmail: string;
  sector: CourtesySector;
  validUntil: string;
  status: CourtesyStatus;
}

const INITIAL_EVENT_BATCHES: EventBatchConfig[] = [
  {
    id: "batch-1",
    eventTitle: "Eclipse Open Air — BSB",
    batchName: "1º Lote Pista",
    priceCents: 11000,
    turnRule: "STOCK",
    maxPerCpf: 4,
    soldCount: 480,
    capacity: 500,
  },
  {
    id: "batch-2",
    eventTitle: "Eclipse Open Air — BSB",
    batchName: "Área VIP / Backstage",
    priceCents: 24000,
    turnRule: "STOCK",
    maxPerCpf: 2,
    soldCount: 162,
    capacity: 200,
  },
  {
    id: "batch-3",
    eventTitle: "Eclipse Open Air — BSB",
    batchName: "2º Lote Pista (Virada Programada)",
    priceCents: 14000,
    turnRule: "DATE",
    maxPerCpf: 6,
    soldCount: 95,
    capacity: 600,
  },
];

const INITIAL_COURTESIES: PartnerCourtesy[] = [
  {
    id: "cort-1",
    code: "CORT-4829",
    guestName: "Mariana Vasconcelos",
    guestCpf: "041.829.310-12",
    guestEmail: "mariana@correiodf.com.br",
    sector: "Imprensa",
    validUntil: "2026-08-22T23:59",
    status: "Emitida",
  },
  {
    id: "cort-2",
    code: "CORT-7315",
    guestName: "Thiago Albuquerque",
    guestCpf: "098.412.771-45",
    guestEmail: "thiago.albuquerque@gmail.com",
    sector: "Cortesia VIP",
    validUntil: "2026-08-22T22:00",
    status: "Utilizada",
  },
  {
    id: "cort-3",
    code: "CORT-1904",
    guestName: "Fernanda Rezende",
    guestCpf: "023.510.884-09",
    guestEmail: "fe.rezende@estudio.co",
    sector: "Passaporte",
    validUntil: "2026-08-10T20:00",
    status: "Expirada",
  },
];

interface PosSaleRecord {
  id: string;
  time: string;
  method: "PIX_POS" | "CARD_POS" | "CASHLESS";
  itemsSummary: string;
  totalCents: number;
}

type MerchCategory =
  | "Camiseta"
  | "Boné"
  | "Copo"
  | "Tirante"
  | "Brinde"
  | "Combo";

interface PartnerMerchProduct {
  id: string;
  name: string;
  category: MerchCategory;
  priceCents: number;
  comboDiscountCents: number;
  sizes: string;
  stock: number;
  active: boolean;
}

const INITIAL_MERCH_PRODUCTS: PartnerMerchProduct[] = [
  {
    id: "merch-1",
    name: "Camiseta Oficial ECLIPSE Oversized",
    category: "Camiseta",
    priceCents: 7990,
    comboDiscountCents: 1500,
    sizes: "P, M, G, GG",
    stock: 140,
    active: true,
  },
  {
    id: "merch-2",
    name: "Boné Trucker Oficial Bordado",
    category: "Boné",
    priceCents: 4990,
    comboDiscountCents: 1000,
    sizes: "Único",
    stock: 95,
    active: true,
  },
  {
    id: "merch-3",
    name: "Copo Eco Oficial 550ml",
    category: "Copo",
    priceCents: 1800,
    comboDiscountCents: 500,
    sizes: "Único",
    stock: 320,
    active: true,
  },
  {
    id: "merch-4",
    name: "Tirante VIP + Suporte Copo",
    category: "Tirante",
    priceCents: 2490,
    comboDiscountCents: 500,
    sizes: "Único",
    stock: 180,
    active: true,
  },
  {
    id: "merch-5",
    name: "Kit Brinde Oficial (Copo + Tirante + Adesivos)",
    category: "Brinde",
    priceCents: 3990,
    comboDiscountCents: 1000,
    sizes: "Único",
    stock: 60,
    active: false,
  },
];

const INITIAL_GALLERY_URLS: string[] = [
  "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800",
  "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800",
  "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800",
];

const INITIAL_COUPONS: PartnerCoupon[] = [
  {
    id: "cp-1",
    code: "ECLIPSE20",
    discountPercent: 20,
    expiresAt: "2026-08-15",
    usageLimit: 100,
    usedCount: 64,
    batchTarget: "2º Lote Pista",
    active: true,
  },
  {
    id: "cp-2",
    code: "VIPBSB15",
    discountPercent: 15,
    expiresAt: "2026-08-20",
    usageLimit: 50,
    usedCount: 31,
    batchTarget: "Área VIP / Backstage",
    active: true,
  },
  {
    id: "cp-3",
    code: "SQUAD10",
    discountPercent: 10,
    expiresAt: "2026-08-30",
    usageLimit: 200,
    usedCount: 118,
    batchTarget: "Todos os Lotes",
    active: true,
  },
];

const PROMOTER_RANKING = [
  {
    rank: 1,
    name: "Camila Nogueira",
    handle: "@camila.bsb",
    code: "CAMILA15",
    ticketsSold: 148,
    revenueCents: 2220000,
    commissionCents: 177600,
    conversionRate: "14,2%",
  },
  {
    rank: 2,
    name: "Lucas Ferraz",
    handle: "@lucasferraz",
    code: "FERRAZ10",
    ticketsSold: 112,
    revenueCents: 1680000,
    commissionCents: 134400,
    conversionRate: "11,8%",
  },
  {
    rank: 3,
    name: "Rafaela Mendes",
    handle: "@rafamendes",
    code: "RAFAVIP",
    ticketsSold: 94,
    revenueCents: 1457000,
    commissionCents: 116560,
    conversionRate: "10,9%",
  },
  {
    rank: 4,
    name: "Pedro Henrique",
    handle: "@ph.noite",
    code: "PHBSB",
    ticketsSold: 67,
    revenueCents: 971500,
    commissionCents: 77720,
    conversionRate: "8,7%",
  },
  {
    rank: 5,
    name: "Beatriz Alencar",
    handle: "@bia.alencar",
    code: "BIA10",
    ticketsSold: 51,
    revenueCents: 739500,
    commissionCents: 59160,
    conversionRate: "7,9%",
  },
];

const COLOR_PRESETS = [
  { label: "Violeta Moova", hex: "#8B5CF6" },
  { label: "Lima Neon", hex: "#A3E635" },
  { label: "Rosa Pulse", hex: "#EC4899" },
  { label: "Âmbar Gold", hex: "#F59E0B" },
  { label: "Ciano Club", hex: "#06B6D4" },
];

export function PartnerDashboardClient({ data }: { data: HomeDataPayload }) {
  const lang = useMoovaLang();
  const pt = PARTNER_I18N[lang];
  const [lastEventTranslations, setLastEventTranslations] =
    useState<StoredTranslationsMap | null>(null);
  const [isAutoTranslating, setIsAutoTranslating] = useState(false);
  const [topTab, setTopTab] = useState<TopTab>("ANALYTICS");
  const [sideSection, setSideSection] = useState<SideSection>("OVERVIEW");
  const [selectedEventId, setSelectedEventId] = useState<string>("ALL");
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventPublishMode, setNewEventPublishMode] = useState<
    "TICKETS" | "PROMO_ONLY"
  >("TICKETS");
  const [newEventTierPrice, setNewEventTierPrice] = useState("100");
  const [newEventBatchRule, setNewEventBatchRule] = useState<"STOCK" | "DATE">(
    "STOCK"
  );
  const [newEventCpfLimit, setNewEventCpfLimit] = useState<number>(4);
  const [eventBatches, setEventBatches] = useState<EventBatchConfig[]>(
    INITIAL_EVENT_BATCHES
  );
  const [feeMode, setFeeMode] = useState<FeeAbsorptionMode>("CLIENT_PAYS");

  // Estado Cortesias Nominais (Validade & Rastreamento)
  const [courtesies, setCourtesies] =
    useState<PartnerCourtesy[]>(INITIAL_COURTESIES);
  const [courtesyGuestName, setCourtesyGuestName] = useState("");
  const [courtesyGuestCpf, setCourtesyGuestCpf] = useState("");
  const [courtesyGuestEmail, setCourtesyGuestEmail] = useState("");
  const [courtesySector, setCourtesySector] =
    useState<CourtesySector>("Cortesia VIP");
  const [courtesyValidUntil, setCourtesyValidUntil] =
    useState("2026-08-25T23:59");
  const [copiedCourtesyCode, setCopiedCourtesyCode] = useState<string | null>(
    null
  );

  // Estado Emissão Fiscal NFC-e (Focus NFe / eNotas / PlugNotas)
  const [fiscalProvider, setFiscalProvider] =
    useState<FiscalNfceProvider>("FOCUS_NFE");
  const [fiscalCnpj, setFiscalCnpj] = useState("38.492.105/0001-84");
  const [fiscalIe, setFiscalIe] = useState("07.842.190/001-22");
  const [fiscalCscId, setFiscalCscId] = useState("000001");
  const [fiscalCscToken, setFiscalCscToken] = useState(
    "A9F4C2E1-8B7D-41E9-9C3A-MOOVA7721BSB"
  );
  const [fiscalEnvironment, setFiscalEnvironment] = useState<
    "HOMOLOGACAO" | "PRODUCAO"
  >("HOMOLOGACAO");
  const [fiscalApiKey, setFiscalApiKey] = useState(
    "fnfe_live_moova_bsb_9283746501"
  );
  const [fiscalAutoEmit, setFiscalAutoEmit] = useState(true);
  const [fiscalSavedAt, setFiscalSavedAt] = useState<string | null>(null);
  const [lastNfcePreview, setLastNfcePreview] =
    useState<FiscalNfceResponse | null>(null);
  const [anticipationDays, setAnticipationDays] = useState(15);
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  // Estado Bar Digital & Smart POS
  const [barMenu, setBarMenu] = useState<BarMenuItem[]>(DEFAULT_BAR_MENU);
  const [barSubMode, setBarSubMode] = useState<"CATALOG" | "SMART_POS">(
    "CATALOG"
  );
  const [barRevenueCents, setBarRevenueCents] = useState(3482000);
  const [barOrdersCount, setBarOrdersCount] = useState(418);
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] =
    useState<BarCategory>("Drinks");
  const [newItemPrice, setNewItemPrice] = useState("32");
  const [newItemStock, setNewItemStock] = useState("80");
  const [newItemBadge, setNewItemBadge] = useState("");
  const [posCart, setPosCart] = useState<Record<string, number>>({});
  const [posPaymentMethod, setPosPaymentMethod] = useState<
    "PIX_POS" | "CARD_POS" | "CASHLESS"
  >("PIX_POS");
  const [posSales, setPosSales] = useState<PosSaleRecord[]>([
    {
      id: "POS-9041",
      time: "22:14",
      method: "PIX_POS",
      itemsSummary: "2x Heineken Long Neck + 1x Gin Tônica",
      totalCents: 7000,
    },
    {
      id: "POS-9040",
      time: "22:09",
      method: "CARD_POS",
      itemsSummary: "1x Balde 6x Heineken Long Neck",
      totalCents: 9600,
    },
  ]);

  // Estado Cupons & Promoters
  const [coupons, setCoupons] = useState<PartnerCoupon[]>(INITIAL_COUPONS);
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponDiscount, setNewCouponDiscount] = useState("20");
  const [newCouponExpiry, setNewCouponExpiry] = useState("2026-09-01");
  const [newCouponLimit, setNewCouponLimit] = useState("100");
  const [newCouponBatch, setNewCouponBatch] = useState("Todos os Lotes");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Estado White Label & Pixels
  const [wlPrimaryColor, setWlPrimaryColor] = useState("#8B5CF6");
  const [wlSlug, setWlSlug] = useState("eclipse-producoes");
  const [wlInstagram, setWlInstagram] = useState("@eclipse.producoes");
  const [metaPixelId, setMetaPixelId] = useState("1492837465019283");
  const [ga4Id, setGa4Id] = useState("G-8X92KLP4M1");
  const [tiktokPixelId, setTiktokPixelId] = useState("C9K2M8P4Q7R1T5V3");
  const [wlSavedAt, setWlSavedAt] = useState<string | null>(null);

  // Estado Loja & Merch + Galeria de Edições Anteriores
  const [allowEventPickup, setAllowEventPickup] = useState(true);
  const [allowHomeDelivery, setAllowHomeDelivery] = useState(true);
  const [producerDeliveryFee, setProducerDeliveryFee] = useState("19.90");
  const [merchProducts, setMerchProducts] = useState<PartnerMerchProduct[]>(
    INITIAL_MERCH_PRODUCTS
  );
  const [newMerchName, setNewMerchName] = useState("");
  const [newMerchCategory, setNewMerchCategory] =
    useState<MerchCategory>("Camiseta");
  const [newMerchPrice, setNewMerchPrice] = useState("79.90");
  const [newMerchComboDiscount, setNewMerchComboDiscount] = useState("15.00");
  const [newMerchSizes, setNewMerchSizes] = useState("P, M, G, GG");
  const [newMerchStock, setNewMerchStock] = useState("100");

  // Galeria de Edições Anteriores & Links da Festa
  const [partyOfficialLink, setPartyOfficialLink] = useState(
    "https://eclipseopenair.com.br"
  );
  const [partyGroupLink, setPartyGroupLink] = useState(
    "https://chat.whatsapp.com/eclipse-bsb-vip"
  );
  const [galleryUrls, setGalleryUrls] = useState<string[]>(INITIAL_GALLERY_URLS);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [gallerySavedAt, setGallerySavedAt] = useState<string | null>(null);

  // Estado MOOVA Fotos (IA Facial 128d + Cloudflare R2)
  const [photoModel, setPhotoModel] = useState<"SPLIT_PUBLIC" | "SPONSORED_FREE">(
    "SPLIT_PUBLIC"
  );
  const [photoSinglePrice, setPhotoSinglePrice] = useState("12.00");
  const [photoCombo3Price, setPhotoCombo3Price] = useState("24.90");
  const [photoAllPackPrice, setPhotoAllPackPrice] = useState("39.90");
  const [photoPartnerSplitPct, setPhotoPartnerSplitPct] = useState(65);
  const [sponsoredBrandLabel, setSponsoredBrandLabel] = useState(
    "Eclipse Produções + Heineken"
  );
  const [r2IndexedPhotos, setR2IndexedPhotos] = useState(1840);
  const [r2BatchesCount, setR2BatchesCount] = useState(4);
  const [r2LastUploadAt, setR2LastUploadAt] = useState<string | null>("22:18");
  const [lgpdNotifiedCount, setLgpdNotifiedCount] = useState(412);
  const [lgpdLastDispatchAt, setLgpdLastDispatchAt] = useState<string | null>(
    null
  );

  const singlePhotoValueCents = Math.max(
    100,
    Math.round((Number(photoSinglePrice.replace(",", ".")) || 12) * 100)
  );
  const pixFeeCents = Math.round(singlePhotoValueCents * 0.01);
  const photoNetAfterPixCents = Math.max(0, singlePhotoValueCents - pixFeeCents);
  const photoPartnerShareCents = Math.round(
    (photoNetAfterPixCents * photoPartnerSplitPct) / 100
  );
  const photoMoovaShareCents = Math.max(
    0,
    photoNetAfterPixCents - photoPartnerShareCents
  );
  const photoMoovaSplitPct = 100 - photoPartnerSplitPct;

  const previewSplit = calculateOrderSplit({
    ticketNetAmountCents: Math.max(
      0,
      Math.round(Number(newEventTierPrice || 0) * 100)
    ),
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

  // KPIs Unificados (Bilheteria + Bar Digital/PDV + Check-ins)
  const ticketingRevenueCents = Math.round(12845000 * multiplier);
  const ticketsSoldCount = Math.round(1240 * multiplier);
  const checkinsCount = Math.round(982 * multiplier);
  const currentBarRevenueCents = Math.round(barRevenueCents * multiplier);
  const unifiedRevenueCents = ticketingRevenueCents + currentBarRevenueCents;

  const recencyRows = [
    { label: "< 3 meses", count: Math.round(3741 * multiplier), pct: "37%" },
    { label: "3 a 6 meses", count: Math.round(5201 * multiplier), pct: "50%" },
    { label: "6 a 12 meses", count: Math.round(1954 * multiplier), pct: "19%" },
    { label: "12 a 24 meses", count: Math.round(1227 * multiplier), pct: "12%" },
    { label: "> 24 meses", count: Math.round(614 * multiplier), pct: "6%" },
  ];

  async function handleQuickCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const titleToCreate = newEventTitle.trim();

    if (newEventPublishMode === "PROMO_ONLY") {
      setCreatedBanner(
        `Festa "${titleToCreate}" publicada em Modo Divulgação na página /locais da sua casa (sem venda de ingressos)!`
      );
      setNewEventTitle("");
      return;
    }

    const priceCents = Math.max(
      100,
      Math.round(Number(newEventTierPrice || 0) * 100)
    );
    const batchId = `batch-${Date.now()}`;
    const createdBatch: EventBatchConfig = {
      id: batchId,
      eventTitle: titleToCreate,
      batchName: "1º Lote",
      priceCents,
      turnRule: newEventBatchRule,
      maxPerCpf: newEventCpfLimit,
      soldCount: 0,
      capacity: 300,
    };
    setEventBatches((prev) => [createdBatch, ...prev]);
    setNewEventTitle("");

    setIsAutoTranslating(true);
    try {
      const res = await createPartnerEventWithAutoI18nAction({
        title: titleToCreate,
        category: "Festas & Shows",
        description: `${titleToCreate} — ingressos oficiais com virada automática de lote e cashback Moovs.`,
        venueName: "BSB Pulse Arena",
        neighborhood: "Asa Sul",
        tiers: [
          {
            id: batchId,
            name: "1º Lote",
            priceCents,
            quantityTotal: 300,
          },
        ],
      });
      setLastEventTranslations(res.translationsJson);
      setCreatedBanner(
        `Evento "${titleToCreate}" criado com 1º Lote (${formatBRL(priceCents)}) + tradução automática EN ("${res.translationsJson.en?.title ?? titleToCreate}") e ES ("${res.translationsJson.es?.title ?? titleToCreate}") salva!`
      );
    } finally {
      setIsAutoTranslating(false);
    }
  }

  function handleIssueCourtesy(e: React.FormEvent) {
    e.preventDefault();
    if (!courtesyGuestName.trim() || !courtesyGuestCpf.trim()) return;
    const code = `CORT-${Math.floor(1000 + Math.random() * 9000)}`;
    const issued: PartnerCourtesy = {
      id: `cort-${Date.now()}`,
      code,
      guestName: courtesyGuestName.trim(),
      guestCpf: courtesyGuestCpf.trim(),
      guestEmail: courtesyGuestEmail.trim() || "convidado@moovatickets.com.br",
      sector: courtesySector,
      validUntil: courtesyValidUntil,
      status: "Emitida",
    };
    setCourtesies((prev) => [issued, ...prev]);
    setCreatedBanner(
      `Cortesia nominal ${issued.code} (${issued.sector}) emitida para ${issued.guestName} (CPF ${issued.guestCpf})!`
    );
    setCourtesyGuestName("");
    setCourtesyGuestCpf("");
    setCourtesyGuestEmail("");
  }

  function handleCopyCourtesyLink(code: string) {
    const url = `https://moovatickets.com.br/cortesia/${code}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedCourtesyCode(code);
    setTimeout(() => setCopiedCourtesyCode(null), 1800);
  }

  function handleRevokeCourtesy(id: string) {
    setCourtesies((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Revogada" } : c))
    );
  }

  function handleSaveFiscalConfig(e: React.FormEvent) {
    e.preventDefault();
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setFiscalSavedAt(now);
    const providerLabel =
      fiscalProvider === "FOCUS_NFE"
        ? "Focus NFe"
        : fiscalProvider === "ENOTAS"
          ? "eNotas"
          : "PlugNotas";
    setCreatedBanner(
      `Configuração Fiscal NFC-e (${providerLabel} • ${
        fiscalEnvironment === "HOMOLOGACAO" ? "Homologação" : "Produção"
      }) salva com sucesso às ${now}!`
    );
  }

  function handleEmitTestNfce() {
    const preview = emitFiscalNfcePreview({
      provider: fiscalProvider,
      cnpj: fiscalCnpj,
      orderRef: `PDV-TESTE-${Date.now().toString().slice(-4)}`,
      totalCents: 7490,
      environment: fiscalEnvironment,
      itemsCount: 3,
    });
    setLastNfcePreview(preview);
    setCreatedBanner(
      `NFC-e de Teste autorizada na SEFAZ (${preview.environment})! Protocolo ${preview.protocol}.`
    );
  }

  function handleAddBarItem(e: React.FormEvent) {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const priceCents = Math.max(
      100,
      Math.round(Number(newItemPrice || 0) * 100)
    );
    const stockQty = Math.max(1, Math.round(Number(newItemStock || 50)));
    const presalePriceCents = Math.round(priceCents * 0.85);
    const newItem: BarMenuItem = {
      id: `bar-custom-${Date.now()}`,
      sku: `NEW-${String(barMenu.length + 1).padStart(3, "0")}`,
      name: newItemName.trim(),
      description: "Item cadastrado via Painel do Produtor (Bar Digital & PDV).",
      category: newItemCategory,
      priceCents,
      onSitePriceCents: priceCents,
      presalePriceCents,
      presaleDiscountPercent: 15,
      presaleEnabled: true,
      stockQty,
      available: true,
      isAlcoholic:
        newItemCategory === "Cervejas" ||
        newItemCategory === "Drinks" ||
        newItemCategory === "Combos",
      isCombo: newItemCategory === "Combos",
      badge: newItemBadge.trim() || undefined,
      pickupStation: "Bar Pista Central",
      photoUrl:
        "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=500&auto=format&fit=crop&q=80",
    };
    setBarMenu((prev) => [newItem, ...prev]);
    setCreatedBanner(
      `Item "${newItem.name}" (${formatBRL(priceCents)}) adicionado ao Bar Digital e sincronizado com o Smart POS!`
    );
    setNewItemName("");
    setNewItemBadge("");
  }

  function adjustBarStock(id: string, delta: number) {
    setBarMenu((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stockQty: Math.max(0, item.stockQty + delta) }
          : item
      )
    );
  }

  function toggleBarAvailability(id: string) {
    setBarMenu((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item
      )
    );
  }

  function addPosItem(id: string) {
    setPosCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  function removePosItem(id: string) {
    setPosCart((prev) => {
      const next = (prev[id] ?? 0) - 1;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  }

  const posCartEntries = Object.entries(posCart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = barMenu.find((m) => m.id === id);
      return item ? { item, qty } : null;
    })
    .filter(Boolean) as { item: BarMenuItem; qty: number }[];

  const posTotalCents = posCartEntries.reduce(
    (sum, entry) => sum + entry.item.priceCents * entry.qty,
    0
  );

  function handleCompletePosSale() {
    if (posCartEntries.length === 0) return;

    const summary = posCartEntries
      .map((e) => `${e.qty}x ${e.item.name}`)
      .join(" + ");
    const time = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const saleId = `POS-${Math.floor(1000 + Math.random() * 9000)}`;

    // Atualiza estoque
    setBarMenu((prev) =>
      prev.map((item) => {
        const soldQty = posCart[item.id] ?? 0;
        if (!soldQty) return item;
        return { ...item, stockQty: Math.max(0, item.stockQty - soldQty) };
      })
    );

    // Incrementa faturamento unificado do Bar Digital / PDV
    setBarRevenueCents((prev) => prev + posTotalCents);
    setBarOrdersCount((prev) => prev + 1);

    setPosSales((prev) => [
      {
        id: saleId,
        time,
        method: posPaymentMethod,
        itemsSummary: summary,
        totalCents: posTotalCents,
      },
      ...prev,
    ]);
    setPosCart({});
    setCreatedBanner(
      `Venda Smart POS ${saleId} aprovada (${formatBRL(posTotalCents)})! Faturamento Bar Digital/PDV atualizado em tempo real.`
    );
  }

  function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = newCouponCode.trim().toUpperCase().replace(/\s+/g, "");
    if (!cleaned) return;
    const discount = Math.min(90, Math.max(5, Number(newCouponDiscount || 10)));
    const limit = Math.max(1, Number(newCouponLimit || 50));

    const coupon: PartnerCoupon = {
      id: `cp-${Date.now()}`,
      code: cleaned,
      discountPercent: discount,
      expiresAt: newCouponExpiry,
      usageLimit: limit,
      usedCount: 0,
      batchTarget: newCouponBatch,
      active: true,
    };
    setCoupons((prev) => [coupon, ...prev]);
    setCreatedBanner(
      `Cupom ${coupon.code} (-${coupon.discountPercent}%) criado para "${coupon.batchTarget}" com limite de ${coupon.usageLimit} usos!`
    );
    setNewCouponCode("");
  }

  function toggleCouponActive(id: string) {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
  }

  function handleCopyCoupon(code: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  }

  function handleSaveWhiteLabel(e: React.FormEvent) {
    e.preventDefault();
    const sanitizedSlug =
      wlSlug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-") || "eclipse-producoes";
    setWlSlug(sanitizedSlug);
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setWlSavedAt(now);
    setCreatedBanner(
      `Configurações White Label (/p/${sanitizedSlug}) e Pixels (Meta, GA4, TikTok) salvas com sucesso às ${now}!`
    );
  }

  function handleAddMerchProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newMerchName.trim()) return;
    const priceCents = Math.max(
      100,
      Math.round(Number(newMerchPrice.replace(",", ".") || 0) * 100)
    );
    const comboDiscountCents = Math.max(
      0,
      Math.min(
        priceCents - 100,
        Math.round(Number(newMerchComboDiscount.replace(",", ".") || 0) * 100)
      )
    );
    const stock = Math.max(1, Math.round(Number(newMerchStock || 50)));
    const created: PartnerMerchProduct = {
      id: `merch-${Date.now()}`,
      name: newMerchName.trim(),
      category: newMerchCategory,
      priceCents,
      comboDiscountCents,
      sizes: newMerchSizes.trim() || "Único",
      stock,
      active: true,
    };
    setMerchProducts((prev) => [created, ...prev]);
    setCreatedBanner(
      `Produto "${created.name}" (${formatBRL(priceCents)}) publicado na Loja & Merch do evento!`
    );
    setNewMerchName("");
  }

  function adjustMerchStock(id: string, delta: number) {
    setMerchProducts((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item
      )
    );
  }

  function toggleMerchActive(id: string) {
    setMerchProducts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      )
    );
  }

  function handleAddGalleryUrl() {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setGalleryUrls((prev) => [...prev, trimmed]);
    setNewGalleryUrl("");
  }

  function handleRemoveGalleryUrl(index: number) {
    setGalleryUrls((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleSaveGalleryAndLinks(e: React.FormEvent) {
    e.preventDefault();
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setGallerySavedAt(now);
    setCreatedBanner(
      `Links oficiais e Galeria de Edições Anteriores (${galleryUrls.length} fotos) salvos com sucesso às ${now}!`
    );
  }

  function handleUploadR2Batch() {
    const addedPhotos = 120;
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setR2IndexedPhotos((prev) => prev + addedPhotos);
    setR2BatchesCount((prev) => prev + 1);
    setR2LastUploadAt(now);
    setCreatedBanner(
      `Lote +${addedPhotos} fotos enviado para Cloudflare R2 (Egress R$ 0) às ${now}! Marca d'água Anti-IA gerada (960px WebP) + Originais 4K no R2 privado.`
    );
  }

  function handleDispatchLgpdEmails() {
    const dispatched = 186;
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLgpdNotifiedCount((prev) => prev + dispatched);
    setLgpdLastDispatchAt(now);
    setCreatedBanner(
      `Aurion Co. Mail disparou ${dispatched} notificações LGPD com link autenticado por token às ${now}!`
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] flex flex-col">
      {/* TOP NAVIGATION BAR (ESTILO SMARTBOARD) */}
      <header className="h-14 bg-[#111114] border-b border-white/5 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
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

          <nav className="flex items-center gap-1 sm:gap-1.5">
            {(
              [
                { id: "ANALYTICS", label: pt.topTabs.ANALYTICS, icon: BarChart3 },
                { id: "EVENTS", label: pt.topTabs.EVENTS, icon: Calendar },
                { id: "BAR_PDV", label: pt.topTabs.BAR_PDV, icon: Beer },
                { id: "MERCH_STORE", label: pt.topTabs.MERCH_STORE, icon: ShoppingBag },
                {
                  id: "MOOVA_FOTOS",
                  label: pt.topTabs.MOOVA_FOTOS,
                  icon: Camera,
                },
                {
                  id: "COUPONS",
                  label: pt.topTabs.COUPONS,
                  icon: TicketPercent,
                },
                {
                  id: "CRM_GROWTH",
                  label: pt.topTabs.CRM_GROWTH,
                  icon: Sparkles,
                },
                {
                  id: "COURTESY_FISCAL",
                  label: pt.topTabs.COURTESY_FISCAL,
                  icon: FileText,
                },
                {
                  id: "WHITE_LABEL",
                  label: pt.topTabs.WHITE_LABEL,
                  icon: Palette,
                },
                { id: "MARKETING", label: pt.topTabs.MARKETING, icon: Megaphone },
                { id: "FINANCE", label: pt.topTabs.FINANCE, icon: Landmark },
                { id: "MY_PAGE", label: pt.topTabs.MY_PAGE, icon: Store },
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
                      ? "text-violet-300 bg-violet-500/15 border border-violet-500/30"
                      : "text-zinc-400 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Direita: Idioma + News, Help, Organizer */}
        <div className="flex items-center gap-3 text-xs text-zinc-400 shrink-0">
          <LanguageSwitcherPill isDark />
          <div className="hidden xl:flex items-center gap-4">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>
                {lang === "en" ? "Updates" : lang === "es" ? "Novedades" : "Novidades"}
              </span>
              <span className="w-4 h-4 rounded-full bg-violet-600 text-[10px] font-bold text-white flex items-center justify-center">
                3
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
        </div>
      </header>

      {/* BODY: SIDEBAR + MAIN CONTENT */}
      <div className="flex-1 flex">
        {/* LEFT SIDEBAR */}
        <aside className="hidden md:flex w-60 bg-[#0E0E11] border-r border-white/5 flex-col py-6 shrink-0">
          <p className="px-6 text-sm font-bold text-zinc-200 mb-6">
            {pt.topTabs[topTab]}
          </p>

          <div className="space-y-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setSideSection("SALES");
                setTopTab("ANALYTICS");
              }}
              className={`w-full text-left px-6 py-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                sideSection === "SALES" && topTab === "ANALYTICS"
                  ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>{pt.sideSections.SALES}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            <div className="pt-2">
              <p className="px-6 py-1.5 text-[11px] font-semibold text-violet-400">
                {lang === "en" ? "Community" : lang === "es" ? "Comunidad" : "Comunidade"}
              </p>
              {(
                [
                  { id: "OVERVIEW", label: pt.sideSections.OVERVIEW },
                  { id: "DEMOGRAPHICS", label: pt.sideSections.DEMOGRAPHICS },
                  { id: "TRAFFIC", label: pt.sideSections.TRAFFIC },
                  { id: "RESERVATIONS", label: pt.sideSections.RESERVATIONS },
                ] as const
              ).map((sub) => {
                const active =
                  sideSection === sub.id && topTab === "ANALYTICS";
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setSideSection(sub.id);
                      setTopTab("ANALYTICS");
                    }}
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

            {/* Atalhos rápidos das operações ao vivo */}
            <div className="pt-4 border-t border-white/5 mt-4">
              <p className="px-6 py-1.5 text-[11px] font-semibold text-lime-400">
                Operação & Crescimento
              </p>
              <button
                type="button"
                onClick={() => setTopTab("BAR_PDV")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "BAR_PDV"
                    ? "bg-lime-400/10 text-lime-300 border-r-2 border-lime-400 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Bar Digital & Smart POS
              </button>
              <button
                type="button"
                onClick={() => setTopTab("MERCH_STORE")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "MERCH_STORE"
                    ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Loja & Merch Oficial
              </button>
              <button
                type="button"
                onClick={() => setTopTab("MOOVA_FOTOS")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "MOOVA_FOTOS"
                    ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                MOOVA Fotos (IA + R2)
              </button>
              <button
                type="button"
                onClick={() => setTopTab("COUPONS")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "COUPONS"
                    ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Cupons & Ranking Promoters
              </button>
              <button
                type="button"
                onClick={() => setTopTab("CRM_GROWTH")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "CRM_GROWTH"
                    ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                CRM, NPS &amp; Certificados
              </button>
              <button
                type="button"
                onClick={() => setTopTab("COURTESY_FISCAL")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "COURTESY_FISCAL"
                    ? "bg-lime-400/10 text-lime-300 border-r-2 border-lime-400 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Cortesias & Fiscal (NFC-e)
              </button>
              <button
                type="button"
                onClick={() => setTopTab("WHITE_LABEL")}
                className={`w-full text-left pl-9 pr-6 py-2.5 cursor-pointer transition-colors ${
                  topTab === "WHITE_LABEL" || topTab === "MY_PAGE"
                    ? "bg-violet-500/10 text-violet-300 border-r-2 border-violet-500 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                White Label & Pixels
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl space-y-6">
          {sideSection === "RESERVATIONS" && topTab === "ANALYTICS" && (
            <RestaurantScheduleIntegrationPanel
              venueSlug="casa-cerrado-contemporaneo-asa-sul"
              darkMode
            />
          )}

          {/* KPI UNIFICADO NO TOPO (BILHETERIA + BAR DIGITAL / PDV + CHECK-INS) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-xl bg-gradient-to-br from-violet-600/20 via-[#141418] to-[#141418] border border-violet-500/30 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-violet-300">
                <span>Faturamento Unificado</span>
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <p className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {formatBRL(unifiedRevenueCents)}
              </p>
              <p className="text-[11px] text-zinc-400">
                Bilheteria + Bar Digital / PDV
              </p>
            </div>

            <div className="rounded-xl bg-[#141418] border border-white/10 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                <span>Bilheteria (Ingressos)</span>
                <Ticket className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <p className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {formatBRL(ticketingRevenueCents)}
              </p>
              <p className="text-[11px] text-zinc-400">
                {ticketsSoldCount.toLocaleString("pt-BR")} ingressos vendidos
              </p>
            </div>

            <div className="rounded-xl bg-[#141418] border border-lime-400/25 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-lime-300">
                <span>Bar Digital / PDV</span>
                <Beer className="w-3.5 h-3.5" />
              </div>
              <p className="text-xl sm:text-2xl font-black text-lime-300 tracking-tight">
                {formatBRL(currentBarRevenueCents)}
              </p>
              <p className="text-[11px] text-zinc-400">
                {Math.round(barOrdersCount * multiplier)} pedidos • Ticket médio{" "}
                {formatBRL(
                  Math.round(
                    currentBarRevenueCents /
                      Math.max(1, Math.round(barOrdersCount * multiplier))
                  )
                )}
              </p>
            </div>

            <div className="rounded-xl bg-[#141418] border border-white/10 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                <span>Check-ins Portaria</span>
                <ScanLine className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <p className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {checkinsCount.toLocaleString("pt-BR")}{" "}
                <span className="text-xs font-semibold text-zinc-500">
                  / {ticketsSoldCount.toLocaleString("pt-BR")}
                </span>
              </p>
              <p className="text-[11px] text-emerald-400 font-semibold">
                {Math.round((checkinsCount / Math.max(1, ticketsSoldCount)) * 100)}
                % validados offline-first
              </p>
            </div>
          </section>

          {createdBanner && (
            <div className="rounded-xl bg-lime-400/10 border border-lime-400/30 px-4 py-3 text-xs text-lime-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{createdBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setCreatedBanner(null)}
                className="text-[11px] text-lime-300/80 hover:text-lime-200 font-bold cursor-pointer"
              >
                Fechar
              </button>
            </div>
          )}

          {topTab === "MOOVA_FOTOS" ? (
            /* ABA FOTOS & IA (UPLOAD R2 PRESIGNED + MARCA D'ÁGUA ANTI-IA + MATCH FACIAL) */
            <div className="space-y-6">
              <PartnerPhotosIaPanel />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-300 uppercase tracking-wider">
                    <Camera className="w-3.5 h-3.5" /> Reconhecimento Facial 128d · Cloudflare R2
                  </span>
                  <h1 className="text-2xl font-bold tracking-tight mt-1">
                    MOOVA Fotos (IA + R2)
                  </h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Configure o modelo comercial, suba lotes em 4K com egress zero e notifique os presentes automaticamente via Aurion Co. Mail.
                  </p>
                </div>

                <Link
                  href="/fotos"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors shrink-0"
                >
                  <span>Abrir Galeria Pública /fotos ↗</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* 1. SELETOR DE MODELO COMERCIAL */}
              <div className="rounded-xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-violet-400" />
                      Modelo Comercial da Galeria
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Escolha entre monetizar foto a foto com split automático ou oferecer galeria gratuita patrocinada.
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 w-fit">
                    {photoModel === "SPLIT_PUBLIC"
                      ? `Modo A ativo · Split ${photoPartnerSplitPct}/${photoMoovaSplitPct}`
                      : "Modo B ativo · Taxa fixa R$ 199,00"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setPhotoModel("SPLIT_PUBLIC")}
                    className={`text-left rounded-xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                      photoModel === "SPLIT_PUBLIC"
                        ? "bg-violet-600/15 border-violet-500/50 ring-1 ring-violet-500/30"
                        : "bg-[#0E0E11] border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        Modo A — Venda ao Público (Split Fotógrafo/Produtora × MOOVA)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-300 shrink-0">
                        Receita Extra
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      Custo zero para a produtora. O público compra fotos avulsas ou pacotes via Pix e o repasse é dividido automaticamente.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPhotoModel("SPONSORED_FREE")}
                    className={`text-left rounded-xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                      photoModel === "SPONSORED_FREE"
                        ? "bg-violet-600/15 border-violet-500/50 ring-1 ring-violet-500/30"
                        : "bg-[#0E0E11] border-white/10 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        Modo B — Galeria Gratuita Patrocinada (B2B Fixo)
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 shrink-0">
                        R$ 199,00 / evento
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      Download gratuito em 4K para o público com branding da produtora ou patrocinador, IA facial e disparos de e-mail inclusos.
                    </p>
                  </button>
                </div>

                {photoModel === "SPLIT_PUBLIC" ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
                    {/* Preços e Slider de Split */}
                    <div className="lg:col-span-7 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="block space-y-1.5">
                          <span className="text-[11px] font-semibold text-zinc-400">
                            Foto Avulsa (R$)
                          </span>
                          <input
                            type="text"
                            value={photoSinglePrice}
                            onChange={(e) => setPhotoSinglePrice(e.target.value)}
                            className="w-full rounded-lg bg-[#0E0E11] border border-white/10 px-3 py-2 text-sm font-bold text-white outline-none focus:border-violet-500"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-[11px] font-semibold text-zinc-400">
                            Combo 3 Fotos (R$)
                          </span>
                          <input
                            type="text"
                            value={photoCombo3Price}
                            onChange={(e) => setPhotoCombo3Price(e.target.value)}
                            className="w-full rounded-lg bg-[#0E0E11] border border-white/10 px-3 py-2 text-sm font-bold text-white outline-none focus:border-violet-500"
                          />
                        </label>
                        <label className="block space-y-1.5">
                          <span className="text-[11px] font-semibold text-zinc-400">
                            Pacote Todas (R$)
                          </span>
                          <input
                            type="text"
                            value={photoAllPackPrice}
                            onChange={(e) => setPhotoAllPackPrice(e.target.value)}
                            className="w-full rounded-lg bg-[#0E0E11] border border-white/10 px-3 py-2 text-sm font-bold text-white outline-none focus:border-violet-500"
                          />
                        </label>
                      </div>

                      <div className="rounded-xl bg-[#0E0E11] border border-white/10 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-zinc-300">
                            Split Automático (Fotógrafo/Produtora × MOOVA)
                          </span>
                          <span className="font-mono font-bold text-violet-300">
                            Fotógrafo/Produtora {photoPartnerSplitPct}% / MOOVA{" "}
                            {photoMoovaSplitPct}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={40}
                          max={85}
                          step={1}
                          value={photoPartnerSplitPct}
                          onChange={(e) =>
                            setPhotoPartnerSplitPct(Number(e.target.value))
                          }
                          className="w-full accent-violet-500 cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[11px] text-zinc-500">
                          <span>40% Parceiro</span>
                          <span>Padrão recomendado: 65% / 35%</span>
                          <span>85% Parceiro</span>
                        </div>
                      </div>
                    </div>

                    {/* Simulação em Tempo Real via Pix */}
                    <div className="lg:col-span-5 rounded-xl bg-gradient-to-br from-violet-600/15 via-[#0E0E11] to-[#0E0E11] border border-violet-500/30 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">
                          Simulação em Tempo Real (Pix)
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                          Split Instantâneo
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        Cálculo transparente para 1 foto avulsa paga via Pix:
                      </p>
                      <div className="space-y-2 text-xs pt-1">
                        <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                          <span className="text-zinc-400">Valor da foto avulsa</span>
                          <span className="font-mono font-bold text-white">
                            {formatBRL(singlePhotoValueCents)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                          <span className="text-zinc-400">Taxa Pix (~1%)</span>
                          <span className="font-mono text-amber-300">
                            - {formatBRL(pixFeeCents)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                          <span className="text-zinc-200 font-semibold">
                            Repasse Fotógrafo/Produtora ({photoPartnerSplitPct}%)
                          </span>
                          <span className="font-mono font-black text-lime-300">
                            {formatBRL(photoPartnerShareCents)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-1.5">
                          <span className="text-zinc-300">
                            Receita Bruta MOOVA ({photoMoovaSplitPct}%)
                          </span>
                          <span className="font-mono font-bold text-violet-300">
                            {formatBRL(photoMoovaShareCents)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#0E0E11] border border-violet-500/30 p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-7 space-y-2.5">
                      <div className="inline-flex items-center gap-2 text-xs font-bold text-lime-300">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Taxa Fixa Única: R$ 199,00 por evento</span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Ideal para festivais patrocinados e ativações de marca. Inclui{" "}
                        <strong className="text-white">
                          hospedagem Cloudflare R2 com egress zero
                        </strong>
                        , indexação por{" "}
                        <strong className="text-white">IA facial (128d)</strong>,
                        disparos de e-mail via Aurion Co. Mail e{" "}
                        <strong className="text-white">
                          branding completo da produtora/patrocinador
                        </strong>{" "}
                        em cada página e download.
                      </p>
                      <label className="block pt-1 space-y-1.5 max-w-md">
                        <span className="text-[11px] font-semibold text-zinc-400">
                          Assinatura / Patrocinador exibido na galeria gratuita
                        </span>
                        <input
                          type="text"
                          value={sponsoredBrandLabel}
                          onChange={(e) => setSponsoredBrandLabel(e.target.value)}
                          className="w-full rounded-lg bg-[#141418] border border-white/10 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-violet-500"
                        />
                      </label>
                    </div>
                    <div className="lg:col-span-5 rounded-xl bg-[#141418] border border-white/10 p-4 space-y-2 text-xs">
                      <p className="text-zinc-400">Resumo B2B Fixo</p>
                      <p className="text-2xl font-black text-white">R$ 199,00</p>
                      <p className="text-[11px] text-emerald-400 font-semibold">
                        Download 4K liberado grátis para 100% do público
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Marca exibida: <span className="text-zinc-200 font-semibold">{sponsoredBrandLabel}</span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. UPLOAD CLOUDFLARE R2 & IA FACIAL 128D + 3. DISPARO AURION CO. MAIL LGPD */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Card Cloudflare R2 + IA Facial */}
                <div className="rounded-xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <Cloud className="w-4 h-4 text-cyan-400" />
                        Upload Cloudflare R2 &amp; IA Facial (128d)
                      </h2>
                      <p className="text-xs text-zinc-400 mt-1">
                        Indexação vetorial 128d automática com proteção anti-print e armazenamento de originais em bucket privado.
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0">
                      Egress R$ 0
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-lg bg-[#0E0E11] border border-white/5 p-3">
                      <p className="text-[10px] text-zinc-400">Fotos Indexadas</p>
                      <p className="text-lg font-black text-white mt-0.5">
                        {r2IndexedPhotos.toLocaleString("pt-BR")}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#0E0E11] border border-white/5 p-3">
                      <p className="text-[10px] text-zinc-400">Lotes no R2</p>
                      <p className="text-lg font-black text-violet-300 mt-0.5">
                        {r2BatchesCount}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#0E0E11] border border-white/5 p-3">
                      <p className="text-[10px] text-zinc-400">Vetores IA</p>
                      <p className="text-lg font-black text-lime-300 mt-0.5">
                        128d
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 flex items-start gap-2.5">
                    <ScanFace className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-emerald-300">
                        Marca d&apos;água Anti-IA gerada (960px WebP) + Originais 4K no R2 privado
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Última sincronização com bucket R2:{" "}
                        <span className="text-zinc-200 font-semibold">
                          {r2LastUploadAt ?? "Aguardando"}
                        </span>{" "}
                        · Originais liberados via Signed URL temporária após Pix.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleUploadR2Batch}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Subir Lote de Fotos para Cloudflare R2 (Egress R$ 0)</span>
                  </button>
                </div>

                {/* Card Disparo Automático via Aurion Co. Mail (LGPD) */}
                <div className="rounded-xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <Mail className="w-4 h-4 text-violet-400" />
                        Disparo Automático via Aurion Co. Mail (LGPD)
                      </h2>
                      <p className="text-xs text-zinc-400 mt-1">
                        Envie avisos segmentados apenas para compradores com check-in confirmado e match facial.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                      LGPD Ready
                    </span>
                  </div>

                  {/* Preview do E-mail LGPD */}
                  <div className="rounded-xl bg-[#0E0E11] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 border-b border-white/5 pb-2">
                      <span>Preview do E-mail LGPD · Aurion Co. Mail</span>
                      <span>
                        {lgpdNotifiedCount.toLocaleString("pt-BR")} notificados
                        {lgpdLastDispatchAt ? ` · último às ${lgpdLastDispatchAt}` : ""}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-white leading-snug">
                        &ldquo;Encontramos 6 fotos suas no Eclipse Open Air — toque aqui para ver&rdquo;
                      </p>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        Olá! Nosso sistema de reconhecimento facial 128d encontrou 6 registros oficiais da sua noite. Acesse sua galeria privada com link autenticado por token:
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Link
                          href="/fotos"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold transition-colors"
                        >
                          <span>Ver minhas 6 fotos (Link com Token)</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-zinc-300">
                          Não sou eu / Remover esta foto
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 pt-1">
                        Token expira em 7 dias · Remoção biométrica imediata conforme LGPD (Art. 18).
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDispatchLgpdEmails}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Notificar Presentes com Fotos Encontradas</span>
                  </button>
                </div>
              </div>
            </div>
          ) : topTab === "BAR_PDV" ? (
            /* ABA 1: BAR DIGITAL & PDV (CARDÁPIO, ESTOQUE E SMART POS) */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-lime-300 uppercase tracking-wider">
                    <Beer className="w-3.5 h-3.5" /> Bar sem Filas & Maquininha
                    Integrada
                  </span>
                  <h1 className="text-xl font-bold mt-0.5">
                    Bar Digital & Smart POS
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Gerencie o cardápio do QR Code nas mesas/pista, controle o
                    estoque em tempo real e opere o Caixa Rápido.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl bg-[#141418] border border-white/10 p-1">
                    <button
                      type="button"
                      onClick={() => setBarSubMode("CATALOG")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        barSubMode === "CATALOG"
                          ? "bg-violet-600 text-white"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Cardápio & Estoque
                    </button>
                    <button
                      type="button"
                      onClick={() => setBarSubMode("SMART_POS")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        barSubMode === "SMART_POS"
                          ? "bg-lime-400 text-zinc-950"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Caixa Rápido (Smart POS)
                    </button>
                  </div>

                  <Link
                    href="/bar/eclipse-open-air-bsb"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lime-400/15 hover:bg-lime-400/25 border border-lime-400/40 text-lime-300 text-xs font-bold transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Testar /bar/eclipse-open-air-bsb</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {barSubMode === "CATALOG" ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Form cadastrar novo item/combo */}
                  <form
                    onSubmit={handleAddBarItem}
                    className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4 h-fit"
                  >
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Plus className="w-4 h-4 text-lime-400" />
                      Novo Item ou Combo
                    </h2>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Nome do item / combo
                      </label>
                      <input
                        type="text"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        placeholder="Ex: Combo 4x Corona + Gelo"
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-400">
                          Categoria
                        </label>
                        <select
                          value={newItemCategory}
                          onChange={(e) =>
                            setNewItemCategory(e.target.value as BarCategory)
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                        >
                          <option value="Cervejas">Cervejas</option>
                          <option value="Drinks">Drinks</option>
                          <option value="Combos">Combos</option>
                          <option value="Sem Álcool">Sem Álcool</option>
                          <option value="Comidas">Comidas</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-400">
                          Preço (R$)
                        </label>
                        <input
                          type="number"
                          min={1}
                          step="0.5"
                          value={newItemPrice}
                          onChange={(e) => setNewItemPrice(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-400">
                          Estoque inicial
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={newItemStock}
                          onChange={(e) => setNewItemStock(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-zinc-400">
                          Selo (opcional)
                        </label>
                        <input
                          type="text"
                          value={newItemBadge}
                          onChange={(e) => setNewItemBadge(e.target.value)}
                          placeholder="Ex: Mais pedido"
                          className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer transition-colors"
                    >
                      Adicionar ao Cardápio Digital
                    </button>
                  </form>

                  {/* Lista de itens com controle de estoque e disponibilidade */}
                  <div className="lg:col-span-2 rounded-xl bg-[#141418] border border-white/10 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
                      <h2 className="text-sm font-bold text-white">
                        Cardápio Ativo ({barMenu.length} SKUs)
                      </h2>
                      <span className="text-[11px] text-zinc-400">
                        Alterações refletem no Bar Digital & Smart POS
                      </span>
                    </div>

                    <div className="divide-y divide-white/5 max-h-[520px] overflow-y-auto">
                      {barMenu.map((item) => (
                        <div
                          key={item.id}
                          className={`px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            item.available ? "" : "opacity-55"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-mono text-zinc-500">
                                {item.sku}
                              </span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300">
                                {item.category}
                              </span>
                              {item.badge && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-300">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-bold text-white truncate mt-0.5">
                              {item.name}
                            </p>
                            <p className="text-xs font-semibold text-lime-300">
                              {formatBRL(item.priceCents)}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {/* Controle de estoque */}
                            <div className="flex items-center gap-1.5 bg-[#0A0A0C] border border-white/10 rounded-lg px-2 py-1">
                              <button
                                type="button"
                                onClick={() => adjustBarStock(item.id, -10)}
                                className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-zinc-300 cursor-pointer"
                                title="Reduzir 10 unidades"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono font-bold text-white min-w-[46px] text-center">
                                {item.stockQty} un
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustBarStock(item.id, 10)}
                                className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center text-zinc-300 cursor-pointer"
                                title="Adicionar 10 unidades"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Toggle disponibilidade */}
                            <button
                              type="button"
                              onClick={() => toggleBarAvailability(item.id)}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                                item.available
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                                  : "bg-zinc-800 border-white/10 text-zinc-400"
                              }`}
                            >
                              {item.available ? "Disponível" : "Pausado"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* MODO CAIXA RÁPIDO (SMART POS) */
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {barMenu
                        .filter((item) => item.available)
                        .slice(0, 12)
                        .map((item) => {
                          const qty = posCart[item.id] ?? 0;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => addPosItem(item.id)}
                              className={`text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                                qty > 0
                                  ? "bg-lime-400/10 border-lime-400/50"
                                  : "bg-[#141418] border-white/10 hover:border-violet-500/50"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-semibold text-violet-300">
                                  {item.category}
                                </span>
                                {qty > 0 && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-lime-400 text-zinc-950 text-[10px] font-black">
                                    {qty}x
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-bold text-white mt-1 line-clamp-2">
                                {item.name}
                              </p>
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-sm font-black text-lime-300">
                                  {formatBRL(item.priceCents)}
                                </span>
                                <span className="text-[10px] text-zinc-500">
                                  Est: {item.stockQty}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                    </div>

                    {/* Últimas vendas na maquininha */}
                    <div className="rounded-xl bg-[#141418] border border-white/10 p-4 space-y-2.5">
                      <p className="text-xs font-bold text-zinc-300">
                        Últimas vendas no Smart POS (Terminal #04)
                      </p>
                      <div className="divide-y divide-white/5 text-xs">
                        {posSales.slice(0, 5).map((sale) => (
                          <div
                            key={sale.id}
                            className="py-2 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <span className="font-mono text-violet-300 font-bold mr-2">
                                {sale.id}
                              </span>
                              <span className="text-zinc-300 truncate">
                                {sale.itemsSummary}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-[10px] text-zinc-500">
                                {sale.time}
                              </span>
                              <span className="font-bold text-lime-300">
                                {formatBRL(sale.totalCents)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Terminal de Cobrança Smart POS */}
                  <div className="rounded-xl bg-[#141418] border border-lime-400/30 p-5 space-y-4 h-fit">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-lime-300">
                          Smart POS Ativo
                        </span>
                        <h2 className="text-base font-extrabold text-white">
                          Terminal Caixa Rápido
                        </h2>
                      </div>
                      <CreditCard className="w-5 h-5 text-lime-400" />
                    </div>

                    {posCartEntries.length === 0 ? (
                      <div className="rounded-xl bg-[#0A0A0C] border border-dashed border-white/10 p-6 text-center text-xs text-zinc-500">
                        Toque nos itens ao lado para lançar na maquininha.
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 space-y-2">
                        {posCartEntries.map(({ item, qty }) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="text-zinc-200 truncate">
                              {qty}x {item.name}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-bold text-white">
                                {formatBRL(item.priceCents * qty)}
                              </span>
                              <button
                                type="button"
                                onClick={() => removePosItem(item.id)}
                                className="w-5 h-5 rounded bg-white/10 hover:bg-red-500/30 text-zinc-300 flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold text-zinc-400">
                        Meio de pagamento na maquininha:
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: "PIX_POS", label: "Pix QR" },
                            { id: "CARD_POS", label: "Cartão" },
                            { id: "CASHLESS", label: "Pulseira" },
                          ] as const
                        ).map((pm) => (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPosPaymentMethod(pm.id)}
                            className={`py-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              posPaymentMethod === pm.id
                                ? "bg-violet-600/25 border-violet-500 text-violet-200"
                                : "bg-[#0A0A0C] border-white/10 text-zinc-400"
                            }`}
                          >
                            {pm.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs text-zinc-400">Total POS</span>
                      <span className="text-2xl font-black text-lime-300">
                        {formatBRL(posTotalCents)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={posCartEntries.length === 0}
                      onClick={handleCompletePosSale}
                      className="w-full py-3 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 text-xs font-black uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Cobrar na Maquininha</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Gestão de Fornecedores de Bar, Excel IA, Base de Fotos MOOVA, Trava de Estoque e Cortesias Restritas */}
              <BarSupplierManager />
            </div>
          ) : topTab === "MERCH_STORE" ? (
            /* ABA LOJA & MERCH OFICIAL + GALERIA DE EDIÇÕES ANTERIORES */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-400 uppercase tracking-wider">
                    <ShoppingBag className="w-3.5 h-3.5" /> Merchandising &amp;
                    Combos no Checkout
                  </span>
                  <h1 className="text-xl font-bold mt-0.5">
                    Loja &amp; Merch Oficial do Evento
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Venda camisetas, bonés, copos eco, tirantes e kits junto com
                    o ingresso — com retirada via QR no evento ou entrega em
                    casa.
                  </p>
                </div>

                <Link
                  href="/eventos/eclipse-open-air-bsb"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors self-start sm:self-auto"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Ver Loja no Evento ↗</span>
                </Link>
              </div>

              {/* CONFIGURAÇÃO DE ENTREGA DA PRODUTORA */}
              <div className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 flex items-center justify-center">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Configuração de Entrega da Produtora
                      </h2>
                      <p className="text-[11px] text-zinc-400">
                        Defina como os compradores recebem os produtos oficiais
                        da loja.
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-lime-300">
                    {allowEventPickup && allowHomeDelivery
                      ? "Retirada + Entrega ativas"
                      : allowEventPickup
                        ? "Apenas Retirada no Evento"
                        : allowHomeDelivery
                          ? "Apenas Entrega em Casa"
                          : "Nenhuma modalidade ativa"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Toggle Retirada no Evento */}
                  <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-white">
                        Permitir Retirada no Evento (Grátis via QR)
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Cliente retira no stand de merch apresentando o QR Code.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={allowEventPickup}
                      onClick={() => setAllowEventPickup((prev) => !prev)}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                        allowEventPickup ? "bg-lime-400" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-zinc-950 transition-transform ${
                          allowEventPickup ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Toggle Entrega em Casa */}
                  <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-white">
                        Permitir Entrega em Casa
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Envio pelos Correios ou motoboy local antes da festa.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={allowHomeDelivery}
                      onClick={() => setAllowHomeDelivery((prev) => !prev)}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                        allowHomeDelivery ? "bg-violet-500" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          allowHomeDelivery ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Taxa de Entrega definida pela Produtora */}
                  <div
                    className={`rounded-xl bg-[#0A0A0C] border border-white/10 p-4 space-y-1.5 transition-opacity ${
                      allowHomeDelivery ? "opacity-100" : "opacity-50"
                    }`}
                  >
                    <label className="text-xs font-bold text-white block">
                      Taxa de Entrega definida pela Produtora (R$)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-400">R$</span>
                      <input
                        type="number"
                        step="0.10"
                        min="0"
                        disabled={!allowHomeDelivery}
                        value={producerDeliveryFee}
                        onChange={(e) => setProducerDeliveryFee(e.target.value)}
                        placeholder="19.90"
                        className="w-full px-3 py-1.5 rounded-lg bg-[#141418] border border-white/10 text-xs font-bold text-white outline-none focus:border-violet-500 disabled:cursor-not-allowed"
                      />
                    </div>
                    <p className="text-[10px] text-zinc-400">
                      Frete atual no checkout:{" "}
                      <span className="text-violet-300 font-bold">
                        {formatBRL(
                          Math.max(
                            0,
                            Math.round(
                              Number(
                                producerDeliveryFee.replace(",", ".") || 0
                              ) * 100
                            )
                          )
                        )}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* CADASTRO DE PRODUTO + LISTA DE PRODUTOS CADASTRADOS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Formulário de Cadastro de Produto */}
                <form
                  onSubmit={handleAddMerchProduct}
                  className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4 h-fit"
                >
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-violet-400" />
                    <h2 className="text-sm font-bold text-white">
                      Cadastrar Novo Produto
                    </h2>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Nome do Produto
                    </label>
                    <input
                      type="text"
                      value={newMerchName}
                      onChange={(e) => setNewMerchName(e.target.value)}
                      placeholder="Ex: Camiseta Oficial, Boné Trucker, Copo Eco, Tirante VIP, Kit Brinde"
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Categoria
                      </label>
                      <select
                        value={newMerchCategory}
                        onChange={(e) =>
                          setNewMerchCategory(e.target.value as MerchCategory)
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      >
                        <option value="Camiseta">Camiseta</option>
                        <option value="Boné">Boné</option>
                        <option value="Copo">Copo</option>
                        <option value="Tirante">Tirante</option>
                        <option value="Brinde">Brinde</option>
                        <option value="Combo">Combo</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Estoque Inicial
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={newMerchStock}
                        onChange={(e) => setNewMerchStock(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Preço (R$)
                      </label>
                      <input
                        type="number"
                        step="0.10"
                        min={1}
                        value={newMerchPrice}
                        onChange={(e) => setNewMerchPrice(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Desconto Combo c/ Ingresso (R$)
                      </label>
                      <input
                        type="number"
                        step="0.10"
                        min={0}
                        value={newMerchComboDiscount}
                        onChange={(e) =>
                          setNewMerchComboDiscount(e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Tamanhos
                    </label>
                    <div className="flex items-center gap-2 mb-1.5">
                      <button
                        type="button"
                        onClick={() => setNewMerchSizes("P, M, G, GG")}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                          newMerchSizes === "P, M, G, GG"
                            ? "bg-violet-600/20 border-violet-500 text-violet-200"
                            : "bg-[#0A0A0C] border-white/10 text-zinc-400"
                        }`}
                      >
                        P, M, G, GG
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewMerchSizes("Único")}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold border cursor-pointer ${
                          newMerchSizes === "Único"
                            ? "bg-violet-600/20 border-violet-500 text-violet-200"
                            : "bg-[#0A0A0C] border-white/10 text-zinc-400"
                        }`}
                      >
                        Único
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newMerchSizes}
                      onChange={(e) => setNewMerchSizes(e.target.value)}
                      placeholder="P, M, G, GG ou Único"
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Adicionar à Loja &amp; Merch</span>
                  </button>
                </form>

                {/* Lista de Produtos Cadastrados */}
                <div className="lg:col-span-2 rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Produtos Cadastrados ({merchProducts.length})
                      </h2>
                      <p className="text-[11px] text-zinc-400">
                        Controle rápido de estoque e status de exibição no
                        checkout do evento.
                      </p>
                    </div>
                    <Link
                      href="/eventos/eclipse-open-air-bsb"
                      className="inline-flex items-center gap-1 text-xs font-bold text-lime-300 hover:text-lime-200 transition-colors"
                    >
                      <span>Ver Loja no Evento ↗</span>
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {merchProducts.map((product) => {
                      const comboPriceCents = Math.max(
                        0,
                        product.priceCents - product.comboDiscountCents
                      );
                      return (
                        <div
                          key={product.id}
                          className={`rounded-xl bg-[#0A0A0C] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-opacity ${
                            product.active
                              ? "border-white/10"
                              : "border-white/5 opacity-60"
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/30 text-violet-300 text-[10px] font-bold">
                                {product.category}
                              </span>
                              <span className="text-xs font-bold text-white">
                                {product.name}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
                              <span>
                                Avulso:{" "}
                                <strong className="text-white">
                                  {formatBRL(product.priceCents)}
                                </strong>
                              </span>
                              <span>
                                No Combo:{" "}
                                <strong className="text-lime-300">
                                  {formatBRL(comboPriceCents)}
                                </strong>{" "}
                                (-{formatBRL(product.comboDiscountCents)})
                              </span>
                              <span>Tamanhos: {product.sizes}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            {/* Controle rápido de estoque */}
                            <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#141418] border border-white/10 px-2 py-1">
                              <button
                                type="button"
                                onClick={() => adjustMerchStock(product.id, -1)}
                                className="w-6 h-6 rounded-md bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
                                title="Diminuir 1 unidade"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono font-bold text-white min-w-[44px] text-center">
                                {product.stock} un
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustMerchStock(product.id, 1)}
                                className="w-6 h-6 rounded-md bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
                                title="Adicionar 1 unidade"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => adjustMerchStock(product.id, 10)}
                                className="px-1.5 h-6 rounded-md bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 text-[10px] font-bold cursor-pointer"
                                title="Adicionar 10 unidades"
                              >
                                +10
                              </button>
                            </div>

                            {/* Toggle Ativo / Pausado */}
                            <button
                              type="button"
                              onClick={() => toggleMerchActive(product.id)}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                                product.active
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
                                  : "bg-zinc-800 border-white/10 text-zinc-400 hover:text-white"
                              }`}
                            >
                              {product.active ? "Ativo" : "Pausado"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* CARD: GALERIA DE EDIÇÕES ANTERIORES & LINKS DA FESTA */}
              <form
                onSubmit={handleSaveGalleryAndLinks}
                className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-lime-400/15 border border-lime-400/30 text-lime-300 flex items-center justify-center">
                      <Images className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Galeria de Edições Anteriores &amp; Links da Festa
                      </h2>
                      <p className="text-[11px] text-zinc-400">
                        Exiba fotos das edições passadas e direcione o público
                        para o site oficial e grupo VIP de divulgação.
                      </p>
                    </div>
                  </div>
                  {gallerySavedAt && (
                    <span className="text-[11px] text-emerald-400 font-semibold">
                      Salvo às {gallerySavedAt}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-violet-400" />
                      Link Oficial da Festa
                    </label>
                    <input
                      type="url"
                      value={partyOfficialLink}
                      onChange={(e) => setPartyOfficialLink(e.target.value)}
                      placeholder="https://suafesta.com.br"
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-lime-400" />
                      Link do Grupo de Divulgação (WhatsApp / Telegram)
                    </label>
                    <input
                      type="url"
                      value={partyGroupLink}
                      onChange={(e) => setPartyGroupLink(e.target.value)}
                      placeholder="https://chat.whatsapp.com/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                {/* URLs das fotos da Galeria Anterior + Preview em miniaturas */}
                <div className="space-y-3">
                  <label className="text-xs font-semibold text-zinc-400 block">
                    URLs das fotos da Galeria Anterior ({galleryUrls.length})
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="Cole a URL de uma foto (https://...)"
                      className="flex-1 px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddGalleryUrl}
                      className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer transition-colors"
                    >
                      + Adicionar Foto
                    </button>
                  </div>

                  {/* Preview em miniaturas */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    {galleryUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="group relative rounded-xl overflow-hidden bg-[#0A0A0C] border border-white/10 aspect-[4/3]"
                      >
                        <img
                          src={url}
                          alt={`Foto edição anterior ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryUrl(idx)}
                          className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/75 hover:bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Remover foto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-[10px] font-bold text-zinc-200">
                          Foto #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar Galeria e Links</span>
                  </button>
                </div>
              </form>
            </div>
          ) : topTab === "COUPONS" ? (
            /* ABA 2: CUPONS & PROMOTERS */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-400 uppercase tracking-wider">
                    <TicketPercent className="w-3.5 h-3.5" /> Performance &
                    Afiliados
                  </span>
                  <h1 className="text-xl font-bold mt-0.5">
                    Cupons Personalizados & Equipe de Promoters
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Crie códigos promocionais por lote e acompanhe o ranking de
                    vendas da sua equipe.
                  </p>
                </div>

                <Link
                  href="/promoter"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-colors self-start sm:self-auto"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Abrir Portal /promoter</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form Criar Cupom */}
                <form
                  onSubmit={handleCreateCoupon}
                  className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4 h-fit"
                >
                  <h2 className="text-sm font-bold text-white">
                    Criar Novo Cupom
                  </h2>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Código do Cupom
                    </label>
                    <input
                      type="text"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value)}
                      placeholder="Ex: ECLIPSE25"
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs font-mono uppercase text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Desconto (%)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={90}
                        value={newCouponDiscount}
                        onChange={(e) => setNewCouponDiscount(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Limite de usos
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={newCouponLimit}
                        onChange={(e) => setNewCouponLimit(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Validade
                      </label>
                      <input
                        type="date"
                        value={newCouponExpiry}
                        onChange={(e) => setNewCouponExpiry(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Lote aplicado
                      </label>
                      <select
                        value={newCouponBatch}
                        onChange={(e) => setNewCouponBatch(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      >
                        <option value="Todos os Lotes">Todos os Lotes</option>
                        <option value="1º Lote Pista">1º Lote Pista</option>
                        <option value="2º Lote Pista">2º Lote Pista</option>
                        <option value="Área VIP / Backstage">
                          Área VIP / Backstage
                        </option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    + Criar Cupom (-{newCouponDiscount}%)
                  </button>
                </form>

                {/* Lista de Cupons Ativos */}
                <div className="lg:col-span-2 rounded-xl bg-[#141418] border border-white/10 overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">
                      Cupons Ativos ({coupons.length})
                    </h2>
                    <span className="text-[11px] text-lime-300 font-semibold">
                      Validação instantânea no checkout
                    </span>
                  </div>

                  <div className="divide-y divide-white/5">
                    {coupons.map((cp) => {
                      const pct = Math.min(
                        100,
                        Math.round((cp.usedCount / cp.usageLimit) * 100)
                      );
                      return (
                        <div
                          key={cp.id}
                          className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            cp.active ? "" : "opacity-55"
                          }`}
                        >
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-black text-white bg-white/10 px-2.5 py-0.5 rounded-md">
                                {cp.code}
                              </span>
                              <span className="text-xs font-black px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-300">
                                -{cp.discountPercent}%
                              </span>
                              <span className="text-[11px] text-zinc-400">
                                {cp.batchTarget}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                              <span>
                                Usos:{" "}
                                <strong className="text-zinc-200">
                                  {cp.usedCount} / {cp.usageLimit}
                                </strong>
                              </span>
                              <span>•</span>
                              <span>Válido até {cp.expiresAt}</span>
                            </div>

                            <div className="w-full max-w-xs h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-violet-500 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyCoupon(cp.code)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-zinc-200 cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              <span>
                                {copiedCode === cp.code ? "Copiado!" : "Copiar"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleCouponActive(cp.id)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                cp.active
                                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                                  : "bg-zinc-800 border-white/10 text-zinc-400"
                              }`}
                            >
                              {cp.active ? "Ativo" : "Pausado"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Ranking da Equipe de Promoters */}
              <div className="rounded-xl bg-[#141418] border border-white/10 overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      Ranking da Equipe de Promoters
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Comissão automática de 8% via Split Moova em cada venda
                      atribuída.
                    </p>
                  </div>
                  <Link
                    href="/promoter"
                    className="text-xs font-bold text-violet-300 hover:text-violet-200 inline-flex items-center gap-1"
                  >
                    Ver painel individual do promoter{" "}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.02] text-zinc-400 border-b border-white/5">
                      <tr>
                        <th className="py-3 px-5 font-semibold">#</th>
                        <th className="py-3 px-4 font-semibold">Promoter</th>
                        <th className="py-3 px-4 font-semibold">Código</th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Ingressos
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Receita Gerada
                        </th>
                        <th className="py-3 px-4 font-semibold text-right">
                          Comissão (8%)
                        </th>
                        <th className="py-3 px-5 font-semibold text-right">
                          Conversão
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {PROMOTER_RANKING.map((p) => (
                        <tr
                          key={p.code}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-3.5 px-5 font-black">
                            <span
                              className={`inline-flex w-6 h-6 rounded-full items-center justify-center text-[11px] ${
                                p.rank === 1
                                  ? "bg-amber-400/20 text-amber-300"
                                  : p.rank === 2
                                    ? "bg-zinc-300/20 text-zinc-200"
                                    : p.rank === 3
                                      ? "bg-orange-400/20 text-orange-300"
                                      : "bg-white/5 text-zinc-400"
                              }`}
                            >
                              {p.rank}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-white">{p.name}</p>
                            <p className="text-[11px] text-zinc-500">
                              {p.handle}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-violet-300">
                            {p.code}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-white">
                            {p.ticketsSold}
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-zinc-200">
                            {formatBRL(p.revenueCents)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold text-lime-300">
                            {formatBRL(p.commissionCents)}
                          </td>
                          <td className="py-3.5 px-5 text-right font-semibold text-emerald-400">
                            {p.conversionRate}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : topTab === "WHITE_LABEL" || topTab === "MY_PAGE" ? (
            /* ABA 3: WHITE LABEL & PIXELS DE CONVERSÃO */
            <form onSubmit={handleSaveWhiteLabel} className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-400 uppercase tracking-wider">
                    <Palette className="w-3.5 h-3.5" /> Marca Própria &
                    Rastreamento
                  </span>
                  <h1 className="text-xl font-bold mt-0.5">
                    White Label & Pixels de Conversão
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Personalize sua vitrine exclusiva na Moova e conecte seus
                    pixels de mídia paga (Meta, GA4 e TikTok).
                  </p>
                </div>

                <Link
                  href={`/p/${wlSlug || "eclipse-producoes"}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-colors self-start sm:self-auto"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Abrir /p/{wlSlug || "eclipse-producoes"}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Identidade White Label */}
                <div className="rounded-xl bg-[#141418] border border-white/10 p-6 space-y-5">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Store className="w-4 h-4 text-violet-400" />
                    Identidade da Produtora (White Label)
                  </h2>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">
                      Cor Primária da Marca
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        type="color"
                        value={wlPrimaryColor}
                        onChange={(e) => setWlPrimaryColor(e.target.value)}
                        className="w-10 h-10 rounded-lg bg-transparent border border-white/15 cursor-pointer"
                        aria-label="Selecionar cor primária"
                      />
                      <input
                        type="text"
                        value={wlPrimaryColor}
                        onChange={(e) => setWlPrimaryColor(e.target.value)}
                        className="w-28 px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs font-mono text-white outline-none focus:border-violet-500"
                      />
                      <div className="flex items-center gap-1.5">
                        {COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => setWlPrimaryColor(preset.hex)}
                            title={preset.label}
                            className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                              wlPrimaryColor.toLowerCase() ===
                              preset.hex.toLowerCase()
                                ? "border-white scale-110"
                                : "border-transparent"
                            }`}
                            style={{ backgroundColor: preset.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Slug White Label (URL Pública)
                    </label>
                    <div className="flex items-center rounded-lg bg-[#0A0A0C] border border-white/10 overflow-hidden focus-within:border-violet-500">
                      <span className="px-3 py-2.5 text-xs text-zinc-500 bg-white/[0.03] border-r border-white/10 shrink-0">
                        moovatickets.com.br/p/
                      </span>
                      <input
                        type="text"
                        value={wlSlug}
                        onChange={(e) => setWlSlug(e.target.value)}
                        placeholder="eclipse-producoes"
                        className="w-full px-3 py-2.5 bg-transparent text-xs font-mono text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Instagram Oficial
                    </label>
                    <input
                      type="text"
                      value={wlInstagram}
                      onChange={(e) => setWlInstagram(e.target.value)}
                      placeholder="@sua.produtora"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  {/* Preview ao Vivo */}
                  <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500 font-bold">
                      <span>Preview ao Vivo da Página White Label</span>
                      <span>{wlInstagram || "@produtora"}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-zinc-950"
                          style={{ backgroundColor: wlPrimaryColor }}
                        >
                          EP
                        </div>
                        <div>
                          <p className="text-sm font-extrabold text-white">
                            Eclipse Produções
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            moovatickets.com.br/p/{wlSlug || "eclipse-producoes"}
                          </p>
                        </div>
                      </div>
                      <span
                        className="px-3 py-1.5 rounded-lg text-[11px] font-black text-zinc-950"
                        style={{ backgroundColor: wlPrimaryColor }}
                      >
                        Comprar Ingresso
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pixels de Conversão */}
                <div className="rounded-xl bg-[#141418] border border-white/10 p-6 space-y-5">
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-lime-400" />
                    Pixels & Rastreamento (Server-Side + Browser)
                  </h2>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-zinc-300">
                        Meta Pixel ID (Facebook / Instagram)
                      </label>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          metaPixelId.trim()
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-zinc-500"
                        }`}
                      >
                        {metaPixelId.trim() ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={metaPixelId}
                      onChange={(e) => setMetaPixelId(e.target.value)}
                      placeholder="Ex: 1492837465019283"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs font-mono text-white outline-none focus:border-violet-500"
                    />
                    <p className="text-[11px] text-zinc-500">
                      Dispara ViewContent, InitiateCheckout e Purchase
                      automaticamente.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-zinc-300">
                        Google Analytics 4 (Measurement ID)
                      </label>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          ga4Id.trim()
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-zinc-500"
                        }`}
                      >
                        {ga4Id.trim() ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={ga4Id}
                      onChange={(e) => setGa4Id(e.target.value)}
                      placeholder="Ex: G-XXXX123456"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs font-mono text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-zinc-300">
                        TikTok Pixel ID
                      </label>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          tiktokPixelId.trim()
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-zinc-500"
                        }`}
                      >
                        {tiktokPixelId.trim() ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={tiktokPixelId}
                      onChange={(e) => setTiktokPixelId(e.target.value)}
                      placeholder="Ex: C9K2M8P4Q7R1T5V3"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs font-mono text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar Configurações</span>
                    </button>

                    {wlSavedAt && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-lime-300 font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        Salvo às {wlSavedAt}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </form>
          ) : topTab === "EVENTS" ? (
            /* CRIADOR RÁPIDO DE EVENTOS & LOTES AUTOMÁTICOS */
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold">{pt.quickTranslateBox.title}</h1>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {pt.quickTranslateBox.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-black text-emerald-300">
                  <Globe className="w-3.5 h-3.5" />
                  {isAutoTranslating
                    ? pt.quickTranslateBox.translatingBtn
                    : pt.autoTranslateHint}
                </span>
              </div>

              {lastEventTranslations && (
                <div
                  data-no-i18n="true"
                  className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 max-w-2xl space-y-2 text-xs"
                >
                  <p className="font-black text-emerald-300">
                    {pt.quickTranslateBox.savedBadge}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-lg bg-[#0A0A0C] border border-white/10 p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase text-zinc-400">
                        🇺🇸 {pt.quickTranslateBox.previewEnLabel}
                      </p>
                      <p className="font-bold text-white">
                        {lastEventTranslations.en?.title}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {lastEventTranslations.en?.description}
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#0A0A0C] border border-white/10 p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase text-zinc-400">
                        🇪🇸 {pt.quickTranslateBox.previewEsLabel}
                      </p>
                      <p className="font-bold text-white">
                        {lastEventTranslations.es?.title}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {lastEventTranslations.es?.description}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleQuickCreateEvent}
                className="rounded-xl bg-[#141418] border border-white/5 p-6 space-y-4 max-w-2xl"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">
                    Objetivo da Publicação (Boate / Casa / Evento)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewEventPublishMode("TICKETS")}
                      className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                        newEventPublishMode === "TICKETS"
                          ? "bg-violet-600/20 border-violet-500 text-white"
                          : "bg-[#0A0A0C] border-white/10 text-zinc-400 hover:border-white/25"
                      }`}
                    >
                      <p className="font-black">Vender Ingressos &amp; Lotes</p>
                      <p className="text-[11px] opacity-75 mt-0.5">
                        Ativa checkout MOOVA, virada de lote e QR Code.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewEventPublishMode("PROMO_ONLY")}
                      className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                        newEventPublishMode === "PROMO_ONLY"
                          ? "bg-lime-400/15 border-lime-400 text-lime-200"
                          : "bg-[#0A0A0C] border-white/10 text-zinc-400 hover:border-white/25"
                      }`}
                    >
                      <p className="font-black">Apenas Divulgação (/locais)</p>
                      <p className="text-[11px] opacity-75 mt-0.5">
                        Ideal para boates com várias festas e lista amiga.
                      </p>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-400">
                    Título do Evento / Festa
                  </label>
                  <input
                    type="text"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="Ex: After do Lago — Edição Inverno BSB"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Limite por CPF
                    </label>
                    <select
                      value={newEventCpfLimit}
                      onChange={(e) =>
                        setNewEventCpfLimit(Number(e.target.value))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    >
                      {[1, 2, 4, 6, 8].map((qty) => (
                        <option key={qty} value={qty}>
                          Máx. {qty} {qty === 1 ? "ingresso" : "ingressos"} por
                          CPF
                        </option>
                      ))}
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
                      {(previewSplit.totalGrossCents / 100).toLocaleString(
                        "pt-BR",
                        { style: "currency", currency: "BRL" }
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Produtor recebe líquido</p>
                    <p className="font-bold text-lime-300 text-sm mt-0.5">
                      {(previewSplit.producerSplitCents / 100).toLocaleString(
                        "pt-BR",
                        { style: "currency", currency: "BRL" }
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Taxa Moova (NF-e)</p>
                    <p className="font-bold text-violet-300 text-sm mt-0.5">
                      {(previewSplit.platformSplitCents / 100).toLocaleString(
                        "pt-BR",
                        { style: "currency", currency: "BRL" }
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Publicar Evento na Moova
                  </button>

                  <Link
                    href="/parceiro/mapa-builder"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-black transition-colors"
                  >
                    Abrir Montador de Mapa
                    Premium (IA)
                  </Link>

                  <Link
                    href="/parceiro/estacionamento-builder"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-black transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" /> Desenhar Estacionamento
                  </Link>

                  <Link
                    href="/developers"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-colors"
                  >
                    <Globe className="w-4 h-4 text-lime-300" /> API &amp; Developers
                  </Link>
                </div>
              </form>

              {/* AI Event Builder (criar evento e lotes via prompt) */}
              <PartnerAiEventBuilderPanel
                onApplyDraft={(draft) =>
                  setCreatedBanner(
                    `Rascunho IA "${draft.title}" aplicado com ${draft.tiers.length} lotes prontos para publicação!`
                  )
                }
              />

              {/* Lista de Lotes Ativos com Badges de Limite por CPF */}
              <div className="rounded-xl bg-[#141418] border border-white/5 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-violet-400" />
                      Lotes Configurados &amp; Travas Anti-Cambista
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Cada lote aplica limite rígido por CPF no checkout e
                      virada automática.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 w-fit">
                    {eventBatches.length} lotes ativos
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {eventBatches.map((batch) => (
                    <div
                      key={batch.id}
                      className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] text-zinc-500 truncate">
                            {batch.eventTitle}
                          </p>
                          <p className="text-sm font-bold text-white truncate">
                            {batch.batchName}
                          </p>
                        </div>
                        <span className="text-xs font-black text-lime-300 shrink-0">
                          {formatBRL(batch.priceCents)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">
                          <UserCheck className="w-3 h-3" />
                          Limite: {batch.maxPerCpf} por CPF
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/25">
                          Virada:{" "}
                          {batch.turnRule === "STOCK" ? "Estoque" : "Data"}
                        </span>
                      </div>

                      <div className="text-[11px] text-zinc-400 flex items-center justify-between pt-1 border-t border-white/5">
                        <span>Vendidos</span>
                        <span className="font-mono text-zinc-200 font-semibold">
                          {batch.soldCount}/{batch.capacity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : topTab === "CRM_GROWTH" ? (
            <PartnerGrowthCrmPanel />
          ) : topTab === "COURTESY_FISCAL" ? (
            /* ABA: CORTESIAS NOMINAIS, EMISSÃO FISCAL NFC-e & OPERAÇÃO PRESENCIAL */
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-lime-300 uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" /> Governança, SEFAZ &amp;
                  Operação no Local
                </span>
                <h1 className="text-xl font-bold mt-0.5">
                  Cortesias &amp; Fiscal (NFC-e)
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Emita cortesias nominais rastreáveis por CPF, configure a API
                  Fiscal NFC-e do PDV/Bar/Totem e acesse os terminais
                  presenciais.
                </p>
              </div>

              {/* BLOCO 1 — GESTÃO DE CORTESIAS COM VALIDADE & RASTREAMENTO */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <form
                  onSubmit={handleIssueCourtesy}
                  className="lg:col-span-5 rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4 h-fit"
                >
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Gift className="w-4 h-4 text-violet-400" />
                      Emitir Cortesia Nominal
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Gera QR Code rastreável vinculado ao CPF com validade e
                      revogação instantânea.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Nome do Convidado
                    </label>
                    <input
                      type="text"
                      required
                      value={courtesyGuestName}
                      onChange={(e) => setCourtesyGuestName(e.target.value)}
                      placeholder="Ex: Juliana Martins"
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        CPF
                      </label>
                      <input
                        type="text"
                        required
                        value={courtesyGuestCpf}
                        onChange={(e) => setCourtesyGuestCpf(e.target.value)}
                        placeholder="000.000.000-00"
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Setor / Tipo
                      </label>
                      <select
                        value={courtesySector}
                        onChange={(e) =>
                          setCourtesySector(e.target.value as CourtesySector)
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      >
                        <option value="Cortesia VIP">Cortesia VIP</option>
                        <option value="Imprensa">Imprensa</option>
                        <option value="Passaporte">Passaporte</option>
                        <option value="Backstage / Artista">
                          Backstage / Artista
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      E-mail do Convidado
                    </label>
                    <input
                      type="email"
                      value={courtesyGuestEmail}
                      onChange={(e) => setCourtesyGuestEmail(e.target.value)}
                      placeholder="convidado@email.com"
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      Data / Hora de Validade (Check-in até)
                    </label>
                    <input
                      type="datetime-local"
                      value={courtesyValidUntil}
                      onChange={(e) => setCourtesyValidUntil(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <Gift className="w-4 h-4" />
                    <span>Emitir Cortesia Nominal</span>
                  </button>
                </form>

                {/* Tabela de Cortesias Emitidas */}
                <div className="lg:col-span-7 rounded-xl bg-[#141418] border border-white/10 overflow-hidden flex flex-col">
                  <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        Cortesias Emitidas ({courtesies.length})
                      </h2>
                      <p className="text-[11px] text-zinc-400">
                        Rastreamento por código único, validade e status em
                        tempo real.
                      </p>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {courtesies.filter((c) => c.status === "Emitida").length}{" "}
                      ativas
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0E0E11] text-[11px] text-zinc-400 border-b border-white/5">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Código</th>
                          <th className="px-4 py-2.5 font-semibold">
                            Convidado / CPF
                          </th>
                          <th className="px-4 py-2.5 font-semibold">
                            Setor &amp; Validade
                          </th>
                          <th className="px-4 py-2.5 font-semibold">Status</th>
                          <th className="px-4 py-2.5 font-semibold text-right">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {courtesies.map((c) => {
                          const statusClass =
                            c.status === "Emitida"
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                              : c.status === "Utilizada"
                                ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
                                : c.status === "Expirada"
                                  ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                  : "bg-red-500/15 text-red-300 border-red-500/30";
                          return (
                            <tr key={c.id} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-3 font-mono font-bold text-lime-300 whitespace-nowrap">
                                {c.code}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-white">
                                  {c.guestName}
                                </p>
                                <p className="text-[11px] text-zinc-400">
                                  {c.guestCpf} • {c.guestEmail}
                                </p>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <p className="font-semibold text-zinc-200">
                                  {c.sector}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  Até {c.validUntil.replace("T", " ")}
                                </p>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusClass}`}
                                >
                                  {c.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyCourtesyLink(c.code)
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-zinc-200 cursor-pointer"
                                  >
                                    <Copy className="w-3 h-3" />
                                    <span>
                                      {copiedCourtesyCode === c.code
                                        ? "Copiado!"
                                        : "Copiar Link"}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={c.status !== "Emitida"}
                                    onClick={() => handleRevokeCourtesy(c.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-[11px] font-semibold text-red-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    <Ban className="w-3 h-3" />
                                    <span>Revogar</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* BLOCO 2 — EMISSÃO FISCAL NFC-e (FOCUS NFe / eNotas / PlugNotas) */}
              <div className="rounded-xl bg-[#141418] border border-white/10 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-lime-400" />
                      Emissão Fiscal NFC-e (Focus NFe / eNotas / PlugNotas)
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Integração fiscal direta com a SEFAZ para emissão de
                      cupom fiscal eletrônico (NFC-e) em vendas do Bar Digital,
                      Smart POS e Totem.
                    </p>
                  </div>
                  {fiscalSavedAt && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 w-fit">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Salvo às {fiscalSavedAt}
                    </span>
                  )}
                </div>

                <form onSubmit={handleSaveFiscalConfig} className="space-y-4">
                  {/* Seletor de API Fiscal */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">
                      Integradora / API Fiscal NFC-e
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          {
                            id: "FOCUS_NFE",
                            name: "Focus NFe",
                            desc: "API REST direta + contingência offline",
                          },
                          {
                            id: "ENOTAS",
                            name: "eNotas",
                            desc: "Emissão automatizada + mensageria SEFAZ",
                          },
                          {
                            id: "PLUGNOTAS",
                            name: "PlugNotas",
                            desc: "TecnoSpeed high-throughput para eventos",
                          },
                        ] as const
                      ).map((prov) => (
                        <button
                          key={prov.id}
                          type="button"
                          onClick={() => setFiscalProvider(prov.id)}
                          className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                            fiscalProvider === prov.id
                              ? "bg-violet-600/15 border-violet-500 text-white"
                              : "bg-[#0A0A0C] border-white/10 text-zinc-400 hover:border-white/25"
                          }`}
                        >
                          <p className="text-xs font-bold text-white">
                            {prov.name}
                          </p>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            {prov.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        CNPJ Emissor
                      </label>
                      <input
                        type="text"
                        value={fiscalCnpj}
                        onChange={(e) => setFiscalCnpj(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white font-mono outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Inscrição Estadual (IE)
                      </label>
                      <input
                        type="text"
                        value={fiscalIe}
                        onChange={(e) => setFiscalIe(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white font-mono outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        Ambiente SEFAZ
                      </label>
                      <select
                        value={fiscalEnvironment}
                        onChange={(e) =>
                          setFiscalEnvironment(
                            e.target.value as "HOMOLOGACAO" | "PRODUCAO"
                          )
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
                      >
                        <option value="HOMOLOGACAO">
                          Homologação (Testes SEFAZ)
                        </option>
                        <option value="PRODUCAO">
                          Produção (Validade Fiscal)
                        </option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        CSC ID (IdToken)
                      </label>
                      <input
                        type="text"
                        value={fiscalCscId}
                        onChange={(e) => setFiscalCscId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white font-mono outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        CSC Token (Código de Segurança)
                      </label>
                      <input
                        type="text"
                        value={fiscalCscToken}
                        onChange={(e) => setFiscalCscToken(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white font-mono outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-zinc-400">
                        API Key da Integradora
                      </label>
                      <input
                        type="password"
                        value={fiscalApiKey}
                        onChange={(e) => setFiscalApiKey(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white font-mono outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  {/* Toggle Emissão Automática */}
                  <div className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-white">
                        Emissão Automática ao concluir venda no PDV / Bar /
                        Totem
                      </p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Transmite a NFC-e automaticamente para a SEFAZ e anexa o
                        QR Code DANFE ao comprovante do cliente.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={fiscalAutoEmit}
                      onClick={() => setFiscalAutoEmit((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        fiscalAutoEmit ? "bg-lime-400" : "bg-zinc-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-zinc-950 transition-transform ${
                          fiscalAutoEmit ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar Configuração Fiscal</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleEmitTestNfce}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer transition-colors"
                    >
                      <Zap className="w-4 h-4" />
                      <span>Emitir NFC-e de Teste</span>
                    </button>
                  </div>
                </form>

                {/* Resultado da Emissão NFC-e de Teste */}
                {lastNfcePreview && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs font-black text-emerald-300">
                          NFC-e AUTORIZADA ({lastNfcePreview.status}) • Série{" "}
                          {lastNfcePreview.series} Nº {lastNfcePreview.number}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-500/30">
                        {lastNfcePreview.provider} •{" "}
                        {lastNfcePreview.environment}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg bg-[#0A0A0C] border border-white/10 p-3">
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
                          Chave de Acesso (44 dígitos)
                        </p>
                        <p className="font-mono font-bold text-white text-[11px] break-all mt-1">
                          {lastNfcePreview.accessKey}
                        </p>
                      </div>
                      <div className="rounded-lg bg-[#0A0A0C] border border-white/10 p-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] text-zinc-400 uppercase tracking-wider">
                            Protocolo SEFAZ
                          </p>
                          <p className="font-mono font-bold text-lime-300 text-xs mt-1">
                            {lastNfcePreview.protocol}
                          </p>
                        </div>
                        <a
                          href={lastNfcePreview.danfeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold shrink-0"
                        >
                          <span>Abrir DANFE</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* BLOCO 3 — LANÇADORES DA OPERAÇÃO PRESENCIAL */}
              <div className="space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Lançadores da Operação Presencial
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Abra rapidamente os terminais conectados ao seu estoque,
                    split financeiro e emissão NFC-e.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Link
                    href="/totem/eclipse-open-air-bsb"
                    className="group rounded-xl bg-[#141418] border border-white/10 hover:border-lime-400/50 p-5 space-y-3 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-lime-400/15 border border-lime-400/30 flex items-center justify-center text-lime-300">
                        <Monitor className="w-5 h-5" />
                      </span>
                      <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-lime-300 transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Totem de Autoatendimento
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Quiosque touch para compra rápida de fichas, combos de
                        bar e emissão automática de NFC-e.
                      </p>
                    </div>
                    <p className="text-[11px] font-mono text-lime-300">
                      /totem/eclipse-open-air-bsb →
                    </p>
                  </Link>

                  <Link
                    href="/kds/eclipse-open-air-bsb"
                    className="group rounded-xl bg-[#141418] border border-white/10 hover:border-violet-500/50 p-5 space-y-3 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-300">
                        <ChefHat className="w-5 h-5" />
                      </span>
                      <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-violet-300 transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        KDS Cozinha &amp; Bar
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Fila de preparo em tempo real por praça com alerta de
                        retirada e baixa automática.
                      </p>
                    </div>
                    <p className="text-[11px] font-mono text-violet-300">
                      /kds/eclipse-open-air-bsb →
                    </p>
                  </Link>

                  <Link
                    href="/portaria"
                    className="group rounded-xl bg-[#141418] border border-white/10 hover:border-amber-400/50 p-5 space-y-3 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                        <Smartphone className="w-5 h-5" />
                      </span>
                      <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-amber-300 transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        MOOVA Pro SoftPOS &amp; Comandas
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Check-in offline-first, leitura de cortesias, Tap to Pay
                        NFC e gestão de comandas no salão.
                      </p>
                    </div>
                    <p className="text-[11px] font-mono text-amber-300">
                      /portaria →
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          ) : topTab === "FINANCE" ? (
            /* FINANCEIRO, SPLIT & ANTECIPAÇÃO DE RECEBÍVEIS */
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold">
                  Financeiro, Split & Antecipação
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Repasses líquidos sem bitributação e simulador de antecipação
                  (1,5% a 2,5% a.m.).
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl bg-[#141418] border border-white/5 p-5">
                  <p className="text-xs text-zinc-400">
                    Saldo Disponível (Split)
                  </p>
                  <p className="text-2xl font-black text-lime-300 mt-1">
                    R$ 48.500,00
                  </p>
                </div>
                <div className="rounded-xl bg-[#141418] border border-white/5 p-5">
                  <p className="text-xs text-zinc-400">
                    Taxa Antecipação (1,9% a.m.)
                  </p>
                  <p className="text-2xl font-black text-white mt-1">
                    {(anticipationSim.feeCents / 100).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </p>
                </div>
                <div className="rounded-xl bg-[#141418] border border-white/5 p-5">
                  <p className="text-xs text-zinc-400">Valor Líquido Hoje</p>
                  <p className="text-2xl font-black text-violet-300 mt-1">
                    {(anticipationSim.netPayoutCents / 100).toLocaleString(
                      "pt-BR",
                      { style: "currency", currency: "BRL" }
                    )}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-[#141418] border border-white/5 p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold">
                    Prazo de antecipação: {anticipationDays} dias
                  </p>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    value={anticipationDays}
                    onChange={(e) =>
                      setAnticipationDays(Number(e.target.value))
                    }
                    className="w-56 accent-violet-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCreatedBanner(
                      `Solicitação de antecipação de ${(
                        anticipationSim.netPayoutCents / 100
                      ).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })} enviada via Pix!`
                    )
                  }
                  className="px-5 py-2.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black cursor-pointer"
                >
                  Solicitar Antecipação via Pix
                </button>
              </div>

              {/* Central de Exportações (Borderô CSV/PDF, Compradores & Promoters) */}
              <div className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold flex items-center gap-2">
                      <FileText className="w-4 h-4 text-violet-400" />
                      Central de Exportações (Borderô, Compradores &amp; Promoters)
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Baixe relatórios compatíveis com Excel (CSV UTF-8) ou imprima o Borderô oficial em PDF.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const activeEv = data.events[0];
                      exportBorderoCsv(activeEv?.title ?? "Evento Moova", [
                        {
                          lote: "Pista — 1º Lote",
                          vendidos: 210,
                          valorUnitarioCents: 10000,
                          brutoCents: 2100000,
                          taxaMoovaCents: 210000,
                          liquidoProdutorCents: 2100000,
                        },
                        {
                          lote: "VIP Open Bar — 1º Lote",
                          vendidos: 120,
                          valorUnitarioCents: 22000,
                          brutoCents: 2640000,
                          taxaMoovaCents: 264000,
                          liquidoProdutorCents: 2640000,
                        },
                        {
                          lote: "Pré-carga Cashless + Estacionamento",
                          vendidos: 44,
                          valorUnitarioCents: 8500,
                          brutoCents: 374000,
                          taxaMoovaCents: 0,
                          liquidoProdutorCents: 374000,
                        },
                      ]);
                      setCreatedBanner("Borderô Financeiro exportado em CSV (UTF-8)!");
                    }}
                    className="p-3.5 rounded-xl bg-white/5 hover:bg-violet-600/20 border border-white/10 hover:border-violet-500/40 text-left space-y-1 cursor-pointer transition-colors"
                  >
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-violet-400" /> Borderô (CSV)
                    </p>
                    <p className="text-[11px] text-zinc-400">Lotes, taxas e líquido por setor</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const activeEv = data.events[0];
                      exportBorderoPdf(
                        activeEv?.title ?? "Evento Moova",
                        "Produtora Parceira Moova",
                        [
                          {
                            lote: "Pista — 1º Lote",
                            vendidos: 210,
                            valorUnitarioCents: 10000,
                            brutoCents: 2100000,
                            taxaMoovaCents: 210000,
                            liquidoProdutorCents: 2100000,
                          },
                          {
                            lote: "VIP Open Bar — 1º Lote",
                            vendidos: 120,
                            valorUnitarioCents: 22000,
                            brutoCents: 2640000,
                            taxaMoovaCents: 264000,
                            liquidoProdutorCents: 2640000,
                          },
                          {
                            lote: "Pré-carga Cashless + Estacionamento",
                            vendidos: 44,
                            valorUnitarioCents: 8500,
                            brutoCents: 374000,
                            taxaMoovaCents: 0,
                            liquidoProdutorCents: 374000,
                          },
                        ]
                      );
                      setCreatedBanner("Borderô PDF aberto para impressão / salvamento!");
                    }}
                    className="p-3.5 rounded-xl bg-white/5 hover:bg-lime-400/15 border border-white/10 hover:border-lime-400/40 text-left space-y-1 cursor-pointer transition-colors"
                  >
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-lime-300" /> Borderô (PDF)
                    </p>
                    <p className="text-[11px] text-zinc-400">Fechamento gerencial imprimível</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const activeEv = data.events[0];
                      exportBuyersCsv(activeEv?.title ?? "Evento Moova", [
                        {
                          pedido: "ORD-9012",
                          nome: "Ana Clara Silva",
                          email: "ana.clara@moova.app",
                          lote: "Pista — 1º Lote",
                          pagamento: "PIX",
                          reembolsavel: "Sim (+12%)",
                          cashlessPreloadCents: 10000,
                          statusCheckin: "Pendente",
                        },
                        {
                          pedido: "ORD-9013",
                          nome: "Bruno Costa (Guest)",
                          email: "bruno.guest@gmail.com",
                          lote: "VIP Open Bar — 1º Lote",
                          pagamento: "CREDIT_CARD",
                          reembolsavel: "Não",
                          cashlessPreloadCents: 5000,
                          statusCheckin: "Validado",
                        },
                      ]);
                      setCreatedBanner("Lista de Compradores & Check-in exportada em CSV!");
                    }}
                    className="p-3.5 rounded-xl bg-white/5 hover:bg-sky-500/15 border border-white/10 hover:border-sky-400/40 text-left space-y-1 cursor-pointer transition-colors"
                  >
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-sky-400" /> Compradores (CSV)
                    </p>
                    <p className="text-[11px] text-zinc-400">Titulares, Guest, Cashless e check-in</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const activeEv = data.events[0];
                      exportPromotersCsv(activeEv?.title ?? "Evento Moova", [
                        {
                          promoter: "Léo Promo BSB",
                          codigo: "LEOBSB",
                          cliques: 412,
                          vendas: 48,
                          comissaoPercent: 5,
                          comissaoTotalCents: 24000,
                        },
                        {
                          promoter: "Amigas VIP Asa Sul",
                          codigo: "AMIGASVIP",
                          cliques: 689,
                          vendas: 73,
                          comissaoPercent: 7,
                          comissaoTotalCents: 51100,
                        },
                      ]);
                      setCreatedBanner("Relatório de Promoters & Comissões exportado em CSV!");
                    }}
                    className="p-3.5 rounded-xl bg-white/5 hover:bg-amber-500/15 border border-white/10 hover:border-amber-400/40 text-left space-y-1 cursor-pointer transition-colors"
                  >
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-amber-400" /> Promoters (CSV)
                    </p>
                    <p className="text-[11px] text-zinc-400">Links, vendas e comissões</p>
                  </button>
                </div>
              </div>

              {/* BYO Gateway (Recebimento Imediato na conta do produtor) */}
              <PartnerByoGatewayPanel />

              {/* Gestão de Equipe & Permissões (RBAC por Organização) */}
              <PartnerTeamRbacPanel />
            </div>
          ) : topTab === "MARKETING" ? (
            /* COMUNIDADE VIP / EMBAIXADORAS (ESTILO AMIGAS VIP BRASÍLIA) */
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-pink-400 uppercase tracking-wider">
                  Comunidade de Divulgação
                  & Permuta
                </span>
                <h1 className="text-xl font-bold mt-1">
                  Campanhas VIP & Embaixadoras (estilo Amigas VIP)
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Ofereça cortesias, drinks ou mesas em troca de divulgação nos
                  Stories/Telegram por grupos femininos e comunidades locais.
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
                    <p className="text-[11px] text-pink-300 font-semibold">
                      {c.claimed}
                    </p>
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
                    Como o público que participa dos seus eventos em Brasília
                    tem evoluído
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
                  {
                    label: "Total de contatos",
                    value: totalContacts.toLocaleString("pt-BR"),
                  },
                  {
                    label: "Seguidores na Moova",
                    value: followers.toLocaleString("pt-BR"),
                  },
                  {
                    label: "Inscritos por e-mail",
                    value: emailSubs.toLocaleString("pt-BR"),
                  },
                  {
                    label: "Inscritos Push / Pass",
                    value: pushSubs.toLocaleString("pt-BR"),
                  },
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
