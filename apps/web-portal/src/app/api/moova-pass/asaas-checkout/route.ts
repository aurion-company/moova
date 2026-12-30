import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";

const PLAN_PRICING = {
  CLUB: {
    name: "Moova Pass Club",
    MONTHLY: 19.9,
    ANNUAL: 179.0,
    tier: "PASS_MONTHLY" as const,
  },
  BLACK: {
    name: "Moova Pass Black",
    MONTHLY: 49.9,
    ANNUAL: 449.0,
    tier: "PASS_ANNUAL" as const,
  },
};

function getAsaasBaseUrl(): string {
  const env = (process.env.ASAAS_ENV || "production").toLowerCase();
  return env === "sandbox"
    ? "https://sandbox.asaas.com/api/v3"
    : "https://api.asaas.com/v3";
}

function buildDueDate(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      planId: "CLUB" | "BLACK";
      billing: "MONTHLY" | "ANNUAL";
      paymentMethod: "PIX" | "CREDIT_CARD";
      customer: {
        name: string;
        email: string;
        cpf: string;
        phone?: string;
      };
      creditCard?: {
        holderName: string;
        number: string;
        expiryMonth: string;
        expiryYear: string;
        ccv: string;
      };
    };

    const plan = PLAN_PRICING[body.planId];
    if (!plan) {
      return NextResponse.json(
        { ok: false, error: "Plano inválido." },
        { status: 400 }
      );
    }

    const billing = body.billing === "ANNUAL" ? "ANNUAL" : "MONTHLY";
    const value = plan[billing];
    const cleanCpf = (body.customer?.cpf || "").replace(/\D/g, "");
    const cleanName = (body.customer?.name || "").trim();
    const cleanEmail = (body.customer?.email || "").trim().toLowerCase();

    if (cleanName.length < 3 || !cleanEmail.includes("@") || cleanCpf.length !== 11) {
      return NextResponse.json(
        {
          ok: false,
          error: "Preencha nome completo, e-mail válido e CPF com 11 dígitos.",
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.ASAAS_API_KEY?.trim();

    // === INTEGRAÇÃO REAL COM A CONTA ASAAS (QUANDO ASAAS_API_KEY ESTIVER ATIVA) ===
    if (apiKey) {
      const baseUrl = getAsaasBaseUrl();
      const headers = {
        "Content-Type": "application/json",
        access_token: apiKey,
      };

      // 1. Buscar ou criar cliente no Asaas
      const searchRes = await fetch(
        `${baseUrl}/customers?cpfCnpj=${encodeURIComponent(cleanCpf)}`,
        { headers }
      );
      const searchData = (await searchRes.json()) as {
        data?: { id: string }[];
      };
      let customerId = searchData.data?.[0]?.id;

      if (!customerId) {
        const custRes = await fetch(`${baseUrl}/customers`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            cpfCnpj: cleanCpf,
            mobilePhone: body.customer.phone?.replace(/\D/g, "") || undefined,
          }),
        });
        const custData = (await custRes.json()) as {
          id?: string;
          errors?: { description: string }[];
        };
        if (!custRes.ok || !custData.id) {
          return NextResponse.json(
            {
              ok: false,
              error:
                custData.errors?.[0]?.description ||
                "Falha ao cadastrar cliente no Asaas.",
            },
            { status: 400 }
          );
        }
        customerId = custData.id;
      }

      // 2. Criar assinatura recorrente no Asaas
      const subPayload: Record<string, unknown> = {
        customer: customerId,
        billingType: body.paymentMethod,
        value,
        nextDueDate: buildDueDate(),
        cycle: billing === "ANNUAL" ? "YEARLY" : "MONTHLY",
        description: `${plan.name} (${billing === "ANNUAL" ? "Anual 25% OFF" : "Mensal"}) — MOOVA Tickets`,
        externalReference: `moova-pass:${body.planId}:${billing}:${cleanEmail}`,
      };

      if (body.paymentMethod === "CREDIT_CARD" && body.creditCard) {
        subPayload.creditCard = {
          holderName: body.creditCard.holderName || cleanName,
          number: body.creditCard.number.replace(/\D/g, ""),
          expiryMonth: body.creditCard.expiryMonth,
          expiryYear: body.creditCard.expiryYear,
          ccv: body.creditCard.ccv,
        };
        subPayload.creditCardHolderInfo = {
          name: cleanName,
          email: cleanEmail,
          cpfCnpj: cleanCpf,
          postalCode: "70040010",
          addressNumber: "100",
          phone: body.customer.phone?.replace(/\D/g, "") || "61999999999",
        };
      }

      const subRes = await fetch(`${baseUrl}/subscriptions`, {
        method: "POST",
        headers,
        body: JSON.stringify(subPayload),
      });
      const subData = (await subRes.json()) as {
        id?: string;
        status?: string;
        errors?: { description: string }[];
      };

      if (!subRes.ok || !subData.id) {
        return NextResponse.json(
          {
            ok: false,
            error:
              subData.errors?.[0]?.description ||
              "Asaas recusou a criação da assinatura.",
          },
          { status: 400 }
        );
      }

      // 3. Buscar primeira cobrança (Pix QR Code & Invoice URL)
      let pixPayload = "";
      let invoiceUrl = "";
      const payListRes = await fetch(
        `${baseUrl}/payments?subscription=${encodeURIComponent(subData.id)}`,
        { headers }
      );
      const payList = (await payListRes.json()) as {
        data?: { id: string; invoiceUrl?: string }[];
      };
      const firstPayment = payList.data?.[0];
      if (firstPayment) {
        invoiceUrl = firstPayment.invoiceUrl || "";
        if (body.paymentMethod === "PIX") {
          const qrRes = await fetch(
            `${baseUrl}/payments/${firstPayment.id}/pixQrCode`,
            { headers }
          );
          const qrData = (await qrRes.json()) as { payload?: string };
          pixPayload = qrData.payload || "";
        }
      }

      if (canQueryDb()) {
        try {
          await withDbTimeout(
            prisma.user.updateMany({
              where: { email: cleanEmail },
              data: { passTier: plan.tier },
            })
          );
        } catch {
          // Segue mesmo se e-mail ainda não existir no banco
        }
      }

      return NextResponse.json({
        ok: true,
        sandboxMode: false,
        subscriptionId: subData.id,
        planName: plan.name,
        billing,
        paymentMethod: body.paymentMethod,
        value,
        pixPayload,
        invoiceUrl,
        message:
          body.paymentMethod === "PIX"
            ? "Cobrança Pix gerada direto na sua conta Asaas! Pague para ativar na hora."
            : "Assinatura aprovada na sua conta Asaas! Moova Pass ativado.",
      });
    }

    // === MODO PREVIEW (QUANDO ASAAS_API_KEY AINDA NÃO FOI INSERIDA NA VPS) ===
    const fakeSubId = `sub_preview_${Date.now().toString(36).toUpperCase()}`;
    const previewPix = `00020126580014BR.GOV.BCB.PIX0136moova-asaas-${fakeSubId}5204000053039865405${value.toFixed(
      2
    )}5802BR5913MOOVA TICKETS6008BRASILIA62070503***6304ABCD`;

    return NextResponse.json({
      ok: true,
      sandboxMode: true,
      subscriptionId: fakeSubId,
      planName: plan.name,
      billing,
      paymentMethod: body.paymentMethod,
      value,
      pixPayload: previewPix,
      invoiceUrl: "",
      message:
        "Preview Asaas gerado! Adicione ASAAS_API_KEY no .env.local da VPS para cobrar na sua conta real.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro interno ao iniciar checkout Asaas.",
      },
      { status: 500 }
    );
  }
}
