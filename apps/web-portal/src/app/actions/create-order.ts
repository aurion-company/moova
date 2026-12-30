"use server";

import crypto from "crypto";
import { prisma } from "@moova/database";
import {
  calculateOrderSplit,
  MOOVS_EXPIRATION_DAYS,
  PARKING_ADDON_PRICE_CENTS,
  createGatewayCharge,
  validateMultiCardAllocations,
  type PaymentGatewayProvider,
  type MultiCardAllocation,
} from "@moova/shared-types";
import { revalidatePath } from "next/cache";

export interface CheckoutHolderInput {
  tierId: string;
  tierName: string;
  unitPriceCents: number;
  holderName: string;
  holderCpf: string;
}

export interface GuestCheckoutInput {
  name: string;
  email: string;
  phone?: string;
  cpf?: string;
}

export interface BarPresaleOrderItemInput {
  menuItemId: string;
  name: string;
  pickupStation: string;
  qty: number;
  presalePriceCents: number;
  onSitePriceCents: number;
}

export interface SelectedParkingOrderInput {
  lotId: string;
  lotName: string;
  selectionMode: "SPOT" | "ZONE";
  spotCode?: string;
  zoneId?: string;
  spotType: string;
  label: string;
  onSitePriceCents: number;
  presalePriceCents: number;
  vehiclePlate?: string;
}

export interface CreateOrderInput {
  userId: string;
  eventSlug?: string;
  isMoovaPassMember: boolean;
  orgFeePercent: number;
  orgGatewayRecipientId: string;
  cashbackPercent: number;
  useMoovsCents: number;
  couponCode?: string;
  paymentMethod: "PIX" | "CREDIT_CARD";
  currency?: "BRL" | "USD" | "EUR";
  gatewayProvider?: PaymentGatewayProvider;
  cards?: MultiCardAllocation[];
  holders: CheckoutHolderInput[];
  guestCheckout?: GuestCheckoutInput;
  isRefundable?: boolean;
  cashlessPreloadCents?: number;
  barPresaleItems?: BarPresaleOrderItemInput[];
  parkingQty?: number;
  selectedParking?: SelectedParkingOrderInput | null;
}

export interface CreateOrderResult {
  ok: boolean;
  persisted: boolean;
  orderId: string;
  gatewayProvider: PaymentGatewayProvider;
  gatewayTxId: string;
  webhookEndpoint: string;
  cardsUsedCount: number;
  ticketCount: number;
  totalGrossCents: number;
  producerSplitCents: number;
  platformSplitCents: number;
  moovsEarnedCents: number;
  refundableFeeCents: number;
  cashlessPreloadCents: number;
  barPresaleCents: number;
  barPickupCode?: string;
  parkingAddonCents: number;
  parkingQrToken?: string;
  parkingLabel?: string;
  isGuestCheckout: boolean;
  guestEmail?: string;
  pixCopyPaste?: string;
  error?: string;
}

function generateTotpSecret(): string {
  return crypto.randomBytes(10).toString("hex").toUpperCase();
}

