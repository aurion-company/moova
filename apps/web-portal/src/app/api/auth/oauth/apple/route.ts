import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getOAuthConfig } from "@/lib/oauth-config";

export async function GET(req: NextRequest) {
  const cfg = getOAuthConfig();

  if (
    !cfg.apple.enabled ||
    !cfg.apple.clientId ||
    !cfg.apple.teamId ||
    !cfg.apple.keyId ||
    !cfg.apple.privateKey
  ) {
    const fallbackUrl = new URL("/login?oauth_pending=apple", req.url);
    return NextResponse.redirect(fallbackUrl);
  }

  const state = crypto.randomBytes(24).toString("hex");
  const nonce = crypto.randomBytes(16).toString("hex");
  const redirectUri = `${cfg.appUrl}/api/auth/oauth/apple/callback`;

  const authUrl = new URL("https://appleid.apple.com/auth/authorize");
  authUrl.searchParams.set("client_id", cfg.apple.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("response_mode", "form_post");
  authUrl.searchParams.set("scope", "name email");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("nonce", nonce);

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set("moova_apple_state", state, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    maxAge: 600,
    path: "/",
  });
  return response;
}
