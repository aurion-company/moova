export type ExternalReservationProvider =
  | "NONE"
  | "GETIN"
  | "TAGME"
  | "THEFORK"
  | "OPENTABLE"
  | "GOOMER"
  | "ANOTA_AI"
  | "CUSTOM_WEBHOOK";

export interface RestaurantScheduleConfig {
  slug: string;
  openDays: string[];
  timeSlots: string[];
  maxSeatsPerSlot: number;
  depositPerPersonCents: number;
  externalProvider: ExternalReservationProvider;
  externalApiUrl: string;
  externalApiKey: string;
  autoSyncEnabled: boolean;
  lastSyncedAt?: string;
}

export const EXTERNAL_PROVIDER_META: Record<
  ExternalReservationProvider,
  { label: string; docsHint: string; defaultEndpoint: string }
> = {
  NONE: {
    label: "Apenas Motor Nativo MOOVA",
    docsHint: "Reservas gerenciadas 100% no painel /parceiro da MOOVA.",
    defaultEndpoint: "",
  },
  GETIN: {
    label: "GetIn (Reservas & Fila)",
    docsHint: "Sincroniza disponibilidade de mesas e check-ins via API GetIn.",
    defaultEndpoint: "https://api.getinapp.com.br/v1/reservations/sync",
  },
  TAGME: {
    label: "Tagme (Gestão de Reservas)",
    docsHint: "Envia reservas confirmadas na MOOVA direto para o mapa de mesas Tagme.",
    defaultEndpoint: "https://api.tagme.com.br/v2/webhooks/moova",
  },
  THEFORK: {
    label: "TheFork Manager",
    docsHint: "Integração de turnos e confirmação de no-show via TheFork Partner API.",
    defaultEndpoint: "https://partner-api.thefork.com/v1/availability",
  },
  OPENTABLE: {
    label: "OpenTable API",
    docsHint: "Sincronização de inventário de mesas e horários em tempo real.",
    defaultEndpoint: "https://platform.opentable.com/sync/v2/bookings",
  },
  GOOMER: {
    label: "Goomer / Cardápio & Mesas",
    docsHint: "Conecta reservas MOOVA + comandas digitais no PDV Goomer.",
    defaultEndpoint: "https://api.goomer.com.br/v1/integrations/moova",
  },
  ANOTA_AI: {
    label: "Anota AI (WhatsApp & Mesas)",
    docsHint: "Notifica o bot Anota AI automaticamente quando um cliente reserva.",
    defaultEndpoint: "https://api.anota.ai/v1/webhooks/reservations",
  },
  CUSTOM_WEBHOOK: {
    label: "Webhook REST Customizado (ERP / PDV Próprio)",
    docsHint: "Envia POST JSON assinado (HMAC) para qualquer URL do restaurante.",
    defaultEndpoint: "https://api.seurestaurante.com.br/webhooks/moova-reservas",
  },
};

export const DEFAULT_SCHEDULE_CONFIG: Omit<RestaurantScheduleConfig, "slug"> = {
  openDays: ["Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
  timeSlots: ["18:30", "19:30", "20:30", "21:30", "22:00"],
  maxSeatsPerSlot: 24,
  depositPerPersonCents: 2500,
  externalProvider: "NONE",
  externalApiUrl: "",
  externalApiKey: "",
  autoSyncEnabled: true,
};

const STORAGE_KEY = "moova-restaurant-schedules-v1";

export function getRestaurantSchedule(slug: string): RestaurantScheduleConfig {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<
          string,
          RestaurantScheduleConfig
        >;
        if (parsed[slug]) {
          return parsed[slug];
        }
      }
    } catch {
      // ignora
    }
  }
  return { slug, ...DEFAULT_SCHEDULE_CONFIG };
}

export function saveRestaurantSchedule(config: RestaurantScheduleConfig): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw
      ? (JSON.parse(raw) as Record<string, RestaurantScheduleConfig>)
      : {};
    parsed[config.slug] = {
      ...config,
      timeSlots: Array.from(new Set(config.timeSlots)).sort(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    window.dispatchEvent(new CustomEvent("moova-restaurant-schedule-change"));
  } catch {
    // WebView restrito
  }
}
