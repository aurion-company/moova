import crypto from "crypto";
import fs from "fs";
import path from "path";

export interface OAuthRuntimeConfig {
  appUrl: string;
  google: {
    enabled: boolean;
    clientId: string;
    clientSecret: string;
  };
  apple: {
    enabled: boolean;
    clientId: string; // Apple Services ID (ex: br.com.moovatickets.web)
    teamId: string;   // Apple Developer Team ID (10 chars)
    keyId: string;    // Apple Key ID (10 chars)
    privateKey: string; // Conteúdo PEM do arquivo AuthKey_XXXXXX.p8
  };
  syncEnvFile: boolean;
  updatedAt: string | null;
}

export interface MaskedOAuthConfig {
  appUrl: string;
  google: {
    enabled: boolean;
    configured: boolean;
    clientId: string;
    hasClientSecret: boolean;
    clientSecretMasked: string;
    callbackUrl: string;
  };
  apple: {
    enabled: boolean;
    configured: boolean;
    clientId: string;
    teamId: string;
    keyId: string;
    hasPrivateKey: boolean;
    privateKeyFingerprint: string;
    callbackUrl: string;
  };
  syncEnvFile: boolean;
  updatedAt: string | null;
  vaultPath: string;
}

const VAULT_DIR =
  process.env.MOOVA_VAULT_DIR || path.join(process.cwd(), ".moova-vault");
const VAULT_FILE = path.join(VAULT_DIR, "oauth-credentials.enc.json");
const ENV_LOCAL_FILE = path.join(process.cwd(), ".env.local");

let cachedConfig: OAuthRuntimeConfig | null = null;

function getEncryptionKey(): Buffer {
  const seed =
    process.env.MOOVA_VAULT_MASTER_KEY ||
    process.env.NEXTAUTH_SECRET ||
    process.env.DATABASE_URL ||
    `moova-vps-vault-${process.cwd()}`;
  return crypto.createHash("sha256").update(seed).digest();
}

function encryptPayload(plainText: string): {
  iv: string;
  tag: string;
  data: string;
} {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: encrypted.toString("base64"),
  };
}

