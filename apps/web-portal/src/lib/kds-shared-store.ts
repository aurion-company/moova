export type KdsStation = "COZINHA" | "BAR";

export type KdsOrderStatus = "NOVO" | "EM_PREPARO" | "PRONTO" | "ENTREGUE";

export type KdsOrderOrigin = "TOTEM" | "PDV" | "COMANDA" | "BAR_DIGITAL";

export interface KdsOrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  station: KdsStation;
  notes?: string;
}

export interface KdsOrder {
  id: string;
  code: string;
  eventSlug: string;
  station: KdsStation;
  origin: KdsOrderOrigin;
  status: KdsOrderStatus;
  items: KdsOrderItem[];
  totalCents: number;
  paymentMethod: string;
  customerLabel?: string;
  nsu?: string;
  authCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PushKdsOrderInput {
  eventSlug: string;
  station: KdsStation;
  origin: KdsOrderOrigin;
  items: KdsOrderItem[];
  totalCents?: number;
  paymentMethod: string;
  customerLabel?: string;
  nsu?: string;
  authCode?: string;
  code?: string;
}

export const KDS_BROADCAST_CHANNEL = "moova-kds-sync";
const KDS_STORAGE_PREFIX = "moova_kds_orders_v1_";
const KDS_LOCAL_EVENT = "moova:kds-orders-updated";

function getStorageKey(eventSlug: string): string {
  const safeSlug = eventSlug.trim() || "default";
  return `${KDS_STORAGE_PREFIX}${safeSlug}`;
}

function buildInitialSeedOrders(eventSlug: string): KdsOrder[] {
  const now = Date.now();
  const min = 60 * 1000;

  return [
    {
      id: `seed-${eventSlug}-101`,
      code: "#KDS-101",
      eventSlug,
      station: "COZINHA",
      origin: "TOTEM",
      status: "NOVO",
      items: [
        {
          id: "item-smash-1",
          name: "Smash Burger Duplo Bacon",
          quantity: 1,
          unitPriceCents: 3600,
          station: "COZINHA",
          notes: "Ponto bem passado, sem picles",
        },
        {
          id: "item-batata-1",
          name: "Batata Rústica com Cheddar & Bacon",
          quantity: 1,
          unitPriceCents: 2800,
          station: "COZINHA",
        },
      ],
      totalCents: 6400,
      paymentMethod: "Tap to Pay (Stone)",
      customerLabel: "Totem 01 — Food Park",
      nsu: "842109",
      createdAt: new Date(now - 2 * min - 35_000).toISOString(),
      updatedAt: new Date(now - 2 * min - 35_000).toISOString(),
    },
    {
      id: `seed-${eventSlug}-102`,
      code: "#KDS-102",
      eventSlug,
      station: "BAR",
      origin: "BAR_DIGITAL",
      status: "EM_PREPARO",
      items: [
        {
          id: "item-combo-gin-1",
          name: "Combo 2x Gin Tônica Tanqueray",
          quantity: 1,
          unitPriceCents: 6800,
          station: "BAR",
          notes: "Bastante gelo + limão siciliano",
        },
        {
          id: "item-agua-1",
          name: "Água Mineral Sem Gás 500ml",
          quantity: 1,
          unitPriceCents: 800,
          station: "BAR",
        },
      ],
      totalCents: 7600,
      paymentMethod: "Pix Instantâneo",
      customerLabel: "App Moova — Pista Central",
      createdAt: new Date(now - 4 * min - 50_000).toISOString(),
      updatedAt: new Date(now - 2 * min).toISOString(),
    },
    {
      id: `seed-${eventSlug}-103`,
      code: "#KDS-103",
      eventSlug,
      station: "COZINHA",
      origin: "PDV",
      status: "EM_PREPARO",
      items: [
        {
          id: "item-pastel-1",
          name: "Porção Pastel Misto (6 un.)",
          quantity: 1,
          unitPriceCents: 3200,
          station: "COZINHA",
          notes: "3 carne + 3 queijo",
        },
        {
          id: "item-hotdog-1",
          name: "Hot Dog Prensado Artesanal",
          quantity: 1,
          unitPriceCents: 2400,
          station: "COZINHA",
        },
      ],
      totalCents: 5600,
      paymentMethod: "Pulseira NFC Cashless",
      customerLabel: "Caixa 03 — Praça Central",
      createdAt: new Date(now - 6 * min - 15_000).toISOString(),
      updatedAt: new Date(now - 3 * min).toISOString(),
    },
    {
      id: `seed-${eventSlug}-104`,
      code: "#KDS-104",
      eventSlug,
      station: "BAR",
      origin: "COMANDA",
      status: "PRONTO",
      items: [
        {
          id: "item-chopp-1",
          name: "Chopp IPA Artesanal 400ml",
          quantity: 2,
          unitPriceCents: 2200,
          station: "BAR",
        },
        {
          id: "item-heineken-1",
          name: "Heineken Long Neck 330ml",
          quantity: 2,
          unitPriceCents: 1800,
          station: "BAR",
        },
      ],
      totalCents: 8000,
      paymentMethod: "Comanda Camarote #14",
      customerLabel: "Camarote Lounge 14",
      createdAt: new Date(now - 8 * min - 40_000).toISOString(),
      updatedAt: new Date(now - 45_000).toISOString(),
    },
  ];
}

function safeReadStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Modo privado / WebView iOS sem permissão de storage
  }
}

