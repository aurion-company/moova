import { NextResponse } from "next/server";
import { getOAuthConfig, maskOAuthConfig } from "@/lib/oauth-config";

export async function GET() {
  const masked = maskOAuthConfig(getOAuthConfig());
  return NextResponse.json({
    ok: true,
    google: {
      enabled: masked.google.enabled,
      configured: masked.google.configured,
      ready: masked.google.enabled && masked.google.configured,
    },
    apple: {
      enabled: masked.apple.enabled,
      configured: masked.apple.configured,
      ready: masked.apple.enabled && masked.apple.configured,
    },
  });
}
