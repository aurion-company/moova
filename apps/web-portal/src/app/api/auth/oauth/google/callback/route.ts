import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@moova/database";
import { canQueryDb, withDbTimeout } from "@/lib/db-guard";
import { getOAuthConfig } from "@/lib/oauth-config";

export async function GET(req: NextRequest) {
  const cfg = getOAuthConfig();
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("moova_oauth_state")?.value;

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      new URL("/login?oauth_error=google_state_invalid", cfg.appUrl)
    );
  }

  try {
    const redirectUri = `${cfg.appUrl}/api/auth/oauth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.google.clientId,
        client_secret: cfg.google.clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?oauth_error=google_token_exchange", cfg.appUrl)
      );
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(
        new URL("/login?oauth_error=google_no_token", cfg.appUrl)
      );
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    const profile = (await profileRes.json()) as {
      email?: string;
      name?: string;
      picture?: string;
    };

    const email = profile.email?.toLowerCase().trim();
    const fullName = profile.name?.trim() || "Usuário MOOVA";

    let userId = `google-${Date.now()}`;
    if (email && canQueryDb()) {
      try {
        const baseNick = email
          .split("@")[0]
          .replace(/[^a-z0-9_]/gi, "")
          .toLowerCase()
          .slice(0, 14);
        const fallbackNick = `${baseNick || "moova"}_${Math.floor(100 + Math.random() * 899)}`;

        const user = await withDbTimeout(
          prisma.user.upsert({
            where: { email },
            update: {
              name: fullName,
              avatarUrl: profile.picture ?? undefined,
            },
            create: {
              email,
              name: fullName,
              nickname: fallbackNick,
              avatarUrl: profile.picture ?? null,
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
      new URL("/wallet?welcome=google", cfg.appUrl)
    );
    response.cookies.delete("moova_oauth_state");
    response.cookies.set(
      "moova_session",
      JSON.stringify({
        userId,
        email: email || "",
        fullName,
        provider: "GOOGLE",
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
      new URL("/login?oauth_error=google_callback_failed", cfg.appUrl)
    );
  }
}
