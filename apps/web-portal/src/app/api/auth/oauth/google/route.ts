import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getOAuthConfig } from "@/lib/oauth-config";

export async function GET(req: NextRequest) {
  const cfg = getOAuthConfig();

  if (!cfg.google.enabled || !cfg.google.clientId || !cfg.google.clientSecret) {
    const fallbackUrl = new URL("/login?oauth_pending=google", req.url);
    return NextResponse.redirect(fallbackUrl);
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${cfg.appUrl}/api/auth/oauth/google/callback`;

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", cfg.google.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set("moova_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: cfg.appUrl.startsWith("https://"),
    maxAge: 600,
    path: "/",
  });
  return response;
}
