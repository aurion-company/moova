import { NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";
import {
  DEFAULT_PARKING_PRICES,
  PARKING_ROW_LETTERS,
  buildDefaultParkingLot,
  buildZonesFromGrid,
  isParkingSpotCell,
  type ParkingCategoryPrice,
  type ParkingCellType,
  type ParkingLotDTO,
  type ParkingMappingMode,
  type ParkingSpotCategory,
} from "@/lib/parking-data";

function mapCategoryToPrismaEnum(
  cat: ParkingSpotCategory
): "STANDARD" | "VIP_COVERED" | "PCD" | "MOTO" | "VALET" | "EV_CHARGER" | "VAN_BUS" {
  switch (cat) {
    case "VIP":
      return "VIP_COVERED";
    case "EV":
      return "EV_CHARGER";
    case "VAN":
      return "VAN_BUS";
    default:
      return cat;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventSlug = searchParams.get("eventSlug")?.trim() || "eclipse-techno-setor-de-clubes";
  const venueName = searchParams.get("venueName")?.trim() || "Arena Moova";

  try {
    if (canQueryDb()) {
      const lot = await withDbTimeout(
        prisma.parkingLot.findUnique({
          where: { eventSlug },
          include: {
            spots: { where: { status: { in: ["SOLD", "RESERVED", "BLOCKED"] } } },
          },
        })
      );

      if (lot) {
        const grid = Array.isArray(lot.gridJson)
          ? (lot.gridJson as ParkingCellType[][])
          : buildDefaultParkingLot(eventSlug, venueName).grid;
        const prices =
          lot.pricesJson &&
          typeof lot.pricesJson === "object" &&
          !Array.isArray(lot.pricesJson)
            ? ({
                ...DEFAULT_PARKING_PRICES,
                ...(lot.pricesJson as unknown as Record<string, ParkingCategoryPrice>),
              } as Record<ParkingSpotCategory, ParkingCategoryPrice>)
            : DEFAULT_PARKING_PRICES;
        const occupiedSpots = lot.spots.map((s) => s.code);

        const dto: ParkingLotDTO = {
          id: lot.id,
          eventSlug: lot.eventSlug,
          lotName: lot.name,
          mode: lot.mode as ParkingMappingMode,
          rows: lot.rows,
          cols: lot.cols,
          backgroundUrl: lot.backgroundUrl,
          gateAddress: lot.gateAddress ?? `Portão Oficial — ${venueName}`,
          gateLat: lot.gateLat ?? -15.8152,
          gateLng: lot.gateLng ?? -47.8529,
          walkingMinutes: lot.walkingMinutes,
          presaleEndsLabel: "Tarifa antecipada válida até 2h antes da abertura",
          prices,
          grid,
          occupiedSpots,
          zones: buildZonesFromGrid(grid, prices, occupiedSpots),
        };
        return NextResponse.json({ ok: true, persisted: true, lot: dto });
      }
    }
  } catch {
    // Fallback para template padrão quando PostgreSQL está offline
  }

  return NextResponse.json({
    ok: true,
    persisted: false,
    lot: buildDefaultParkingLot(eventSlug, venueName),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventSlug?: string;
      orgId?: string;
      lotName?: string;
      mode?: ParkingMappingMode;
      rows?: number;
      cols?: number;
      backgroundUrl?: string | null;
      gateAddress?: string;
      gateLat?: number;
      gateLng?: number;
      walkingMinutes?: number;
      prices?: Record<ParkingSpotCategory, ParkingCategoryPrice>;
      grid?: ParkingCellType[][];
    };

    const eventSlug = body.eventSlug?.trim() || "eclipse-techno-setor-de-clubes";
    const lotName = body.lotName?.trim() || "Estacionamento Oficial MOOVA";
    const mode: ParkingMappingMode = body.mode ?? "HYBRID";
    const grid = Array.isArray(body.grid)
      ? body.grid
      : buildDefaultParkingLot(eventSlug).grid;
    const prices = {
      ...DEFAULT_PARKING_PRICES,
      ...(body.prices ?? {}),
    } as Record<ParkingSpotCategory, ParkingCategoryPrice>;
    const zones = buildZonesFromGrid(grid, prices, []);

    const responseDto: ParkingLotDTO = {
      id: `lot-${eventSlug}`,
      eventSlug,
      lotName,
      mode,
      rows: body.rows ?? grid.length,
      cols: body.cols ?? (grid[0]?.length ?? 14),
      backgroundUrl: body.backgroundUrl ?? null,
      gateAddress: body.gateAddress?.trim() || "Portão Oficial — Cancela QR/Placa",
      gateLat: Number.isFinite(body.gateLat) ? Number(body.gateLat) : -15.8152,
      gateLng: Number.isFinite(body.gateLng) ? Number(body.gateLng) : -47.8529,
      walkingMinutes: Math.max(1, Number(body.walkingMinutes) || 2),
      presaleEndsLabel: "Tarifa antecipada válida até 2h antes da abertura",
      prices,
      grid,
      occupiedSpots: [],
      zones,
    };

    if (canQueryDb()) {
      try {
        const eventRow = await withDbTimeout(
          prisma.event.findUnique({
            where: { slug: eventSlug },
            select: { id: true, orgId: true },
          })
        );

        const savedLot = await withDbTimeout(
          prisma.parkingLot.upsert({
            where: { eventSlug },
            update: {
              name: lotName,
              mode,
              rows: responseDto.rows,
              cols: responseDto.cols,
              backgroundUrl: responseDto.backgroundUrl,
              gridJson: JSON.parse(JSON.stringify(grid)),
              pricesJson: JSON.parse(JSON.stringify(prices)),
              gateAddress: responseDto.gateAddress,
              gateLat: responseDto.gateLat,
              gateLng: responseDto.gateLng,
              walkingMinutes: responseDto.walkingMinutes,
              eventId: eventRow?.id ?? null,
            },
            create: {
              eventSlug,
              eventId: eventRow?.id ?? null,
              orgId: eventRow?.orgId ?? body.orgId ?? "org-default",
              name: lotName,
              mode,
              rows: responseDto.rows,
              cols: responseDto.cols,
              backgroundUrl: responseDto.backgroundUrl,
              gridJson: JSON.parse(JSON.stringify(grid)),
              pricesJson: JSON.parse(JSON.stringify(prices)),
              gateAddress: responseDto.gateAddress,
              gateLat: responseDto.gateLat,
              gateLng: responseDto.gateLng,
              walkingMinutes: responseDto.walkingMinutes,
            },
          })
        );

        // Sincroniza zonas e vagas disponíveis (preservando vagas já vendidas)
        await withDbTimeout(
          prisma.parkingZone.deleteMany({ where: { lotId: savedLot.id } })
        );
        if (zones.length > 0) {
          await withDbTimeout(
            prisma.parkingZone.createMany({
              data: zones.map((z) => ({
                lotId: savedLot.id,
                name: z.name,
                spotType: mapCategoryToPrismaEnum(z.spotType),
                colorHex: z.colorHex,
                capacity: z.capacity,
                soldCount: z.soldCount,
                onSitePriceCents: z.onSitePriceCents,
                presalePriceCents: z.presalePriceCents,
                walkingMinutes: z.walkingMinutes,
              })),
            })
          );
        }

        const spotRows: {
          lotId: string;
          code: string;
          row: number;
          col: number;
          spotType:
            | "STANDARD"
            | "VIP_COVERED"
            | "PCD"
            | "MOTO"
            | "VALET"
            | "EV_CHARGER"
            | "VAN_BUS";
          onSitePriceCents: number;
          presalePriceCents: number;
        }[] = [];

        grid.forEach((row, r) => {
          row.forEach((cell, c) => {
            if (!isParkingSpotCell(cell)) return;
            const code = `${PARKING_ROW_LETTERS[r] ?? "X"}-${String(c + 1).padStart(2, "0")}`;
            const p = prices[cell] ?? DEFAULT_PARKING_PRICES[cell];
            spotRows.push({
              lotId: savedLot.id,
              code,
              row: r,
              col: c,
              spotType: mapCategoryToPrismaEnum(cell),
              onSitePriceCents: p.onSiteCents,
              presalePriceCents: p.presaleCents,
            });
          });
        });

        await withDbTimeout(
          prisma.parkingSpot.deleteMany({
            where: { lotId: savedLot.id, status: "AVAILABLE" },
          })
        );
        if (spotRows.length > 0) {
          await withDbTimeout(
            prisma.parkingSpot.createMany({
              data: spotRows,
              skipDuplicates: true,
            })
          );
        }

        responseDto.id = savedLot.id;
        return NextResponse.json({ ok: true, persisted: true, lot: responseDto });
      } catch {
        // fallback gracioso
      }
    }

    return NextResponse.json({ ok: true, persisted: false, lot: responseDto });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao salvar mapa." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      action: "UPDATE_PLATE" | "SAVE_SPOT_NOTE" | "GATE_CHECKIN";
      qrCodeToken?: string;
      vehiclePlate?: string;
      savedSpotNote?: string;
    };

    if (!body.qrCodeToken) {
      return NextResponse.json(
        { ok: false, error: "qrCodeToken é obrigatório." },
        { status: 400 }
      );
    }

    if (canQueryDb()) {
      try {
        if (body.action === "UPDATE_PLATE") {
          await withDbTimeout(
            prisma.parkingPass.update({
              where: { qrCodeToken: body.qrCodeToken },
              data: { vehiclePlate: body.vehiclePlate?.toUpperCase() ?? null },
            })
          );
        } else if (body.action === "SAVE_SPOT_NOTE") {
          await withDbTimeout(
            prisma.parkingPass.update({
              where: { qrCodeToken: body.qrCodeToken },
              data: { savedSpotNote: body.savedSpotNote ?? null },
            })
          );
        } else if (body.action === "GATE_CHECKIN") {
          await withDbTimeout(
            prisma.parkingPass.update({
              where: { qrCodeToken: body.qrCodeToken },
              data: { status: "CHECKED_IN", enteredAt: new Date() },
            })
          );
        }
        return NextResponse.json({ ok: true, persisted: true });
      } catch {
        // fallback
      }
    }

    return NextResponse.json({ ok: true, persisted: false });
  } catch {
    return NextResponse.json({ ok: false, error: "Requisição inválida." }, { status: 400 });
  }
}