export async function createOrderAction(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const provider: PaymentGatewayProvider =
    input.gatewayProvider ?? "MERCADO_PAGO";

  if (!input.holders || input.holders.length === 0) {
    return {
      ok: false,
      persisted: false,
      orderId: "",
      gatewayProvider: provider,
      gatewayTxId: "",
      webhookEndpoint: `/api/webhooks/pix?provider=${provider}`,
      cardsUsedCount: 0,
      ticketCount: 0,
      totalGrossCents: 0,
      producerSplitCents: 0,
      platformSplitCents: 0,
      moovsEarnedCents: 0,
      refundableFeeCents: 0,
      cashlessPreloadCents: 0,
      barPresaleCents: 0,
      parkingAddonCents: 0,
      isGuestCheckout: Boolean(input.guestCheckout),
      error: "Selecione ao menos 1 ingresso.",
    };
  }

  const isGuestCheckout = Boolean(input.guestCheckout?.email?.trim());
  const normalizedGuestEmail = input.guestCheckout?.email?.trim().toLowerCase();
  if (input.guestCheckout && (!normalizedGuestEmail || !normalizedGuestEmail.includes("@"))) {
    return {
      ok: false,
      persisted: false,
      orderId: "",
      gatewayProvider: provider,
      gatewayTxId: "",
      webhookEndpoint: `/api/webhooks/pix?provider=${provider}`,
      cardsUsedCount: 0,
      ticketCount: 0,
      totalGrossCents: 0,
      producerSplitCents: 0,
      platformSplitCents: 0,
      moovsEarnedCents: 0,
      refundableFeeCents: 0,
      cashlessPreloadCents: 0,
      barPresaleCents: 0,
      parkingAddonCents: 0,
      isGuestCheckout: true,
      error: "Informe um e-mail válido para receber seus ingressos sem criar conta.",
    };
  }

  const subtotalCents = input.holders.reduce(
    (acc, h) => acc + h.unitPriceCents,
    0
  );

  const barItems = input.barPresaleItems ?? [];
  const barPresaleCents = barItems.reduce(
    (acc, b) => acc + Math.max(0, b.presalePriceCents) * Math.max(1, b.qty),
    0
  );
  const barOnSiteCents = barItems.reduce(
    (acc, b) => acc + Math.max(0, b.onSitePriceCents) * Math.max(1, b.qty),
    0
  );
  const barPickupCode =
    barItems.length > 0
      ? `BAR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
      : undefined;

  const hasSelectedParking = Boolean(input.selectedParking);
  const parkingQty = hasSelectedParking
    ? 1
    : Math.max(0, Math.min(10, Math.floor(input.parkingQty ?? 0)));
  const parkingAddonCents = hasSelectedParking
    ? Math.max(0, input.selectedParking!.presalePriceCents)
    : parkingQty * PARKING_ADDON_PRICE_CENTS;
  const parkingQrToken =
    parkingQty > 0
      ? `PKG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`
      : undefined;
  const parkingLabel =
    input.selectedParking?.label ??
    (parkingQty > 0 ? `Estacionamento Oficial (${parkingQty}x)` : undefined);

  const cashlessPreloadCents = Math.max(0, input.cashlessPreloadCents ?? 0);

  const couponDiscountCents =
    input.couponCode?.trim().toUpperCase() === "MOOVA10"
      ? Math.round(subtotalCents * 0.1)
      : 0;

  const split = calculateOrderSplit({
    ticketNetAmountCents: subtotalCents,
    ticketCount: input.holders.length,
    platformFeePercent: input.orgFeePercent,
    cashbackUsedCents: input.useMoovsCents,
    couponDiscountCents,
    isMoovaPassMember: input.isMoovaPassMember,
    cashbackPercent: input.cashbackPercent,
    isRefundable: Boolean(input.isRefundable),
    cashlessPreloadCents,
    barPresaleCents,
    parkingAddonCents,
  });

  if (input.paymentMethod === "CREDIT_CARD" && input.cards && input.cards.length > 0) {
    const check = validateMultiCardAllocations(input.cards, split.totalGrossCents);
    if (!check.valid) {
      return {
        ok: false,
        persisted: false,
        orderId: "",
        gatewayProvider: provider,
        gatewayTxId: "",
        webhookEndpoint: `/api/webhooks/pix?provider=${provider}`,
        cardsUsedCount: input.cards.length,
        ticketCount: 0,
        totalGrossCents: split.totalGrossCents,
        producerSplitCents: split.producerSplitCents,
        platformSplitCents: split.platformSplitCents,
        moovsEarnedCents: split.moovsEarnedCents,
        refundableFeeCents: split.refundableFeeCents,
        cashlessPreloadCents: split.cashlessPreloadCents,
        barPresaleCents: split.barPresaleCents,
        parkingAddonCents: split.parkingAddonCents,
        isGuestCheckout,
        guestEmail: normalizedGuestEmail,
        error: check.error,
      };
    }
  }

  const charge = createGatewayCharge({
    provider,
    orderId: `ord_${Date.now()}`,
    totalGrossCents: split.totalGrossCents,
    producerSplitCents: split.producerSplitCents,
    platformSplitCents: split.platformSplitCents,
    producerRecipientId: input.orgGatewayRecipientId,
    method: input.paymentMethod === "PIX" ? "PIX" : "MULTI_CARD",
    cards: input.cards,
  });

  const pixCopyPaste = charge.pixQrPayload;

  // Agrupa quantidades por tierId para checagem atômica de estoque
  const qtyByTier = new Map<string, number>();
  for (const h of input.holders) {
    qtyByTier.set(h.tierId, (qtyByTier.get(h.tierId) ?? 0) + 1);
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Verifica e reserva estoque atomicamente (impede overbooking)
      for (const [tierId, qty] of qtyByTier.entries()) {
        const tier = await tx.ticketTier.findUnique({ where: { id: tierId } });
        if (!tier) {
          throw new Error("Lote não encontrado.");
        }
        if (tier.quantitySold + qty > tier.quantityTotal) {
          throw new Error(
            `Estoque insuficiente para o lote "${tier.name}". Restam ${Math.max(
              0,
              tier.quantityTotal - tier.quantitySold
            )} unidades.`
          );
        }
        const newSold = tier.quantitySold + qty;
        const expiredByDate = Boolean(tier.validUntil && tier.validUntil <= new Date());
        const soldOutByStock = newSold >= tier.quantityTotal;

        await tx.ticketTier.update({
          where: { id: tierId },
          data: {
            quantitySold: { increment: qty },
            ...(soldOutByStock || expiredByDate ? { isActive: false } : {}),
          },
        });

        // Virada automática de lote (por estoque esgotado ou data expirada)
        if (soldOutByStock || expiredByDate) {
          if (tier.nextTierId) {
            await tx.ticketTier
              .update({
                where: { id: tier.nextTierId },
                data: { isActive: true },
              })
              .catch(() => null);
          } else {
            const nextTier = await tx.ticketTier.findFirst({
              where: {
                eventId: tier.eventId,
                sortOrder: { gt: tier.sortOrder },
                id: { not: tier.id },
              },
              orderBy: { sortOrder: "asc" },
            });
            if (nextTier) {
              await tx.ticketTier.update({
                where: { id: nextTier.id },
                data: { isActive: true },
              });
            }
          }
        }
      }

      // 0. Resolve usuário efetivo (Guest Checkout cria/reaproveita conta por e-mail sem senha)
      let effectiveUserId = input.userId;
      if (isGuestCheckout && normalizedGuestEmail) {
        const guestUser = await tx.user.upsert({
          where: { email: normalizedGuestEmail },
          update: {
            ...(input.guestCheckout?.name?.trim()
              ? { name: input.guestCheckout.name.trim() }
              : {}),
            ...(input.guestCheckout?.phone?.trim()
              ? { phone: input.guestCheckout.phone.trim() }
              : {}),
          },
          create: {
            email: normalizedGuestEmail,
            name: input.guestCheckout?.name?.trim() || "Convidado Moova",
            phone: input.guestCheckout?.phone?.trim() || null,
            cpf: input.guestCheckout?.cpf?.trim() || null,
          },
        });
        effectiveUserId = guestUser.id;
      }

      // 2. Cria Pedido (Order) com valores separados de repasse e taxa
      const order = await tx.order.create({
        data: {
          userId: effectiveUserId,
          subtotalCents: split.ticketNetAmountCents,
          platformFee: split.platformFeeAmountCents,
          cashbackUsed: split.cashbackUsedCents,
          discountCents: split.couponDiscountCents,
          isGuestCheckout,
          guestEmail: normalizedGuestEmail ?? null,
          guestPhone: input.guestCheckout?.phone?.trim() || null,
          isRefundable: Boolean(input.isRefundable),
          refundableFeeCents: split.refundableFeeCents,
          cashlessPreloadCents: split.cashlessPreloadCents,
          barPresaleCents: split.barPresaleCents,
          parkingAddonCents: split.parkingAddonCents,
          parkingQty,
          totalGross: split.totalGrossCents,
          currency: input.currency ?? "BRL",
          gatewayTxId: `tx_moova_${Date.now()}`,
          paymentMethod: input.paymentMethod,
          status: "PAID",
          paidAt: new Date(),
          items: {
            create: Array.from(qtyByTier.entries()).map(([tierId, qty]) => {
              const sample = input.holders.find((h) => h.tierId === tierId)!;
              return {
                tierId,
                quantity: qty,
                unitPriceCents: sample.unitPriceCents,
              };
            }),
          },
          splits: {
            create: [
              {
                recipientType: "PRODUCER",
                gatewayRecipientId: input.orgGatewayRecipientId,
                amountCents: split.producerSplitCents,
                liableForChargeback: true,
              },
              {
                recipientType: "PLATFORM",
                gatewayRecipientId:
                  process.env.MOOVA_PLATFORM_RECIPIENT_ID ??
                  "re_moova_platform",
                amountCents: split.platformSplitCents,
                liableForChargeback: false,
              },
            ],
          },
        },
      });

      // 3. Emite ingressos individuais com totp_secret único
      for (const h of input.holders) {
        await tx.ticket.create({
          data: {
            orderId: order.id,
            tierId: h.tierId,
            ownerUserId: effectiveUserId,
            holderName: h.holderName.trim() || "Titular Moova",
            holderCpf: h.holderCpf.trim() || "000.000.000-00",
            totpSecret: generateTotpSecret(),
            status: "ACTIVE",
          },
        });
      }

      // 3b. Se houver Pré-carga Cashless, vincula/credita tag NFC do evento
      if (split.cashlessPreloadCents > 0 && input.eventSlug) {
        const tagUid = `NFC-PRE-${order.id.slice(0, 8).toUpperCase()}`;
        await tx.nfcCashlessTag.create({
          data: {
            uid: tagUid,
            userId: effectiveUserId,
            holderName: input.holders[0]?.holderName?.trim() || "Titular Moova",
            eventSlug: input.eventSlug,
            balanceCents: split.cashlessPreloadCents,
            status: "ACTIVE",
          },
        });
      }

      // 3c. Se houver Pré-venda de Bar com desconto, emite BarOrder + fichas individuais
      if (barItems.length > 0 && barPickupCode && input.eventSlug) {
        await tx.barOrder.create({
          data: {
            orderId: order.id,
            eventSlug: input.eventSlug,
            userId: effectiveUserId,
            pickupCode: barPickupCode,
            isPresale: true,
            itemsJson: JSON.parse(JSON.stringify(barItems)),
            subtotalOnSiteCents: barOnSiteCents,
            savingsCents: Math.max(0, barOnSiteCents - barPresaleCents),
            totalCents: barPresaleCents,
            paymentMethod: input.paymentMethod,
            unusedPolicy: "CONVERT_MOOVS",
            status: "PAID",
            items: {
              create: barItems.map((b) => ({
                menuItemId: b.menuItemId,
                itemName: b.name,
                pickupStation: b.pickupStation,
                unitPriceCents: b.presalePriceCents,
                onSitePriceCents: b.onSitePriceCents,
                qtyPurchased: Math.max(1, b.qty),
                qtyRedeemed: 0,
              })),
            },
          },
        });
      }

      // 3d. Se houver Estacionamento selecionado e pátio cadastrado, emite ParkingPass
      if (parkingQrToken && input.eventSlug && input.selectedParking) {
        const existingLot = await tx.parkingLot.findUnique({
          where: { eventSlug: input.eventSlug },
        });
        if (existingLot) {
          let spotId: string | null = null;
          if (input.selectedParking.spotCode) {
            const spot = await tx.parkingSpot.findUnique({
              where: {
                lotId_code: {
                  lotId: existingLot.id,
                  code: input.selectedParking.spotCode,
                },
              },
            });
            if (spot && spot.status === "AVAILABLE") {
              await tx.parkingSpot.update({
                where: { id: spot.id },
                data: { status: "SOLD" },
              });
              spotId = spot.id;
            }
          }
          await tx.parkingPass.create({
            data: {
              orderId: order.id,
              lotId: existingLot.id,
              spotId,
              userId: effectiveUserId,
              eventSlug: input.eventSlug,
              spotLabel: input.selectedParking.label,
              spotType: input.selectedParking.spotType,
              qrCodeToken: parkingQrToken,
              vehiclePlate: input.selectedParking.vehiclePlate?.toUpperCase() ?? null,
              onSitePriceCents: input.selectedParking.onSitePriceCents,
              paidPriceCents: input.selectedParking.presalePriceCents,
              status: "ACTIVE",
            },
          });
        }
      }

      // 4. Debita Moovs usados (se aplicável)
      if (split.cashbackUsedCents > 0) {
        await tx.walletLedger.create({
          data: {
            userId: effectiveUserId,
            orderId: order.id,
            type: "DEBIT",
            source: "TICKET_CASHBACK",
            amountMoovs: split.cashbackUsedCents,
          },
        });
      }

      // 5. Credita novos Moovs ganhos com expiração em 30 dias
      if (split.moovsEarnedCents > 0) {
        await tx.walletLedger.create({
          data: {
            userId: effectiveUserId,
            orderId: order.id,
            type: "CREDIT",
            source: "TICKET_CASHBACK",
            amountMoovs: split.moovsEarnedCents,
            expiresAt: new Date(
              Date.now() + MOOVS_EXPIRATION_DAYS * 24 * 60 * 60 * 1000
            ),
          },
        });
      }

      return order;
    });

    revalidatePath("/");
    revalidatePath("/wallet");
    return {
      ok: true,
      persisted: true,
      orderId: result.id,
      gatewayProvider: provider,
      gatewayTxId: charge.gatewayTxId,
      webhookEndpoint: charge.webhookEndpoint,
      cardsUsedCount: input.cards?.length ?? (input.paymentMethod === "CREDIT_CARD" ? 1 : 0),
      ticketCount: input.holders.length,
      totalGrossCents: split.totalGrossCents,
      producerSplitCents: split.producerSplitCents,
      platformSplitCents: split.platformSplitCents,
      moovsEarnedCents: split.moovsEarnedCents,
      refundableFeeCents: split.refundableFeeCents,
      cashlessPreloadCents: split.cashlessPreloadCents,
      barPresaleCents: split.barPresaleCents,
      barPickupCode,
      parkingAddonCents: split.parkingAddonCents,
      parkingQrToken,
      parkingLabel,
      isGuestCheckout,
      guestEmail: normalizedGuestEmail,
      pixCopyPaste,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro ao processar pedido.";
    if (message.includes("Estoque insuficiente")) {
      return {
        ok: false,
        persisted: false,
        orderId: "",
        gatewayProvider: provider,
        gatewayTxId: charge.gatewayTxId,
        webhookEndpoint: charge.webhookEndpoint,
        cardsUsedCount: 0,
        ticketCount: 0,
        totalGrossCents: split.totalGrossCents,
        producerSplitCents: split.producerSplitCents,
        platformSplitCents: split.platformSplitCents,
        moovsEarnedCents: split.moovsEarnedCents,
        refundableFeeCents: split.refundableFeeCents,
        cashlessPreloadCents: split.cashlessPreloadCents,
        barPresaleCents: split.barPresaleCents,
        parkingAddonCents: split.parkingAddonCents,
        isGuestCheckout,
        guestEmail: normalizedGuestEmail,
        error: message,
      };
    }

    // Fallback simulado quando PostgreSQL local (Docker) está offline
    return {
      ok: true,
      persisted: false,
      orderId: `sim_order_${Date.now()}`,
      gatewayProvider: provider,
      gatewayTxId: charge.gatewayTxId,
      webhookEndpoint: charge.webhookEndpoint,
      cardsUsedCount: input.cards?.length ?? (input.paymentMethod === "CREDIT_CARD" ? 1 : 0),
      ticketCount: input.holders.length,
      totalGrossCents: split.totalGrossCents,
      producerSplitCents: split.producerSplitCents,
      platformSplitCents: split.platformSplitCents,
      moovsEarnedCents: split.moovsEarnedCents,
      refundableFeeCents: split.refundableFeeCents,
      cashlessPreloadCents: split.cashlessPreloadCents,
      barPresaleCents: split.barPresaleCents,
      barPickupCode,
      parkingAddonCents: split.parkingAddonCents,
      parkingQrToken,
      parkingLabel,
      isGuestCheckout,
      guestEmail: normalizedGuestEmail,
      pixCopyPaste,
    };
  }
}
