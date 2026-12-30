import crypto from "crypto";
import { NextResponse } from "next/server";

export interface WalletPassRequest {
  provider: "apple" | "google";
  passType: "MOOVA_PASS_CASHLESS" | "EVENT_TICKET";
  userId: string;
  holderName: string;
  holderEmail: string;
  passTier?: string;
  cashlessBalanceCents?: number;
  moovsBalanceCents?: number;
  ticketId?: string;
  eventTitle?: string;
  venueName?: string;
  tierName?: string;
  startAt?: string;
  totpSecret?: string;
}

function fmtBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function generateNfcRedemptionToken(seed: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(`MOOVA-NFC-V1:${seed}`)
    .digest("hex")
    .slice(0, 16)
    .toUpperCase();
  return `MOOVA-NFC-${hash}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as WalletPassRequest;

    if (!body.provider || !body.holderName) {
      return NextResponse.json(
        { ok: false, error: "Dados insuficientes para gerar o cartão Wallet NFC." },
        { status: 400 }
      );
    }

    const serialNumber =
      body.passType === "EVENT_TICKET" && body.ticketId
        ? `moova-tkt-${body.ticketId}`
        : `moova-card-${body.userId}`;

    const nfcToken = generateNfcRedemptionToken(
      `${serialNumber}:${body.totpSecret ?? body.holderEmail}`
    );

    const isTicket = body.passType === "EVENT_TICKET";
    const cashlessStr = fmtBRL(body.cashlessBalanceCents ?? 0);
    const moovsStr = fmtBRL(body.moovsBalanceCents ?? 0);

    if (body.provider === "apple") {
      const passTypeIdentifier =
        process.env.APPLE_PASS_TYPE_ID ?? "pass.br.com.moovatickets.card";
      const teamIdentifier = process.env.APPLE_TEAM_ID ?? "MOOVATEAM1";
      const nfcPublicKey = process.env.APPLE_VAS_NFC_PUBLIC_KEY ?? "";
      const hasProductionCert = Boolean(
        process.env.APPLE_PASS_TYPE_ID &&
          process.env.APPLE_TEAM_ID &&
          process.env.APPLE_PASS_CERT_PEM
      );

      // Especificação oficial Apple PassKit pass.json com bloco NFC (Apple VAS)
      const applePassJson = {
        formatVersion: 1,
        passTypeIdentifier,
        serialNumber,
        teamIdentifier,
        organizationName: "MOOVA Tickets",
        description: isTicket
          ? `Ingresso MOOVA — ${body.eventTitle ?? "Evento"}`
          : "Cartão MOOVA Pass & Cashless NFC",
        foregroundColor: "rgb(250, 250, 252)",
        backgroundColor: "rgb(15, 10, 30)",
        labelColor: "rgb(196, 181, 253)",
        sharingProhibited: true,
        nfc: {
          message: nfcToken,
          ...(nfcPublicKey ? { encryptionPublicKey: nfcPublicKey } : {}),
          requiresAuthentication: true,
        },
        barcodes: [
          {
            message: nfcToken,
            format: "PKBarcodeFormatQR",
            messageEncoding: "iso-8859-1",
            altText: nfcToken,
          },
        ],
        ...(isTicket
          ? {
              eventTicket: {
                primaryFields: [
                  {
                    key: "event",
                    label: "EVENTO",
                    value: body.eventTitle ?? "Evento MOOVA",
                  },
                ],
                secondaryFields: [
                  {
                    key: "tier",
                    label: "SETOR / LOTE",
                    value: body.tierName ?? "Pista",
                  },
                  {
                    key: "holder",
                    label: "TITULAR",
                    value: body.holderName,
                  },
                ],
                auxiliaryFields: [
                  {
                    key: "venue",
                    label: "LOCAL",
                    value: body.venueName ?? "Brasília - DF",
                  },
                  {
                    key: "nfc",
                    label: "ACESSO NFC",
                    value: "Aproxime na Catraca / Bar",
                  },
                ],
              },
            }
          : {
              storeCard: {
                headerFields: [
                  {
                    key: "tier",
                    label: "PLANO",
                    value: body.passTier ?? "MOOVA PASS",
                  },
                ],
                primaryFields: [
                  {
                    key: "cashless",
                    label: "SALDO CASHLESS (NFC)",
                    value: cashlessStr,
                  },
                ],
                secondaryFields: [
                  {
                    key: "moovs",
                    label: "CASHBACK MOOVS",
                    value: moovsStr,
                  },
                  {
                    key: "holder",
                    label: "TITULAR",
                    value: body.holderName,
                  },
                ],
                auxiliaryFields: [
                  {
                    key: "usage",
                    label: "USO POR APROXIMAÇÃO",
                    value: "Catracas, Bares, Totens & Estacionamento",
                  },
                ],
              },
            }),
      };

      return NextResponse.json({
        ok: true,
        provider: "apple",
        nfcSupported: true,
        nfcProtocol: "Apple VAS (Value Added Services) + QR Fallback",
        nfcUid: nfcToken,
        serialNumber,
        signingMode: hasProductionCert ? "SIGNED_PKPASS_READY" : "PREVIEW_MANIFEST",
        manifestFileName: `${serialNumber}.pass.json`,
        payload: applePassJson,
        setupHint: hasProductionCert
          ? "Certificado Apple PassKit detectado."
          : "Para gerar o pacote .pkpass assinado para iPhone, configure APPLE_PASS_TYPE_ID, APPLE_TEAM_ID, APPLE_PASS_CERT_PEM e APPLE_VAS_NFC_PUBLIC_KEY (NFC VAS aprovado pela Apple).",
      });
    }

    // Google Wallet (Generic / EventTicket com Smart Tap NFC)
    const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID ?? "3388000000000000000";
    const hasGoogleSigner = Boolean(
      process.env.GOOGLE_WALLET_ISSUER_ID && process.env.GOOGLE_WALLET_PRIVATE_KEY
    );
    const objectId = `${issuerId}.${serialNumber.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const classId = `${issuerId}.${isTicket ? "moova_event_ticket_v1" : "moova_cashless_card_v1"}`;

    const googleWalletObject = {
      id: objectId,
      classId,
      state: "ACTIVE",
      hexBackgroundColor: "#140D26",
      smartTapRedemptionValue: nfcToken,
      barcode: {
        type: "QR_CODE",
        value: nfcToken,
        alternateText: nfcToken,
      },
      cardTitle: {
        defaultValue: {
          language: "pt-BR",
          value: isTicket ? "Ingresso MOOVA NFC" : "MOOVA Pass & Cashless",
        },
      },
      header: {
        defaultValue: {
          language: "pt-BR",
          value: isTicket ? (body.eventTitle ?? "Evento MOOVA") : body.holderName,
        },
      },
      subheader: {
        defaultValue: {
          language: "pt-BR",
          value: isTicket
            ? (body.tierName ?? "Setor")
            : `Cashless ${cashlessStr} • Moovs ${moovsStr}`,
        },
      },
      textModulesData: [
        {
          id: "nfc_status",
          header: "APROXIMAÇÃO NFC (SMART TAP)",
          body: "Encoste o celular na catraca, balcão do bar ou cancela do estacionamento.",
        },
        {
          id: "holder_email",
          header: "TITULAR",
          body: `${body.holderName} (${body.holderEmail})`,
        },
      ],
    };

    const jwtPayload = {
      iss: process.env.GOOGLE_WALLET_SERVICE_ACCOUNT ?? "wallet@moovatickets.iam.gserviceaccount.com",
      aud: "google",
      typ: "savetowallet",
      iat: Math.floor(Date.now() / 1000),
      payload: isTicket
        ? { eventTicketObjects: [googleWalletObject] }
        : { genericObjects: [googleWalletObject] },
    };

    return NextResponse.json({
      ok: true,
      provider: "google",
      nfcSupported: true,
      nfcProtocol: "Google Smart Tap NFC + QR Fallback",
      nfcUid: nfcToken,
      serialNumber,
      signingMode: hasGoogleSigner ? "SIGNED_JWT_READY" : "PREVIEW_MANIFEST",
      manifestFileName: `${serialNumber}.google-wallet.json`,
      payload: jwtPayload,
      setupHint: hasGoogleSigner
        ? "Credenciais Google Wallet Service Account detectadas."
        : "Para abrir o botão direto pay.google.com/gp/v/save/<JWT> no Android, configure GOOGLE_WALLET_ISSUER_ID, GOOGLE_WALLET_SERVICE_ACCOUNT e GOOGLE_WALLET_PRIVATE_KEY (com Smart Tap ativado no Google Pay & Wallet Console).",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro interno ao gerar cartão NFC.",
      },
      { status: 500 }
    );
  }
}
