export type ParkingCellType =
  | "EMPTY"
  | "STANDARD"
  | "VIP"
  | "PCD"
  | "MOTO"
  | "VALET"
  | "EV"
  | "VAN"
  | "ROAD"
  | "GATE_IN"
  | "GATE_OUT"
  | "PEDESTRIAN_EXIT"
  | "OBSTACLE";

export type ParkingMappingMode = "NUMBERED_SPOTS" | "ZONES_ONLY" | "HYBRID";

export type ParkingSpotCategory =
  | "STANDARD"
  | "VIP"
  | "PCD"
  | "MOTO"
  | "VALET"
  | "EV"
  | "VAN";

export interface ParkingCategoryPrice {
  onSiteCents: number;
  presaleCents: number;
}

export interface ParkingZoneSummary {
  id: string;
  spotType: ParkingSpotCategory;
  name: string;
  description: string;
  colorHex: string;
  capacity: number;
  soldCount: number;
  remaining: number;
  onSitePriceCents: number;
  presalePriceCents: number;
  discountPercent: number;
  walkingMinutes: number;
}

export interface ParkingLotDTO {
  id: string;
  eventSlug: string;
  lotName: string;
  mode: ParkingMappingMode;
  rows: number;
  cols: number;
  backgroundUrl?: string | null;
  gateAddress: string;
  gateLat: number;
  gateLng: number;
  walkingMinutes: number;
  presaleEndsLabel: string;
  prices: Record<ParkingSpotCategory, ParkingCategoryPrice>;
  grid: ParkingCellType[][];
  occupiedSpots: string[];
  zones: ParkingZoneSummary[];
}

export interface SelectedParkingItem {
  lotId: string;
  lotName: string;
  selectionMode: "SPOT" | "ZONE";
  spotCode?: string;
  zoneId?: string;
  spotType: ParkingSpotCategory;
  label: string;
  onSitePriceCents: number;
  presalePriceCents: number;
  vehiclePlate?: string;
  gateAddress: string;
  gateLat: number;
  gateLng: number;
  walkingMinutes: number;
}

export interface WalletParkingPass {
  id: string;
  eventSlug: string;
  eventTitle: string;
  lotName: string;
  spotLabel: string;
  spotType: ParkingSpotCategory;
  qrCodeToken: string;
  vehiclePlate: string;
  onSitePriceCents: number;
  paidPriceCents: number;
  gateAddress: string;
  gateLat: number;
  gateLng: number;
  walkingMinutes: number;
  savedSpotNote?: string;
  status: "ACTIVE" | "CHECKED_IN" | "EXITED";
  createdAt: string;
}

export const PARKING_ROWS = 10;
export const PARKING_COLS = 14;
export const PARKING_ROW_LETTERS = "ABCDEFGHIJ";

export const PARKING_MAP_STORAGE_PREFIX = "moova_parking_lot_v2_";
export const PARKING_WALLET_STORAGE_KEY = "moova_wallet_parking_passes_v1";

export const DEFAULT_PARKING_PRICES: Record<
  ParkingSpotCategory,
  ParkingCategoryPrice
> = {
  STANDARD: { onSiteCents: 5000, presaleCents: 3500 }, // 30% OFF
  VIP: { onSiteCents: 9500, presaleCents: 6900 }, // 27% OFF
  PCD: { onSiteCents: 0, presaleCents: 0 }, // Gratuito
  MOTO: { onSiteCents: 2500, presaleCents: 1800 }, // 28% OFF
  VALET: { onSiteCents: 12000, presaleCents: 8900 }, // 26% OFF
  EV: { onSiteCents: 8000, presaleCents: 5900 }, // 26% OFF (Carregador elétrico)
  VAN: { onSiteCents: 14000, presaleCents: 9900 }, // 29% OFF
};

export const PARKING_SPOT_META: Record<
  ParkingSpotCategory,
  { name: string; description: string; colorHex: string; walkingMinutes: number }