function decryptPayload(payload: {
  iv: string;
  tag: string;
  data: string;
}): string {
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(payload.iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(payload.tag, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.data, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

function defaultFromEnv(): OAuthRuntimeConfig {
  const rawAppUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3010";

  return {
    appUrl: rawAppUrl.replace(/\/+$/, ""),
    google: {
      enabled: Boolean(
        process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ),
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
    apple: {
      enabled: Boolean(
        process.env.APPLE_CLIENT_ID &&
          process.env.APPLE_TEAM_ID &&
          process.env.APPLE_KEY_ID &&
          process.env.APPLE_PRIVATE_KEY
      ),
      clientId: process.env.APPLE_CLIENT_ID || "",
      teamId: process.env.APPLE_TEAM_ID || "",
      keyId: process.env.APPLE_KEY_ID || "",
      privateKey: (process.env.APPLE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    },
    syncEnvFile: true,
    updatedAt: null,
  };
}

function injectIntoProcessEnv(cfg: OAuthRuntimeConfig): void {
  process.env.NEXT_PUBLIC_APP_URL = cfg.appUrl;
  if (cfg.google.clientId) process.env.GOOGLE_CLIENT_ID = cfg.google.clientId;
  if (cfg.google.clientSecret) {
    process.env.GOOGLE_CLIENT_SECRET = cfg.google.clientSecret;
  }
  if (cfg.apple.clientId) process.env.APPLE_CLIENT_ID = cfg.apple.clientId;
  if (cfg.apple.teamId) process.env.APPLE_TEAM_ID = cfg.apple.teamId;
  if (cfg.apple.keyId) process.env.APPLE_KEY_ID = cfg.apple.keyId;
  if (cfg.apple.privateKey) {
    process.env.APPLE_PRIVATE_KEY = cfg.apple.privateKey;
  }
}

function escapeEnvValue(val: string): string {
  const singleLine = val.replace(/\r?\n/g, "\\n");
  if (/[\s#"']/.test(singleLine)) {
    return `"${singleLine.replace(/"/g, '\\"')}"`;
  }
  return singleLine;
}

function syncToEnvLocalFile(cfg: OAuthRuntimeConfig): {
  synced: boolean;
  path: string;
} {
  try {
    const managedKeys: Record<string, string> = {
      NEXT_PUBLIC_APP_URL: cfg.appUrl,
      GOOGLE_OAUTH_ENABLED: String(cfg.google.enabled),
      GOOGLE_CLIENT_ID: cfg.google.clientId,
      GOOGLE_CLIENT_SECRET: cfg.google.clientSecret,
      APPLE_OAUTH_ENABLED: String(cfg.apple.enabled),
      APPLE_CLIENT_ID: cfg.apple.clientId,
      APPLE_TEAM_ID: cfg.apple.teamId,
      APPLE_KEY_ID: cfg.apple.keyId,
      APPLE_PRIVATE_KEY: cfg.apple.privateKey,
    };

    let existingContent = "";
    if (fs.existsSync(ENV_LOCAL_FILE)) {
      existingContent = fs.readFileSync(ENV_LOCAL_FILE, "utf8");
    }

    const lines = existingContent ? existingContent.split(/\r?\n/) : [];
    const seen = new Set<string>();
    const updatedLines = lines.map((line) => {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=/);
      if (match && Object.prototype.hasOwnProperty.call(managedKeys, match[1])) {
        const k = match[1];
        seen.add(k);
        return `${k}=${escapeEnvValue(managedKeys[k])}`;
      }
      return line;
    });

    const missingEntries = Object.entries(managedKeys).filter(
      ([k]) => !seen.has(k)
    );
    if (missingEntries.length > 0) {
      if (updatedLines.length > 0 && updatedLines[updatedLines.length - 1] !== "") {
        updatedLines.push("");
      }
      updatedLines.push("# === MOOVA Admin VPS OAuth Vault (Auto-Injected) ===");
      for (const [k, v] of missingEntries) {
        updatedLines.push(`${k}=${escapeEnvValue(v)}`);
      }
    }

    fs.writeFileSync(ENV_LOCAL_FILE, updatedLines.join("\n").trimEnd() + "\n", {
      encoding: "utf8",
      mode: 0o600,
    });
    return { synced: true, path: ENV_LOCAL_FILE };
  } catch {
    return { synced: false, path: ENV_LOCAL_FILE };
  }
}

export function getOAuthConfig(): OAuthRuntimeConfig {
  if (cachedConfig) return cachedConfig;

  try {
    if (fs.existsSync(VAULT_FILE)) {
      const raw = JSON.parse(fs.readFileSync(VAULT_FILE, "utf8")) as {
        iv: string;
        tag: string;
        data: string;
      };
      const parsed = JSON.parse(decryptPayload(raw)) as OAuthRuntimeConfig;
      cachedConfig = parsed;
      injectIntoProcessEnv(parsed);
      return parsed;
    }
  } catch {
    // Fallback para variáveis de ambiente se o cofre ainda não existir ou chave mudar
  }

  const fallback = defaultFromEnv();
  cachedConfig = fallback;
  return fallback;
}

export function saveOAuthConfig(patch: {
  appUrl?: string;
  syncEnvFile?: boolean;
  google?: Partial<OAuthRuntimeConfig["google"]>;
  apple?: Partial<OAuthRuntimeConfig["apple"]>;
}): {
  config: MaskedOAuthConfig;
  envSynced: boolean;
  envPath: string;
} {
  const current = getOAuthConfig();

  const nextAppUrl = (patch.appUrl ?? current.appUrl)
    .trim()
    .replace(/\/+$/, "") || "http://localhost:3010";

  const next: OAuthRuntimeConfig = {
    appUrl: nextAppUrl,
    syncEnvFile: patch.syncEnvFile ?? current.syncEnvFile,
    google: {
      enabled: patch.google?.enabled ?? current.google.enabled,
      clientId: (patch.google?.clientId ?? current.google.clientId).trim(),
      // Preserva o segredo anterior se vier vazio no formulário
      clientSecret:
        patch.google?.clientSecret && patch.google.clientSecret.trim().length > 0
          ? patch.google.clientSecret.trim()
          : current.google.clientSecret,
    },
    apple: {
      enabled: patch.apple?.enabled ?? current.apple.enabled,
      clientId: (patch.apple?.clientId ?? current.apple.clientId).trim(),
      teamId: (patch.apple?.teamId ?? current.apple.teamId).trim(),
      keyId: (patch.apple?.keyId ?? current.apple.keyId).trim(),
      privateKey:
        patch.apple?.privateKey && patch.apple.privateKey.trim().length > 0
          ? patch.apple.privateKey.trim().replace(/\\n/g, "\n")
          : current.apple.privateKey,
    },
    updatedAt: new Date().toISOString(),
  };

  if (!fs.existsSync(VAULT_DIR)) {
    fs.mkdirSync(VAULT_DIR, { recursive: true, mode: 0o700 });
  }

  const encrypted = encryptPayload(JSON.stringify(next));
  fs.writeFileSync(VAULT_FILE, JSON.stringify(encrypted, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });

  // Hot-reload imediato em memória (zero restart na VPS!)
  cachedConfig = next;
  injectIntoProcessEnv(next);

  let envSynced = false;
  let envPath = ENV_LOCAL_FILE;
  if (next.syncEnvFile) {
    const res = syncToEnvLocalFile(next);
    envSynced = res.synced;
    envPath = res.path;
  }

  return {
    config: maskOAuthConfig(next),
    envSynced,
    envPath,
  };
}

function maskSecret(secret: string): string {
  if (!secret) return "";
  if (secret.length <= 8) return "••••••••";
  return `${secret.slice(0, 4)}••••••••${secret.slice(-4)}`;
}

export function maskOAuthConfig(cfg: OAuthRuntimeConfig): MaskedOAuthConfig {
  const googleConfigured = Boolean(cfg.google.clientId && cfg.google.clientSecret);
  const appleConfigured = Boolean(
    cfg.apple.clientId &&
      cfg.apple.teamId &&
      cfg.apple.keyId &&
      cfg.apple.privateKey
  );

  const privateKeyFingerprint = cfg.apple.privateKey
    ? crypto
        .createHash("sha256")
        .update(cfg.apple.privateKey)
        .digest("hex")
        .slice(0, 16)
        .toUpperCase()
    : "";

  return {
    appUrl: cfg.appUrl,
    google: {
      enabled: cfg.google.enabled,
      configured: googleConfigured,
      clientId: cfg.google.clientId,
      hasClientSecret: Boolean(cfg.google.clientSecret),
      clientSecretMasked: maskSecret(cfg.google.clientSecret),
      callbackUrl: `${cfg.appUrl}/api/auth/oauth/google/callback`,
    },
    apple: {
      enabled: cfg.apple.enabled,
      configured: appleConfigured,
      clientId: cfg.apple.clientId,
      teamId: cfg.apple.teamId,
      keyId: cfg.apple.keyId,
      hasPrivateKey: Boolean(cfg.apple.privateKey),
      privateKeyFingerprint,
      callbackUrl: `${cfg.appUrl}/api/auth/oauth/apple/callback`,
    },
    syncEnvFile: cfg.syncEnvFile,
    updatedAt: cfg.updatedAt,
    vaultPath: VAULT_FILE,
  };
}

/**
 * Gera o client_secret JWT (ES256) exigido pela Apple usando crypto nativo do Node.js.
 */
export function buildAppleClientSecret(apple: OAuthRuntimeConfig["apple"]): string {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "ES256", kid: apple.keyId, typ: "JWT" })
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: apple.teamId,
      iat: now,
      exp: now + 300,
      aud: "https://appleid.apple.com",
      sub: apple.clientId,
    })
  ).toString("base64url");

  const signingInput = `${header}.${payload}`;
  const privateKey = crypto.createPrivateKey({
    key: apple.privateKey,
    format: "pem",
  });

  const signature = crypto
    .sign("sha256", Buffer.from(signingInput), {
      key: privateKey,
      dsaEncoding: "ieee-p1363",
    })
    .toString("base64url");

  return `${signingInput}.${signature}`;
}
