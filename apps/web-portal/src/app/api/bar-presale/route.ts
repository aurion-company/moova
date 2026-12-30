import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";
import {
  DEFAULT_BAR_MENU,
  type BarCategory,
  type BarMenuItem,
  type WalletBarVoucherOrder,
} from "@/lib/bar-digital-data";

function generateBarPickupCode(): string {
  return `BAR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function normalizeCategory(raw: string): BarCategory {
  const up = raw.toUpperCase();
  if (up.includes("COMBO")) return "Combos";
  if (up.includes("DRINK")) return "Drinks";
  if (up.includes("SEM") || up.includes("AGUA") || up.includes("ÁGUA")) {
    return "Sem Álcool";
  }
  if (up.includes("COMIDA") || up.includes("FOOD") || up.includes("ALIMENT")) {
    return "Comidas";
  }
  return "Cervejas";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventSlug = searchParams.get("eventSlug")?.trim() || "eclipse-techno-setor-de-clubes";

  try {
    if (canQueryDb()) {
      const dbItems = await withDbTimeout(
        prisma.barMenuItem.findMany({
          where: { eventSlug, isAvailable: true },
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        })
      );

      if (dbItems.length > 0) {
        const items: BarMenuItem[] = dbItems.map((it) => {
          const onSite = it.onSitePriceCents > 0 ? it.onSitePriceCents : it.priceCents;
          const presale =
            it.presalePriceCents && it.presalePriceCents > 0
              ? it.presalePriceCents
              : Math.round(onSite * (1 - (it.presaleDiscountPercent || 15) / 100));
          const discount =
            onSite > 0 ? Math.max(0, Math.round(((onSite - presale) / onSite) * 100)) : 0;

          return {
            id: it.id,
            sku: it.sku ?? it.id.slice(0, 8).toUpperCase(),
            name: it.name,
            description: it.description ?? "Retirada expressa sem fila no balcão oficial.",
            category: normalizeCategory(it.category),
            priceCents: onSite,
            onSitePriceCents: onSite,
            presalePriceCents: presale,
            presaleDiscountPercent: discount,
            presaleEnabled: it.presaleEnabled && presale < onSite,
            stockQty: it.stockQty,
            available: it.isAvailable,
            isAlcoholic: it.isAlcoholic,
            isCombo: it.isCombo,
            badge: it.badge ?? undefined,
            pickupStation: it.pickupStation,
            photoUrl:
              it.imageUrl ??
              "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=500&auto=format&fit=crop&q=80",
          };
        });
        return NextResponse.json({ ok: true, persisted: true, items });
      }
    }
  } catch {
    // Fallback para DEFAULT_BAR_MENU
  }

  return NextResponse.json({
    ok: true,
    persisted: false,
    items: DEFAULT_BAR_MENU,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventSlug?: string;
      eventTitle?: string;
      orderId?: string;
      userId?: string;
      isPresale?: boolean;
      paymentMethod?: string;
      unusedPolicy?: "CONVERT_MOOVS" | "PIX_REFUND";
      items: {
        menuItemId: string;
        name: string;
        pickupStation?: string;
        photoUrl?: string;
        qty: number;
        unitPriceCents: number;
        onSitePriceCents: number;
      }[];
    };

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Adicione ao menos 1 item do bar." },
        { status: 400 }
      );
    }

    const eventSlug = body.eventSlug?.trim() || "evento-moova";
    const eventTitle = body.eventTitle?.trim() || "Evento MOOVA";
    const pickupCode = generateBarPickupCode();
    const isPresale = body.isPresale ?? true;
    const unusedPolicy = body.unusedPolicy ?? "CONVERT_MOOVS";

    const totalCents = body.items.reduce(
      (acc, i) => acc + Math.max(0, i.unitPriceCents) * Math.max(1, i.qty),
      0
    );
    const subtotalOnSiteCents = body.items.reduce(
      (acc, i) => acc + Math.max(0, i.onSitePriceCents) * Math.max(1, i.qty),
      0
    );
    const savingsCents = Math.max(0, subtotalOnSiteCents - totalCents);

    const voucherOrder: WalletBarVoucherOrder = {
      id: `bar-${crypto.randomBytes(6).toString("hex")}`,
      eventSlug,
      eventTitle,
      pickupCode,
      isPresale,
      totalCents,
      subtotalOnSiteCents,
      savingsCents,
      unusedPolicy,
      status: "PAID",
      createdAt: new Date().toISOString(),
      items: body.items.map((it, idx) => ({
        id: `bi-${idx}-${Date.now()}`,
        menuItemId: it.menuItemId,
        itemName: it.name,
        pickupStation: it.pickupStation ?? "Bar Pista Central",
        photoUrl: it.photoUrl,
        unitPriceCents: it.unitPriceCents,
        onSitePriceCents: it.onSitePriceCents,
        qtyPurchased: Math.max(1, it.qty),
        qtyRedeemed: 0,
      })),
    };

    if (canQueryDb()) {
      try {
        const created = await withDbTimeout(
          prisma.barOrder.create({
            data: {
              orderId: body.orderId ?? null,
              eventSlug,
              userId: body.userId ?? null,
              pickupCode,
              isPresale,
              itemsJson: body.items,
              subtotalOnSiteCents,
              savingsCents,
              totalCents,
              paymentMethod: body.paymentMethod ?? "PIX",
              unusedPolicy,
              status: "PAID",
              items: {
                create: body.items.map((it) => ({
                  menuItemId: it.menuItemId,
                  itemName: it.name,
                  pickupStation: it.pickupStation ?? "Bar Pista Central",
                  unitPriceCents: it.unitPriceCents,
                  onSitePriceCents: it.onSitePriceCents,
                  qtyPurchased: Math.max(1, it.qty),
                  qtyRedeemed: 0,
                })),
              },
            },
            include: { items: true },
          })
        );

        voucherOrder.id = created.id;
        voucherOrder.items = created.items.map((ci) => ({
          id: ci.id,
          menuItemId: ci.menuItemId,
          itemName: ci.itemName,
          pickupStation: ci.pickupStation,
          unitPriceCents: ci.unitPriceCents,
          onSitePriceCents: ci.onSitePriceCents,
          qtyPurchased: ci.qtyPurchased,
          qtyRedeemed: ci.qtyRedeemed,
          transferredTo: ci.transferredToUser,
        }));

        return NextResponse.json({
          ok: true,
          persisted: true,
          voucher: voucherOrder,
        });
      } catch {
        // fallback offline
      }
    }

    return NextResponse.json({
      ok: true,
      persisted: false,
      voucher: voucherOrder,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao criar pré-venda do bar." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      action: "REDEEM_PARTIAL" | "TRANSFER_UNIT" | "CONVERT_UNUSED_MOOVS";
      pickupCode: string;
      barOrderItemId?: string;
      qty?: number;
      station?: string;
      targetFriend?: string;
    };

    if (!body.pickupCode) {
      return NextResponse.json(
        { ok: false, error: "pickupCode obrigatório." },
        { status: 400 }
      );
    }

    if (canQueryDb()) {
      try {
        const order = await withDbTimeout(
          prisma.barOrder.findUnique({
            where: { pickupCode: body.pickupCode },
            include: { items: true },
          })
        );

        if (order && body.action === "REDEEM_PARTIAL" && body.barOrderItemId) {
          const target = order.items.find((i) => i.id === body.barOrderItemId);
          const qtyToRedeem = Math.max(1, body.qty ?? 1);
          if (target && target.qtyRedeemed + qtyToRedeem <= target.qtyPurchased) {
            await withDbTimeout(
              prisma.$transaction([
                prisma.barOrderItem.update({
                  where: { id: target.id },
                  data: { qtyRedeemed: { increment: qtyToRedeem } },
                }),
                prisma.barOrderRedemption.create({
                  data: {
                    barOrderId: order.id,
                    barOrderItemId: target.id,
                    qty: qtyToRedeem,
                    station: body.station ?? target.pickupStation,
                  },
                }),
              ])
            );

            const allFullyRedeemed = order.items.every((i) =>
              i.id === target.id
                ? i.qtyRedeemed + qtyToRedeem >= i.qtyPurchased
                : i.qtyRedeemed >= i.qtyPurchased
            );
            await withDbTimeout(
              prisma.barOrder.update({
                where: { id: order.id },
                data: {
                  status: allFullyRedeemed ? "REDEEMED" : "PARTIALLY_REDEEMED",
                  redeemedAt: allFullyRedeemed ? new Date() : order.redeemedAt,
                },
              })
            );
            return NextResponse.json({ ok: true, persisted: true });
          }
        }
      } catch {
        // fallback offline
      }
    }

    return NextResponse.json({ ok: true, persisted: false });
  } catch {
    return NextResponse.json({ ok: false, error: "Erro na operação do bar." }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as {
      eventSlug?: string;
      orgId?: string;
      cutoffHoursBeforeEvent?: number;
      items?: {
        name: string;
        category?: string;
        onSitePriceCents: number;
        presalePriceCents: number;
        presaleDiscountPercent: number;
        stockQty?: number;
        imageUrl?: string;
        pickupStation?: string;
      }[];
    };

    const eventSlug = body.eventSlug?.trim() || "eclipse-techno-setor-de-clubes";
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Envie ao menos 1 item para publicar o cardápio." },
        { status: 400 }
      );
    }

    let persisted = false;
    if (canQueryDb()) {
      try {
        const eventRow = await withDbTimeout(
          prisma.event.findUnique({
            where: { slug: eventSlug },
            select: { id: true, orgId: true, startAt: true },
          })
        );
        const cutoffHours = Math.max(0, Number(body.cutoffHoursBeforeEvent ?? 2));
        const presaleEndsAt = eventRow
          ? new Date(eventRow.startAt.getTime() - cutoffHours * 60 * 60 * 1000)
          : null;

        await withDbTimeout(
          prisma.barMenuItem.deleteMany({ where: { eventSlug } })
        );
        await withDbTimeout(
          prisma.barMenuItem.createMany({
            data: items.map((it, idx) => ({
              eventId: eventRow?.id ?? null,
              eventSlug,
              orgId: eventRow?.orgId ?? body.orgId ?? "org-default",
              name: it.name,
              category: it.category ?? "DRINKS",
              priceCents: it.onSitePriceCents,
              onSitePriceCents: it.onSitePriceCents,
              presalePriceCents: it.presalePriceCents,
              presaleDiscountPercent: it.presaleDiscountPercent,
              presaleEnabled: it.presalePriceCents < it.onSitePriceCents,
              presaleEndsAt,
              stockQty: it.stockQty ?? 100,
              pickupStation: it.pickupStation ?? "Bar Pista Central",
              isCombo: (it.category ?? "").toUpperCase().includes("COMBO"),
              isAlcoholic: !(it.category ?? "").toUpperCase().includes("SEM"),
              imageUrl: it.imageUrl ?? null,
              isAvailable: true,
              sortOrder: idx,
            })),
          })
        );
        persisted = true;
      } catch {
        // Fallback gracioso offline
      }
    }

    return NextResponse.json({
      ok: true,
      persisted,
      eventSlug,
      publishedCount: items.length,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao publicar cardápio." },
      { status: 400 }
    );
  }
}
