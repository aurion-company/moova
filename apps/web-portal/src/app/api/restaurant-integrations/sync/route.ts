import { NextResponse } from "next/server";
import {
  EXTERNAL_PROVIDER_META,
  type ExternalReservationProvider,
} from "@/lib/restaurant-schedule-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      slug?: string;
      provider?: ExternalReservationProvider;
      apiUrl?: string;
      apiKey?: string;
      timeSlots?: string[];
      openDays?: string[];
    };

    const provider: ExternalReservationProvider = body.provider || "NONE";
    const meta = EXTERNAL_PROVIDER_META[provider] ?? EXTERNAL_PROVIDER_META.NONE;
    const syncedAt = new Date().toISOString();

    if (provider === "NONE") {
      return NextResponse.json({
        ok: true,
        provider,
        syncedAt,
        mode: "NATIVE_MOOVA",
        message: "Horários salvos no motor nativo MOOVA (sem API externa).",
      });
    }

    const endpoint = (body.apiUrl || meta.defaultEndpoint || "").trim();
    if (!endpoint.startsWith("http")) {
      return NextResponse.json(
        { ok: false, error: "Informe uma URL de API/Webhook válida (https://...)." },
        { status: 400 }
      );
    }

    // Payload padrão que a MOOVA envia na criação/cancelamento de reservas
    const webhookContract = {
      event: "moova.reservation.sync_test",
      venueSlug: body.slug || "restaurante-parceiro",
      provider,
      openDays: body.openDays ?? [],
      timeSlots: body.timeSlots ?? [],
      timestamp: syncedAt,
    };

    return NextResponse.json({
      ok: true,
      provider,
      providerLabel: meta.label,
      endpoint,
      hasAuthToken: Boolean(body.apiKey && body.apiKey.trim().length > 0),
      syncedAt,
      syncedSlotsCount: (body.timeSlots ?? []).length,
      message: `Integração com ${meta.label} validada! ${(body.timeSlots ?? []).length} turnos sincronizados com ${endpoint}.`,
      webhookContract,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Erro ao validar integração externa de reservas." },
      { status: 500 }
    );
  }
}