> = {
  VIP: {
    name: "VIP Coberta (Frente ao Acesso)",
    description: "Vaga coberta ao lado da saída de pedestres com embarque rápido.",
    colorHex: "#7C3AED",
    walkingMinutes: 1,
  },
  VALET: {
    name: "Valet Oficial MOOVA",
    description: "Entrega na porta principal com manobrista segurado.",
    colorHex: "#D946EF",
    walkingMinutes: 1,
  },
  PCD: {
    name: "PCD & Acessibilidade",
    description: "Acesso nivelado sem escadas a 30m da portaria principal.",
    colorHex: "#2563EB",
    walkingMinutes: 1,
  },
  EV: {
    name: "Carro Elétrico (Recarga Wallbox)",
    description: "Vaga reservada com carregador Tipo 2 incluso durante o evento.",
    colorHex: "#10B981",
    walkingMinutes: 2,
  },
  STANDARD: {
    name: "Estacionamento Oficial Padrão",
    description: "Pátio iluminado, monitorado 24h com cancela QR/Placa.",
    colorHex: "#0EA5E9",
    walkingMinutes: 3,
  },
  MOTO: {
    name: "Bolsão Motos",
    description: "Área exclusiva para motocicletas próximo à guarita.",
    colorHex: "#F59E0B",
    walkingMinutes: 2,
  },
  VAN: {
    name: "Vans & Excursões",
    description: "Baia ampla para vans de grupos e caravanas.",
    colorHex: "#6366F1",
    walkingMinutes: 4,
  },
};

export function isParkingSpotCell(cell: ParkingCellType): cell is ParkingSpotCategory {
  return (
    cell === "STANDARD" ||
    cell === "VIP" ||
    cell === "PCD" ||
    cell === "MOTO" ||
    cell === "VALET" ||
    cell === "EV" ||
    cell === "VAN"
  );
}

export function createEmptyParkingGrid(): ParkingCellType[][] {
  return Array.from({ length: PARKING_ROWS }, () =>
    Array.from({ length: PARKING_COLS }, () => "EMPTY" as ParkingCellType)
  );
}

export function createArenaParkingTemplate(): ParkingCellType[][] {
  const g = createEmptyParkingGrid();
  for (let c = 0; c < PARKING_COLS; c++) {
    g[2][c] = "ROAD";
    g[5][c] = "ROAD";
    g[8][c] = "ROAD";
  }
  for (let r = 0; r < PARKING_ROWS; r++) {
    g[r][6] = "ROAD";
    g[r][7] = "ROAD";
  }
  // Acesso de pedestres ao palco no topo central
  g[0][6] = "PEDESTRIAN_EXIT";
  g[0][7] = "PEDESTRIAN_EXIT";
  // Cancelas na base
  g[9][6] = "GATE_IN";
  g[9][7] = "GATE_OUT";

  // Fileiras A e B: Valet, PCD, VIP, EV e Moto próximos à entrada do palco
  for (let c = 0; c < 6; c++) {
    g[0][c] = c < 2 ? "VALET" : "VIP";
    g[1][c] = c < 2 ? "PCD" : "VIP";
  }
  for (let c = 8; c < PARKING_COLS; c++) {
    g[0][c] = c >= 12 ? "EV" : "VIP";
    g[1][c] = c >= 11 ? "MOTO" : "VIP";
  }
  // Fileiras Padrão
  for (const r of [3, 4, 6, 7]) {
    for (let c = 0; c < PARKING_COLS; c++) {
      if (c === 6 || c === 7) continue;
      g[r][c] = "STANDARD";
    }
  }
  // Baia de Vans na linha inferior esquerda
  g[9][0] = "VAN";
  g[9][1] = "VAN";
  g[9][2] = "VAN";
  return g;
}

