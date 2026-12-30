import crypto from "crypto";

export interface R2PresignedResult {
  key: string;
  url: string;
  method: "PUT" | "GET";
  expiresInSeconds: number;
  expiresAtIso: string;
  mode: "CLOUDFLARE_R2_SIGNED" | "LOCAL_SANDBOX";
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: string): string {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

/**
 * Gera uma Presigned URL AWS SigV4 (compatível 100% com Cloudflare R2)
 * sem depender de SDK externo pesado.
 */
export function signCloudflareR2PresignedUrl(params: {
  method: "PUT" | "GET";
  key: string;
  expiresInSeconds: number;
  bucket?: string;
}): R2PresignedResult {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket =
    params.bucket ||
    process.env.R2_PRIVATE_BUCKET?.trim() ||
    "moova-fotos-private";

  const now = new Date();
  const expiresAtIso = new Date(
    now.getTime() + params.expiresInSeconds * 1000
  ).toISOString();

  // Modo Sandbox local quando credenciais R2 ainda não estão no .env
  if (!accountId || !accessKeyId || !secretAccessKey) {
    const token = crypto
      .createHmac("sha256", "moova-r2-sandbox-secret")
      .update(`${params.method}:${params.key}:${expiresAtIso}`)
      .digest("hex")
      .slice(0, 24);
    const sandboxBase =
      params.method === "PUT"
        ? `https://r2-sandbox.moovatickets.com.br/upload/${params.key}`
        : `https://r2-sandbox.moovatickets.com.br/private-download/${params.key}`;
    return {
      key: params.key,
      url: `${sandboxBase}?X-Moova-Expires=${params.expiresInSeconds}&X-Moova-Sig=${token}`,
      method: params.method,
      expiresInSeconds: params.expiresInSeconds,
      expiresAtIso,
      mode: "LOCAL_SANDBOX",
    };
  }

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const region = "auto";
  const service = "s3";

  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const canonicalUri = `/${encodeRfc3986(bucket)}/${params.key
    .split("/")
    .map(encodeRfc3986)
    .join("/")}`;

  const queryParams: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${accessKeyId}/${credentialScope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(params.expiresInSeconds),
    "X-Amz-SignedHeaders": "host",
  };

  const canonicalQueryString = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(queryParams[k])}`)
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    params.method,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  return {
    key: params.key,
    url: `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`,
    method: params.method,
    expiresInSeconds: params.expiresInSeconds,
    expiresAtIso,
    mode: "CLOUDFLARE_R2_SIGNED",
  };
}

export function generateR2UploadPresignedUrl(
  eventId: string,
  filename: string
): R2PresignedResult {
  const safeExt = (filename.split(".").pop() || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 5);
  const uuid = crypto.randomUUID();
  const key = `events/${eventId}/orig/${uuid}.${safeExt || "jpg"}`;
  return signCloudflareR2PresignedUrl({
    method: "PUT",
    key,
    expiresInSeconds: 600, // 10 minutos para upload direto navegador -> R2
  });
}

export function generateR2DownloadPresignedUrl(
  originalR2Key: string,
  ttlSeconds = 900 // 15 minutos de validade após pagamento confirmado
): R2PresignedResult {
  return signCloudflareR2PresignedUrl({
    method: "GET",
    key: originalR2Key,
    expiresInSeconds: ttlSeconds,
  });
}

/**
 * SVG de Marca d'Água Anti-IA:
 * grade diagonal com logo MOOVA em opacidade variável + ruído fino sobre a área central.
 * Pronto para ser composto via `sharp` no worker BullMQ.
 */
export function buildAntiAiWatermarkSvg(
  width = 1080,
  height = 720,
  brandText = "MOOVA FOTOS • PREVIEW PROTEGIDO"
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <pattern id="moovaDiag" width="260" height="160" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
      <text x="12" y="48" fill="#FFFFFF" fill-opacity="0.26" font-family="sans-serif" font-weight="900" font-size="18" letter-spacing="3">${brandText}</text>
      <text x="48" y="118" fill="#A78BFA" fill-opacity="0.22" font-family="sans-serif" font-weight="800" font-size="14" letter-spacing="4">moovatickets.com.br</text>
      <line x1="0" y1="80" x2="260" y2="80" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1" stroke-dasharray="6 10" />
    </pattern>
    <filter id="fineNoise">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.06" />
      </feComponentTransfer>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#moovaDiag)" />
  <rect width="100%" height="100%" filter="url(#fineNoise)" />
</svg>`;
}

/**
 * Cosine similarity para comparação facial 1-para-N (threshold padrão >= 0.72).
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

export interface AttendeeBiometricVector {
  userId: string;
  userName: string;
  userEmail: string;
  embedding: number[];
}

export interface FaceMatchCandidate {
  userId: string;
  userName: string;
  userEmail: string;
  confidence: number;
}

export function matchFaceAgainstEventAttendees(
  faceEmbedding: number[],
  attendees: AttendeeBiometricVector[],
  threshold = 0.72
): FaceMatchCandidate[] {
  const hits: FaceMatchCandidate[] = [];
  for (const att of attendees) {
    const score = cosineSimilarity(faceEmbedding, att.embedding);
    if (score >= threshold) {
      hits.push({
        userId: att.userId,
        userName: att.userName,
        userEmail: att.userEmail,
        confidence: Number(score.toFixed(4)),
      });
    }
  }
  return hits.sort((x, y) => y.confidence - x.confidence);
}

export interface UnnotifiedMatchRow {
  matchId: string;
  photoId: string;
  userId: string;
  userName: string;
  userEmail: string;
  eventTitle: string;
  eventSlug: string;
  rejectedByUser?: boolean;
  notifiedAt?: string | null;
}

export interface GroupedUserNotification {
  userId: string;
  userName: string;
  userEmail: string;
  eventTitle: string;
  eventSlug: string;
  photoCount: number;
  matchIds: string[];
  accessToken: string;
  galleryUrl: string;
}

/**
 * Agrupa PhotoFaceMatch (notifiedAt === null && !rejectedByUser) por userId
 * para enviar 1 único e-mail consolidado por participante (zero spam).
 */
export function groupUnnotifiedMatchesByUser(
  rows: UnnotifiedMatchRow[],
  baseUrl = "https://moovatickets.com.br"
): GroupedUserNotification[] {
  const byUser = new Map<string, GroupedUserNotification>();

  for (const row of rows) {
    if (row.notifiedAt || row.rejectedByUser) continue;
    const key = `${row.userId}:${row.eventSlug}`;
    const existing = byUser.get(key);
    if (existing) {
      existing.photoCount += 1;
      existing.matchIds.push(row.matchId);
    } else {
      const token = crypto
        .createHash("sha256")
        .update(`${row.userId}:${row.eventSlug}:${Date.now()}`)
        .digest("hex")
        .slice(0, 20);
      byUser.set(key, {
        userId: row.userId,
        userName: row.userName,
        userEmail: row.userEmail,
        eventTitle: row.eventTitle,
        eventSlug: row.eventSlug,
        photoCount: 1,
        matchIds: [row.matchId],
        accessToken: token,
        galleryUrl: `${baseUrl}/fotos?evento=${encodeURIComponent(
          row.eventSlug
        )}&token=${token}`,
      });
    }
  }

  return Array.from(byUser.values());
}
