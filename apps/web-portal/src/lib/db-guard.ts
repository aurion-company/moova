/**
 * Circuit Breaker + Timeout rápido para queries Prisma.
 * Evita que páginas com fallback fiquem travadas 10-30s esperando conexão
 * quando o PostgreSQL está offline ou inacessível (ex: ambiente local).
 * Em produção com o banco ativo, o overhead é 0ms.
 */

const globalForDbGuard = globalThis as unknown as {
  __moovaDbOfflineUntil?: number;
};

const DEFAULT_TIMEOUT_MS =
  process.env.NODE_ENV === "production" ? 3500 : 700;
const OFFLINE_COOLDOWN_MS = 60_000; // 60 segundos antes de tentar reconectar

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : 0;
}

export function canQueryDb(): boolean {
  if (!process.env.DATABASE_URL) return false;
  const offlineUntil = globalForDbGuard.__moovaDbOfflineUntil ?? 0;
  return nowMs() >= offlineUntil;
}

export function markDbOffline(cooldownMs = OFFLINE_COOLDOWN_MS): void {
  globalForDbGuard.__moovaDbOfflineUntil = nowMs() + cooldownMs;
}

export async function withDbTimeout<T>(
  promise: Promise<T>,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<T> {
  if (!canQueryDb()) {
    throw new Error("DB_CIRCUIT_OPEN");
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race<T>([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          markDbOffline();
          reject(new Error("DB_TIMEOUT"));
        }, timeoutMs);
      }),
    ]);
    return result;
  } catch (err) {
    markDbOffline();
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
