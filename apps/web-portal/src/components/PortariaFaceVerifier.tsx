"use client";

import { useEffect, useRef, useState } from "react";
import {
  ScanFace,
  IdCard,
  CheckCircle2,
  XCircle,
  Camera,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  BIOMETRICS_MATCH_THRESHOLD,
  extractEmbeddingFromVideo,
  generateDeterministicDemoEmbedding,
  loadLocalBiometrics,
  verifyFace1to1,
  type BiometricProfile,
} from "@/lib/biometrics";

interface PortariaFaceVerifierProps {
  holderName: string;
  ticketCode: string;
  sector: string;
  onApproved: (method: "FACIAL_1TO1" | "DOCUMENTO", scorePercent?: number) => void;
  onRejected: (reason: string) => void;
}

export function PortariaFaceVerifier({
  holderName,
  ticketCode,
  sector,
  onApproved,
  onRejected,
}: PortariaFaceVerifierProps) {
  const [mode, setMode] = useState<"FACIAL" | "DOCUMENTO">("FACIAL");
  const [registeredProfile, setRegisteredProfile] = useState<BiometricProfile | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [result, setResult] = useState<{
    matched: boolean;
    scorePercent: number;
    angle: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const saved = loadLocalBiometrics();
    if (saved) {
      setRegisteredProfile(saved);
    } else {
      // Fallback de demonstração para testar validação 1:1 imediatamente na portaria
      const demo = generateDeterministicDemoEmbedding("moova-demo-face", 0.01);
      setRegisteredProfile({
        userId: "demo-holder",
        userName: holderName,
        embeddingFront: demo,
        embeddingLeft: demo,
        embeddingRight: demo,
        embeddingAverage: demo,
        livenessPassed: true,
        consentAt: new Date().toISOString(),
        consentVersion: "1.0",
        engine: "MOOVA_LOCAL_128D",
      });
    }
  }, [holderName]);

  useEffect(() => {
    if (mode !== "FACIAL") {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraReady(false);
      return;
    }

    let cancelled = false;
    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 360 } },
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
        setCameraReady(true);
      } catch {
        setCameraReady(false);
      }
    };
    void init();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [mode]);

  const handleRunFaceCheck = async (simulateMismatch = false) => {
    if (!registeredProfile) return;
    setVerifying(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 380));

    const liveVec = simulateMismatch
      ? generateDeterministicDemoEmbedding("outra-pessoa-diferente-999", 0.08)
      : extractEmbeddingFromVideo(videoRef.current);

    const check = verifyFace1to1(liveVec, registeredProfile, BIOMETRICS_MATCH_THRESHOLD);
    const scorePercent = Number((check.score * 100).toFixed(1));
    setResult({ matched: check.matched, scorePercent, angle: check.bestAngle });
    setVerifying(false);

    if (check.matched) {
      onApproved("FACIAL_1TO1", scorePercent);
    } else {
      onRejected(`Divergência Facial (${scorePercent}% < 72%). Confira o documento com foto.`);
    }
  };

  return (
    <div className="rounded-2xl border border-violet-500/30 bg-[#12131C] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-violet-400">
            Passo 2 · Verificação de Titularidade (1:1)
          </p>
          <p className="text-sm font-bold text-white">
            {holderName} · <span className="font-mono text-zinc-400">{ticketCode}</span> ({sector})
          </p>
        </div>
        <div className="flex rounded-xl bg-black/50 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setMode("FACIAL");
              setResult(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              mode === "FACIAL" ? "bg-violet-600 text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            <ScanFace className="w-3.5 h-3.5" /> Facial 1:1
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("DOCUMENTO");
              setResult(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              mode === "DOCUMENTO" ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:text-white"
            }`}
          >
            <IdCard className="w-3.5 h-3.5" /> Documento (LGPD)
          </button>
        </div>
      </div>

      {mode === "FACIAL" ? (
        <div className="space-y-3">
          <div className="relative mx-auto aspect-[16/9] w-full max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${cameraReady ? "opacity-100" : "opacity-25"}`}
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className={`h-36 w-28 rounded-[50%] border-2 border-dashed ${
                  result?.matched
                    ? "border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.5)]"
                    : result && !result.matched
                      ? "border-red-500"
                      : "border-violet-400"
                }`}
              />
            </div>
            {!cameraReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                <Camera className="w-7 h-7 text-violet-400 mb-1.5" />
                <p className="text-[11px] text-zinc-300">
                  Câmera pronta em modo offline/simulação 128d
                </p>
              </div>
            )}
          </div>

          {result && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center justify-between ${
                result.matched
                  ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                  : "bg-red-500/20 border border-red-500/40 text-red-300"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {result.matched ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
                {result.matched
                  ? `LIBERADO 1:1 · Similaridade ${result.scorePercent}%`
                  : `DIVERGÊNCIA · ${result.scorePercent}% (mínimo 72%)`}
              </span>
              <span className="font-mono text-[10px] opacity-80">Ângulo: {result.angle}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={verifying}
              onClick={() => void handleRunFaceCheck(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-3 text-xs font-black uppercase text-zinc-950 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {verifying ? "Comparando vetor 128d..." : "Validar Rosto (< 1s)"}
            </button>
            <button
              type="button"
              disabled={verifying}
              onClick={() => void handleRunFaceCheck(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 px-4 py-3 text-xs font-bold text-zinc-300 cursor-pointer"
            >
              Testar Rosto Divergente
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-100 space-y-1.5">
            <p className="font-bold flex items-center gap-1.5 text-amber-300">
              <ShieldCheck className="w-4 h-4" /> Conferência Visual por Documento (Alternativa LGPD)
            </p>
            <p>
              Titular: <strong>{holderName}</strong> · Ingresso: <strong>{ticketCode}</strong> ·
              Setor: <strong>{sector}</strong>
            </p>
            <p className="text-[11px] text-amber-200/80">
              Solicite RG, CNH ou documento oficial com foto para confirmar a titularidade sem uso
              de biometria facial.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onApproved("DOCUMENTO")}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 text-xs font-black uppercase text-zinc-950 cursor-pointer"
            >
              Documento Confere · Liberar
            </button>
            <button
              type="button"
              onClick={() => onRejected("Documento não confere com o titular do ingresso.")}
              className="rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 py-3 text-xs font-bold text-red-300 cursor-pointer"
            >
              Recusar Entrada
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