function broadcastKdsUpdate(eventSlug: string, orders: KdsOrder[]): void {
  if (typeof window === "undefined") return;

  try {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(KDS_BROADCAST_CHANNEL);
      channel.postMessage({
        type: "KDS_SYNC",
        eventSlug,
        orders,
        sentAt: Date.now(),
      });
      channel.close();
    }
  } catch {
    // Fallback silencioso caso BroadcastChannel não esteja disponível
  }

  try {
    window.dispatchEvent(
      new CustomEvent(KDS_LOCAL_EVENT, {
        detail: { eventSlug, orders },
      })
    );
  } catch {
    // Ignora em ambientes restritos
  }
}

export function generateNextKdsCode(orders: KdsOrder[]): string {
  let maxNumber = 100;
  for (const order of orders) {
    const match = order.code.match(/(\d+)/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }
  return `#KDS-${maxNumber + 1}`;
}

/**
 * Carrega os pedidos da fila KDS para o evento.
 * Na primeira leitura, semeia pedidos realistas de Cozinha e Bar.
 */
export function loadKdsOrders(eventSlug = "default"): KdsOrder[] {
  const key = getStorageKey(eventSlug);
  const raw = safeReadStorage(key);

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed as KdsOrder[];
      }
    } catch {
      // JSON corrompido — recria seed inicial
    }
  }

  const seeded = buildInitialSeedOrders(eventSlug);
  safeWriteStorage(key, JSON.stringify(seeded));
  return seeded;
}

export function saveKdsOrders(orders: KdsOrder[], eventSlug = "default"): void {
  const key = getStorageKey(eventSlug);
  safeWriteStorage(key, JSON.stringify(orders));
  broadcastKdsUpdate(eventSlug, orders);
}

/**
 * Adiciona um novo pedido à fila KDS e sincroniza em tempo real via BroadcastChannel.
 */
export function pushKdsOrder(input: PushKdsOrderInput): KdsOrder {
  const eventSlug = input.eventSlug.trim() || "default";
  const current = loadKdsOrders(eventSlug);
  const nowIso = new Date().toISOString();

  const computedTotal =
    typeof input.totalCents === "number"
      ? input.totalCents
      : input.items.reduce(
          (acc, item) => acc + item.quantity * item.unitPriceCents,
          0
        );

  const newOrder: KdsOrder = {
    id: `kds_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    code: input.code || generateNextKdsCode(current),
    eventSlug,
    station: input.station,
    origin: input.origin,
    status: "NOVO",
    items: input.items,
    totalCents: computedTotal,
    paymentMethod: input.paymentMethod,
    customerLabel: input.customerLabel,
    nsu: input.nsu,
    authCode: input.authCode,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const next = [newOrder, ...current];
  saveKdsOrders(next, eventSlug);
  return newOrder;
}

/**
 * Atualiza o status de um pedido KDS e propaga a mudança em tempo real.
 */
export function updateKdsOrderStatus(
  id: string,
  status: KdsOrderStatus,
  eventSlug = "default"
): KdsOrder[] {
  const current = loadKdsOrders(eventSlug);
  const nowIso = new Date().toISOString();
  const next = current.map((order) =>
    order.id === id ? { ...order, status, updatedAt: nowIso } : order
  );
  saveKdsOrders(next, eventSlug);
  return next;
}

/**
 * Assina atualizações em tempo real de pedidos KDS vindos de outras abas
 * (como `/totem/[slug]`) ou da mesma janela.
 */
export function subscribeKdsOrders(
  eventSlug: string,
  onChange: (orders: KdsOrder[]) => void
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const targetKey = getStorageKey(eventSlug);
  let channel: BroadcastChannel | null = null;

  try {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(KDS_BROADCAST_CHANNEL);
      channel.onmessage = (event: MessageEvent) => {
        const data = event.data as {
          type?: string;
          eventSlug?: string;
          orders?: KdsOrder[];
        } | null;
        if (
          data?.type === "KDS_SYNC" &&
          data.eventSlug === eventSlug &&
          Array.isArray(data.orders)
        ) {
          onChange(data.orders);
        }
      };
    }
  } catch {
    channel = null;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === targetKey) {
      onChange(loadKdsOrders(eventSlug));
    }
  };

  const handleLocalEvent = (event: Event) => {
    const custom = event as CustomEvent<{
      eventSlug?: string;
      orders?: KdsOrder[];
    }>;
    if (
      custom.detail?.eventSlug === eventSlug &&
      Array.isArray(custom.detail.orders)
    ) {
      onChange(custom.detail.orders);
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(KDS_LOCAL_EVENT, handleLocalEvent);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(KDS_LOCAL_EVENT, handleLocalEvent);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignora erro de fechamento
      }
    }
  };
}