export function buildZonesFromGrid(
  grid: ParkingCellType[][],
  prices: Record<ParkingSpotCategory, ParkingCategoryPrice>,
  occupiedSpots: string[]
): ParkingZoneSummary[] {
  const totals: Record<ParkingSpotCategory, number> = {
    STANDARD: 0,
    VIP: 0,
    PCD: 0,
    MOTO: 0,
    VALET: 0,
    EV: 0,
    VAN: 0,
  };
  const sold: Record<ParkingSpotCategory, number> = {
    STANDARD: 0,
    VIP: 0,
    PCD: 0,
    MOTO: 0,
    VALET: 0,
    EV: 0,
    VAN: 0,
  };

  const occupiedSet = new Set(occupiedSpots);
  grid.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (!isParkingSpotCell(cell)) return;
      totals[cell] += 1;
      const code = `${PARKING_ROW_LETTERS[r]}-${String(c + 1).padStart(2, "0")}`;
      if (occupiedSet.has(code)) {
        sold[cell] += 1;
      }
    });
  });

  const order: ParkingSpotCategory[] = [
    "VIP",
    "STANDARD",
    "EV",
    "VALET",
    "MOTO",
    "PCD",
    "VAN",
  ];

  return order
    .filter((type) => totals[type] > 0)
    .map((type) => {
      const price = prices[type] ?? DEFAULT_PARKING_PRICES[type];
      const discount =
        price.onSiteCents > 0
          ? Math.max(
              0,
              Math.round(
                ((price.onSiteCents - price.presaleCents) / price.onSiteCents) *
                  100
              )
            )
          : 0;
      const meta = PARKING_SPOT_META[type];
      return {
        id: `zone-${type.toLowerCase()}`,
        spotType: type,
        name: meta.name,
        description: meta.description,
        colorHex: meta.colorHex,
        capacity: totals[type],
        soldCount: sold[type],
        remaining: Math.max(0, totals[type] - sold[type]),
        onSitePriceCents: price.onSiteCents,
        presalePriceCents: price.presaleCents,
        discountPercent: discount,
        walkingMinutes: meta.walkingMinutes,
      };
    });
}

export function buildDefaultParkingLot(
  eventSlug: string,
  venueName = "Arena Moova"
): ParkingLotDTO {
  const grid = createArenaParkingTemplate();
  const occupiedSpots = ["A-03", "A-04", "B-09", "D-02", "D-03", "D-04", "G-10"];
  return {
    id: `lot-${eventSlug}`,
    eventSlug,
    lotName: `Estacionamento Oficial — ${venueName}`,
    mode: "HYBRID",
    rows: PARKING_ROWS,
    cols: PARKING_COLS,
    backgroundUrl: null,
    gateAddress: `Portão Sul (Cancela QR/Placa) — ${venueName}, Brasília - DF`,
    gateLat: -15.8152,
    gateLng: -47.8529,
    walkingMinutes: 2,
    presaleEndsLabel: "Tarifa antecipada válida até 2h antes da abertura",
    prices: { ...DEFAULT_PARKING_PRICES },
    grid,
    occupiedSpots,
    zones: buildZonesFromGrid(grid, DEFAULT_PARKING_PRICES, occupiedSpots),
  };
}

export function loadLocalParkingLot(eventSlug: string): ParkingLotDTO | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(
      `${PARKING_MAP_STORAGE_PREFIX}${eventSlug}`
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ParkingLotDTO;
    if (!parsed || !Array.isArray(parsed.grid)) return null;
    return {
      ...parsed,
      zones: buildZonesFromGrid(
        parsed.grid,
        parsed.prices ?? DEFAULT_PARKING_PRICES,
        parsed.occupiedSpots ?? []
      ),
    };
  } catch {
    return null;
  }
}

export function saveLocalParkingLot(lot: ParkingLotDTO): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${PARKING_MAP_STORAGE_PREFIX}${lot.eventSlug}`,
      JSON.stringify(lot)
    );
  } catch {
    // ignore storage quota errors
  }
}

export function loadWalletParkingPasses(): WalletParkingPass[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PARKING_WALLET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWalletParkingPass(pass: WalletParkingPass): void {
  if (typeof window === "undefined") return;
  try {
    const current = loadWalletParkingPasses();
    const filtered = current.filter((p) => p.qrCodeToken !== pass.qrCodeToken);
    window.localStorage.setItem(
      PARKING_WALLET_STORAGE_KEY,
      JSON.stringify([pass, ...filtered])
    );
  } catch {
    // ignore storage errors
  }
}

export function updateWalletParkingPasses(passes: WalletParkingPass[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PARKING_WALLET_STORAGE_KEY,
      JSON.stringify(passes)
    );
  } catch {
    // ignore storage errors
  }
}
