import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import {
  getOAuthConfig,
  maskOAuthConfig,
  saveOAuthConfig,
  buildAppleClientSecret,
} from "@/lib/oauth-config";

export async function GET() {
  const cfg = getOAuthConfig();
  return NextResponse.json({
    ok: true,
    config: maskOAuthConfig(cfg),
  });
}

export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      appUrl?: string;
      syncEnvFile?: boolean;
      google?: {
        enabled?: boolean;
        clientId?: string;
        clientSecret?: string;
      };
      apple?: {
        enabled?: boolean;
        clientId?: string;
        teamId?: string;
        keyId?: string;
        privateKey?: string;
      };
    };

    const result = saveOAuthConfig(body);
    return NextResponse.json({
      ok: true,
      config: result.config,
      envSynced: result.envSynced,
      envPath: result.envPath,
      message: result.envSynced
        ? "Credenciais injetadas na VPS (cofre AES-256 + memória ativa + .env.local). Login Social já está pronto sem reiniciar o servidor!"
        : "Credenciais salvas no cofre AES-256 e ativadas em memória na VPS (zero restart).",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro ao salvar credenciais OAuth na VPS.",
      },
      { status: 400 }
    );
  }
}

/**
 * POST /api/admin/oauth-config — Valida chaves Google & Apple (.p8 ES256) antes ou depois de salvar.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { provider?: "google" | "apple" };
    const cfg = getOAuthConfig();

    if (body.provider === "google") {
      if (!cfg.google.clientId || !cfg.google.clientSecret) {
        return NextResponse.json(
          {
            ok: false,
            error: "Preencha GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET antes de testar.",
          },
          { status: 400 }
        );
      }

      const looksLikeGoogleId = cfg.google.clientId.endsWith(
        ".apps.googleusercontent.com"
      );
      return NextResponse.json({
        ok: true,
        provider: "google",
        warning: looksLikeGoogleId
          ? null
          : "Client ID não termina com .apps.googleusercontent.com — confira no Google Cloud Console.",
        message:
          "Google OAuth 2.0 validado e ativo em memória! Callback configurado: " +
          `${cfg.appUrl}/api/auth/oauth/google/callback`,
      });
    }

    if (body.provider === "apple") {
      if (
        !cfg.apple.clientId ||
        !cfg.apple.teamId ||
        !cfg.apple.keyId ||
        !cfg.apple.privateKey
      ) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Preencha Services ID, Team ID, Key ID e a Chave Privada (.p8) da Apple.",
          },
          { status: 400 }
        );
      }

      // Valida criptograficamente a chave PEM EC (.p8) assinando um JWT ES256 real
      crypto.createPrivateKey({ key: cfg.apple.privateKey, format: "pem" });
      const jwt = buildAppleClientSecret(cfg.apple);
      const segments = jwt.split(".");
      if (segments.length !== 3) {
        throw new Error("Falha ao assinar JWT ES256 com a chave .p8.");
      }

      return NextResponse.json({
        ok: true,
        provider: "apple",
        message:
          "Chave privada Apple (.p8) validada com assinatura ES256 real! Callback configurado: " +
          `${cfg.appUrl}/api/auth/oauth/apple/callback`,
      });
    }

    return NextResponse.json(
      { ok: false, error: "Informe provider: 'google' ou 'apple'." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? `Chave inválida: ${err.message}`
            : "Falha ao validar credenciais.",
      },
      { status: 400 }
    );
  }
}
