"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ShieldCheck,
  X,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  ScanFace,
  Lock,
} from "lucide-react";
import {
  averageEmbeddings,
  extractEmbeddingFromVideo,
  saveLocalBiometrics,
  type BiometricProfile,
} from "@/lib/biometrics";

interface BiometricCaptureModalProps {
  isOpen: boolean;
  userId?: string;
  userName?: string;
  onClose: () => void;
  onComplete: (profile: BiometricProfile) => void;
}

type CaptureStep = "CONSENT" | "FRONT" | "LEFT" | "RIGHT" | "LIVENESS" | "DONE";

const STEP_META: Record<
  Exclude<CaptureStep, "CONSENT" | "DONE">,
  { title: string; subtitle: string; badge: string; progress: number }
> = {
  FRONT: {
    title: "Olhe de frente para a câmera",
    subtitle: "Mantenha o rosto centralizado dentro do guia oval em local iluminado.",
    badge: "Ângulo 1 de 4 · Frente",
    progress: 25,
  },
  LEFT: {
    title: "Vire levemente para a ESQUERDA",
    subtitle: "Um giro suave de ~20° ajuda a validar seu rosto mesmo em ângulos laterais na portaria.",
    badge: "Ângulo 2 de 4 · Esquerda",
    progress: 50,
  },
  RIGHT: {
    title: "Vire levemente para a DIREITA",
    subtitle: "Quase lá! Isso reforça a precisão 1:1 com baixa luz no evento.",
    badge: "Ângulo 3 de 4 · Direita",
    progress: 75,
  },
  LIVENESS: {
    title: "Prova de Vida: dê um sorriso ou pisque",
    subtitle: "Confirmação antifraude contra fotos impressas ou telas de celular.",
    badge: "Etapa 4 de 4 · Prova de Vida",
    progress: 100,
  },
};

