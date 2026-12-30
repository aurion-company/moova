import {
  signCloudflareR2PresignedUrl,
  type R2PresignedResult,
} from "@/lib/r2-photo-pipeline";

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketPrivate: string;
  bucketPublic: string;
  publicBaseUrl: string;
  isConfigured: boolean;
}

export function getR2Config(): R2Config {
  const accountId = process.env.R2_ACCOUNT_ID?.trim() || "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim() || "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim() || "";
  const bucketPrivate =
    process.env.R2_BUCKET_PRIVATE?.trim() ||
    process.env.R2_PRIVATE_BUCKET?.trim() ||
    "moova-fotos-private";
  const bucketPublic =
    process.env.R2_BUCKET_PUBLIC?.trim() || "moova-fotos-public";
  const publicBaseUrl =
    process.env.R2_PUBLIC_BASE_URL?.trim() ||
    "https://fotos-preview.moovatickets.com.br";

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketPrivate,
    bucketPublic,
    publicBaseUrl,
    isConfigured: Boolean(accountId && accessKeyId && secretAccessKey),
  };
}

/**
 * Gera Presigned URL de upload direto (navegador -> R2 privado).
 * Expira em 10 minutos (600s).
 */
export function createUploadPresignedUrl(params: {
  key: string;
  contentType: string;
}): R2PresignedResult & { contentType: string } {
  const cfg = getR2Config();
  const signed = signCloudflareR2PresignedUrl({
    method: "PUT",
    key: params.key,
    expiresInSeconds: 600,
    bucket: cfg.bucketPrivate,
  });
  return {
    ...signed,
    contentType: params.contentType || "image/jpeg",
  };
}

/**
 * Gera Presigned URL temporária de download da foto original em alta resolução.
 * Expira em 15 minutos (900s). Liberar somente quando PhotoOrder.status === "PAID".
 */
export function createDownloadPresignedUrl(params: {
  key: string;
}): R2PresignedResult {
  const cfg = getR2Config();
  return signCloudflareR2PresignedUrl({
    method: "GET",
    key: params.key,
    expiresInSeconds: 900,
    bucket: cfg.bucketPrivate,
  });
}

export function getPublicPreviewUrl(publicKey: string): string {
  const cfg = getR2Config();
  const base = cfg.publicBaseUrl.replace(/\/+$/, "");
  const cleanKey = publicKey.replace(/^\/+/, "");
  return `${base}/${cleanKey}`;
}
