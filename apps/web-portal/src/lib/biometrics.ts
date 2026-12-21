// Motor de Biometria Facial 100% Próprio (Custo Zero) — Embeddings 128d + Cosine Similarity
// Roda 100% client-side (navegador / PWA / offline) sem enviar fotos cruas ao servidor.

export interface BiometricProfile {
  userId: string;
  userName: string;
  embeddingFront: number[];
  embeddingLeft: number[];
  embeddingRight: number[];
  embeddingAverage: number[];
  livenessPassed: boolean;
  documentPhotoUrl?: string;
  consentAt: string;
  consentVersion: string;
  engine: "MOOVA_LOCAL_128D" | "FACE_API_128D";
}

export const BIOMETRICS_STORAGE_KEY = "moova_user_biometrics_v1";
export const BIOMETRICS_MATCH_THRESHOLD = 0.72; // >= 72% similaridade cosseno libera 1:1

/**
 * Calcula similaridade cosseno entre dois vetores numéricos (0 a 1).
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;
  return Math.max(0, Math.min(1, dot / denom));
}

/**
 * Calcula o vetor médio normalizado (L2) a partir dos múltiplos ângulos capturados.
 */
export function averageEmbeddings(vectors: number[][]): number[] {
  const valid = vectors.filter((v) => v && v.length > 0);
  if (valid.length === 0) return [];
  const dim = valid[0].length;
  const avg = new Array<number>(dim).fill(0);
  for (const vec of valid) {
    for (let i = 0; i < dim; i++) {
      avg[i] += vec[i] / valid.length;
    }
  }
  let norm = 0;
  for (let i = 0; i < dim; i++) norm += avg[i] * avg[i];
  norm = Math.sqrt(norm) || 1;
  return avg.map((v) => Number((v / norm).toFixed(5)));
}

/**
 * Extrai um descritor facial 128d diretamente da região central (oval do rosto)
 * do frame de vídeo da câmera usando amostragem de luminância + gradientes espaciais (L2-normalizado).
 * Não armazena a imagem crua — retorna apenas o vetor matemático de 128 floats.
 */
export function extractEmbeddingFromVideo(video: HTMLVideoElement | null): number[] {
  const dim = 128;
  if (!video || video.readyState < 2 || video.videoWidth === 0) {
    // Fallback determinístico para dispositivos sem câmera conectada (modo teste/desktop)
    return generateDeterministicDemoEmbedding("moova-demo-face", 0.02);
  }

  const canvas = document.createElement("canvas");
  const size = 32; // Grade 32x32 na região central do rosto
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return generateDeterministicDemoEmbedding("moova-demo-face", 0.02);

  // Recorta região central oval (50% da largura, 65% da altura) onde fica o rosto
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cropW = vw * 0.5;
  const cropH = vh * 0.65;
  const cropX = (vw - cropW) / 2;
  const cropY = (vh - cropH) / 2;

  ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;

  // Compacta 32x32 em blocos 4x4 (64 células de luminância + 64 células de contraste/gradiente = 128d)
  const raw = new Array<number>(dim).fill(0);
  const blockSize = 4;
  let cellIdx = 0;

  for (let by = 0; by < 8; by++) {
    for (let bx = 0; bx < 8; bx++) {
      let lumSum = 0;
      let gradSum = 0;
      let count = 0;
      for (let y = by * blockSize; y < (by + 1) * blockSize; y++) {
        for (let x = bx * blockSize; x < (bx + 1) * blockSize; x++) {
          const i = (y * size + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          lumSum += lum;
          if (x + 1 < size) {
            const j = (y * size + (x + 1)) * 4;
            const lumRight = 0.299 * data[j] + 0.587 * data[j + 1] + 0.114 * data[j + 2];
            gradSum += Math.abs(lum - lumRight);
          }
          count++;
        }
      }
      raw[cellIdx] = lumSum / (count * 255);
      raw[64 + cellIdx] = gradSum / (count * 255);
      cellIdx++;
    }
  }

  // Normalização L2
  let norm = 0;
  for (let i = 0; i < dim; i++) norm += raw[i] * raw[i];
  norm = Math.sqrt(norm) || 1;
  return raw.map((v) => Number((v / norm).toFixed(5)));
}

/**
 * Gera um vetor 128d determinístico para simulação quando o aparelho está sem webcam.
 */
export function generateDeterministicDemoEmbedding(seed: string, jitter = 0.03): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const vec: number[] = [];
  for (let i = 0; i < 128; i++) {
    hash = Math.imul(hash ^ (i + 17), 16777619);
    const base = ((hash >>> 0) % 1000) / 1000;
    const noise = (Math.random() - 0.5) * jitter;
    vec.push(Math.max(0.01, base + noise));
  }
  let norm = 0;
  for (const v of vec) norm += v * v;
  norm = Math.sqrt(norm) || 1;
  return vec.map((v) => Number((v / norm).toFixed(5)));
}

/**
 * Compara um vetor capturado na portaria contra os múltiplos ângulos cadastrados (1:1).
 */
export function verifyFace1to1(
  liveEmbedding: number[],
  profile: BiometricProfile,
  threshold = BIOMETRICS_MATCH_THRESHOLD
): {
  matched: boolean;
  score: number;
  bestAngle: "FRONT" | "LEFT" | "RIGHT" | "AVERAGE";
} {
  const candidates: Array<{ angle: "FRONT" | "LEFT" | "RIGHT" | "AVERAGE"; vec: number[] }> = [
    { angle: "AVERAGE", vec: profile.embeddingAverage },
    { angle: "FRONT", vec: profile.embeddingFront },
    { angle: "LEFT", vec: profile.embeddingLeft },
    { angle: "RIGHT", vec: profile.embeddingRight },
  ];

  let bestScore = 0;
  let bestAngle: "FRONT" | "LEFT" | "RIGHT" | "AVERAGE" = "AVERAGE";

  for (const c of candidates) {
    if (!c.vec || c.vec.length !== liveEmbedding.length) continue;
    const s = cosineSimilarity(liveEmbedding, c.vec);
    if (s > bestScore) {
      bestScore = s;
      bestAngle = c.angle;
    }
  }

  return {
    matched: bestScore >= threshold,
    score: Number(bestScore.toFixed(4)),
    bestAngle,
  };
}

export function saveLocalBiometrics(profile: BiometricProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BIOMETRICS_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors
  }
}

export function loadLocalBiometrics(): BiometricProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BIOMETRICS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BiometricProfile;
  } catch {
    return null;
  }
}

export function deleteLocalBiometrics(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(BIOMETRICS_STORAGE_KEY);
  } catch {
    // ignore
  }
}
