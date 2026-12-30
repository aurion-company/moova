import { NextResponse } from "next/server";
import type { EntityFieldTranslations } from "@moova/i18n";
import {
  generateEntityTranslations,
  translateBatchStrings,
} from "@/lib/auto-translate-service";

interface BatchRequestBody {
  mode?: "batch";
  targetLang?: "en" | "es";
  texts?: string[];
}

interface EntityRequestBody {
  mode: "entity";
  fields: EntityFieldTranslations;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as BatchRequestBody | EntityRequestBody;

    if (body.mode === "entity") {
      if (!body.fields || typeof body.fields !== "object") {
        return NextResponse.json(
          { ok: false, error: "Payload 'fields' obrigatório." },
          { status: 400 }
        );
      }
      const { translationsJson, engine } = await generateEntityTranslations(
        body.fields
      );
      return NextResponse.json({
        ok: true,
        translationsJson,
        engine,
      });
    }

    const targetLang = body.targetLang === "es" ? "es" : "en";
    const texts = Array.isArray(body.texts) ? body.texts : [];
    if (texts.length === 0) {
      return NextResponse.json({
        ok: true,
        translations: {},
        engine: "MOOVA_GLOSSARY",
      });
    }

    const { translations, engine } = await translateBatchStrings(
      texts,
      targetLang
    );
    return NextResponse.json({
      ok: true,
      translations,
      engine,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Falha no serviço de tradução.",
      },
      { status: 500 }
    );
  }
}