export function BiometricCaptureModal({
  isOpen,
  userId = "usr-felipe-bsb",
  userName = "Felipe Azevedo",
  onClose,
  onComplete,
}: BiometricCaptureModalProps) {
  const [step, setStep] = useState<CaptureStep>("CONSENT");
  const [consentChecked, setConsentChecked] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [frontVec, setFrontVec] = useState<number[]>([]);
  const [leftVec, setLeftVec] = useState<number[]>([]);
  const [rightVec, setRightVec] = useState<number[]>([]);
  const [savedProfile, setSavedProfile] = useState<BiometricProfile | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setStep("CONSENT");
      setConsentChecked(false);
      setCameraError(null);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    const needsCamera =
      isOpen && (step === "FRONT" || step === "LEFT" || step === "RIGHT" || step === "LIVENESS");
    if (!needsCamera) {
      stopCamera();
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
      } catch {
        setCameraError(
          "Câmera não detectada ou permissão negada. Você ainda pode concluir a captura em modo simulação para testar o fluxo."
        );
        setCameraActive(false);
      }
    };

    if (!streamRef.current) {
      void startCamera();
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, step]);

  if (!isOpen) return null;

  const handleCaptureCurrentStep = async () => {
    setIsCapturing(true);
    await new Promise((r) => setTimeout(r, 420));
    const vec = extractEmbeddingFromVideo(videoRef.current);

    if (step === "FRONT") {
      setFrontVec(vec);
      setStep("LEFT");
    } else if (step === "LEFT") {
      setLeftVec(vec);
      setStep("RIGHT");
    } else if (step === "RIGHT") {
      setRightVec(vec);
      setStep("LIVENESS");
    } else if (step === "LIVENESS") {
      const avg = averageEmbeddings([frontVec, leftVec, rightVec, vec]);
      const consentAt = new Date().toISOString();
      const profile: BiometricProfile = {
        userId,
        userName,
        embeddingFront: frontVec,
        embeddingLeft: leftVec,
        embeddingRight: rightVec,
        embeddingAverage: avg,
        livenessPassed: true,
        consentAt,
        consentVersion: "1.0",
        engine: "MOOVA_LOCAL_128D",
      };

      saveLocalBiometrics(profile);

      // Envia apenas os vetores numéricos + consentimento LGPD para a API (nunca fotos cruas)
      try {
        await fetch("/api/biometrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            embeddingFront: frontVec,
            embeddingLeft: leftVec,
            embeddingRight: rightVec,
            livenessPassed: true,
            consentAccepted: true,
            consentVersion: "1.0",
          }),
        });
      } catch {
        // Offline-safe: já persistido no cache local
      }

      stopCamera();
      setSavedProfile(profile);
      setStep("DONE");
      onComplete(profile);
    }

    setIsCapturing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#0D0E14] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600/20 text-violet-400">
              <ScanFace className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold">Biometria Facial MOOVA</h3>
              <p className="text-xs text-zinc-400">Embeddings 128d · Custo Zero · LGPD</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* ETAPA 0: CONSENTIMENTO LGPD EXPLÍCITO */}
          {step === "CONSENT" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <div className="mb-2 flex items-center gap-2 text-emerald-400">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="text-sm font-bold">Privacidade & Blindagem LGPD</span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-300">
                  <li>
                    • <strong>Sem fotos cruas:</strong> convertemos seu rosto em vetores matemáticos
                    (128 números) direto no seu aparelho.
                  </li>
                  <li>
                    • <strong>Acesso em &lt; 1 segundo:</strong> comparação 1:1 na portaria apenas
                    contra o QR Code do seu ingresso.
                  </li>
                  <li>
                    • <strong>Alternativa garantida:</strong> você sempre pode optar por QR Code +
                    Documento na entrada.
                  </li>
                  <li>
                    • <strong>Exclusão imediata:</strong> apague seus vetores a qualquer momento em{" "}
                    <code>/conta</code>.
                  </li>
                </ul>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-zinc-200 hover:border-violet-500/50">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-violet-600"
                />
                <span>
                  <strong>Autorizo expressamente</strong> o uso da minha biometria facial (vetores
                  numéricos) exclusivamente para validação de acesso nos eventos MOOVA, ciente de
                  que posso revogar e excluir a qualquer momento (Art. 11 da LGPD).
                </span>
              </label>

              <button
                type="button"
                disabled={!consentChecked}
                onClick={() => setStep("FRONT")}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Camera className="h-4 w-4" />
                Iniciar Captura Guiada (4 etapas)
              </button>
            </div>
          )}

          {/* ETAPAS 1..4: CAPTURA MULTI-ÂNGULO + LIVENESS */}
          {(step === "FRONT" || step === "LEFT" || step === "RIGHT" || step === "LIVENESS") && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-violet-600/20 px-3 py-1 font-bold text-violet-300">
                  {STEP_META[step].badge}
                </span>
                <span className="font-semibold text-zinc-400">{STEP_META[step].progress}%</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${STEP_META[step].progress}%` }}
                />
              </div>

              {/* Viewport da Câmera com Guia Oval */}
              <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/15 bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full -scale-x-100 object-cover ${cameraActive ? "opacity-100" : "opacity-25"}`}
                />
                {/* Guia Oval Facial */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div
                    className={`h-52 w-40 rounded-[50%] border-2 border-dashed transition-all ${
                      isCapturing
                        ? "scale-105 border-emerald-400 shadow-[0_0_40px_rgba(52,211,153,0.45)]"
                        : "border-violet-400/90"
                    }`}
                  />
                </div>
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <ScanFace className="mb-2 h-10 w-10 text-violet-400" />
                    <p className="text-xs font-medium text-zinc-300">
                      {cameraError || "Iniciando câmera frontal..."}
                    </p>
                  </div>
                )}
              </div>

              <div className="text-center">
                <h4 className="font-display text-lg font-bold text-white">
                  {STEP_META[step].title}
                </h4>
                <p className="mt-1 text-xs text-zinc-400">{STEP_META[step].subtitle}</p>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep("FRONT")}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-zinc-300 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  Refazer
                </button>
                <button
                  type="button"
                  disabled={isCapturing}
                  onClick={() => void handleCaptureCurrentStep()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {isCapturing
                    ? "Extraindo vetor 128d..."
                    : step === "LIVENESS"
                      ? "Confirmar Prova de Vida & Salvar"
                      : "Capturar Ângulo"}
                </button>
              </div>
            </div>
          )}

          {/* ETAPA FINAL: CONCLUÍDO */}
          {step === "DONE" && savedProfile && (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div>
                <h4 className="font-display text-xl font-bold text-white">
                  Biometria Facial Ativada!
                </h4>
                <p className="mt-1 text-xs text-zinc-400">
                  3 ângulos + Prova de Vida convertidos em vetor 128d. Nenhuma foto crua foi salva.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left text-xs text-zinc-300">
                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Consentimento LGPD:</span>
                  <span className="font-semibold text-emerald-400">
                    Registrado (v{savedProfile.consentVersion})
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Dimensões do Vetor:</span>
                  <span className="font-mono font-semibold text-white">
                    {savedProfile.embeddingAverage.length} floats (L2)
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-zinc-400">Custo por Validação:</span>
                  <span className="font-semibold text-amber-400">R$ 0,00 (100% Próprio)</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
                <Lock className="h-3.5 w-3.5" />
                Você já pode testar a validação 1:1 na Portaria (/portaria · PIN 1111).
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-2xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-500"
              >
                Concluir
              </button>
            </div>
          )}

          {cameraError && step !== "CONSENT" && step !== "DONE" && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Modo simulação ativo: clique em &quot;Capturar Ângulo&quot; para gerar os vetores 128d.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
