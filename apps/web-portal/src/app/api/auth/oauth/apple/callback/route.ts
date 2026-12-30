import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";
import { buildAppleClientSecret, getOAuthConfig } from "@/lib/oauth-config";

export async function POST(req: NextRequest) {
  const cfg = getOAuthConfig();

  try {
    const formData = await req.formData();
    const code = String(formData.get("code") || "");
    const state = String(formData.get("state") || "");
    const userRaw = formData.get("user") ? String(formData.get("user")) : null;
    const savedState = req.cookies.get("moova_apple_state")?.value;

    if (!code || !state || (savedState && state !== savedState)) {
      return NextResponse.redirect(
        new URL("/login?oauth_error=apple_state_invalid", cfg.appUrl),
        303
      );
    }

    const clientSecret = buildAppleClientSecret(cfg.apple);
    const redirectUri = `${cfg.appUrl}/api/auth/oauth/apple/callback`;

    const tokenRes = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: cfg.apple.clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?oauth_error=apple_token_exchange", cfg.appUrl),
        303
      );
    }

    const tokenData = (await tokenRes.json()) as { id_token?: string };
    let email = "";
    if (tokenData.id_token) {
      const [, payloadB64] = tokenData.id_token.split(".");
      if (payloadB64) {
        const claims = JSON.parse(
          Buffer.from(payloadB64, "base64url").toString("utf8")
        ) as { email?: string };
        email = claims.email?.toLowerCase().trim() || "";
      }
    }

    let fullName = "Usuário Apple MOOVA";
    if (userRaw) {
      try {
        const parsedUser = JSON.parse(userRaw) as {
          name?: { firstName?: string; lastName?: string };
          email?: string;
        };
        const composed = [
          parsedUser.name?.firstName,
          parsedUser.name?.lastName,
        ]
          .filter(Boolean)
          .join(" ")
          .trim();
        if (composed) fullName = composed;
        if (!email && parsedUser.email) {
          email = parsedUser.email.toLowerCase().trim();
        }
      } catch {
        // Ignora parse do campo opcional user
      }
    }

    let userId = `apple-${Date.now()}`;
    if (email && canQueryDb()) {
      try {
        const baseNick = email
          .split("@")[0]
          .replace(/[^a-z0-9_]/gi, "")
          .toLowerCase()
          .slice(0, 14);
        const fallbackNick = `${baseNick || "apple"}_${Math.floor(100 + Math.random() * 899)}`;

        const user = await withDbTimeout(
          prisma.user.upsert({
            where: { email },
            update: { name: fullName },
            create: {
              email,
              name: fullName,
              nickname: fallbackNick,
              passTier: "FREE",
            },
          })
        );
        userId = user.id;
      } catch {
        // Fallback gracioso se PostgreSQL estiver offline
      }
    }

    const response = NextResponse.redirect(
      new URL("/wallet?welcome=apple", cfg.appUrl),
      303
    );
    response.cookies.delete("moova_apple_state");
    response.cookies.set(
      "moova_session",
      JSON.stringify({
        userId,
        email,
        fullName,
        provider: "APPLE",
        loggedAt: new Date().toISOString(),
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: cfg.appUrl.startsWith("https://"),
        maxAge: 60 * 60 * 24 * 30,
        path: "/",
      }
    );
    return response;
  } catch {
    return NextResponse.redirect(
      new URL("/login?oauth_error=apple_callback_failed", cfg.appUrl),
      303
    );
  }
}
