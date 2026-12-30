"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  QrCode,
  CreditCard,
  ShieldCheck,
  Copy,
  Check,
  Loader2,
  ExternalLink,
  Crown,
  CheckCircle2,
} from "lucide-react";
import { useMoovaLang } from "@/lib/i18n";

export interface CheckoutPlanInfo {
  id: "CLUB" | "BLACK";
  name: string;
  billing: "MONTHLY" | "ANNUAL";
  totalPrice: number;
}

interface MoovaPassAsaasModalProps {
  plan: CheckoutPlanInfo | null;
  onClose: () => void;
  onActivated: (planName: string) => void;
}

interface CheckoutResult {
  subscriptionId: string;
  sandboxMode: boolean;
  paymentMethod: "PIX" | "CREDIT_CARD";
  value: number;
  pixPayload: string;
  invoiceUrl: string;
  message: string;
}

export function MoovaPassAsaasModal({
  plan,
  onClose,
  onActivated,
}: MoovaPassAsaasModalProps) {
  const lang = useMoovaLang();
  const [method, setMethod] = useState<"PIX" | "CREDIT_CARD">("PIX");
  const [name, setName] = useState("Ana Clara Silva");
  const [email, setEmail] = useState("ana.clara@moova.app");
  const [cpf, setCpf] = useState("123.456.789-00");
  const [phone, setPhone] = useState("");

  // Cartão
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCcv, setCardCcv] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [pixQrDataUrl, setPixQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!result?.pixPayload) {
      setPixQrDataUrl("");
      return;
    }
    QRCode.toDataURL(result.pixPayload, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 280,
      color: { dark: "#0A0A0C", light: "#FFFFFF" },
    })
      .then(setPixQrDataUrl)
      .catch(() => {});
  }, [result?.pixPayload]);

  function resetAndClose() {
    setResult(null);
    setError(null);
    setLoading(false);
    setCopied(false);
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!plan) return;
    setLoading(true);
    setError(null);

    const [expiryMonth = "", expiryYearRaw = ""] = cardExpiry.split("/");
    const expiryYear =
      expiryYearRaw.length === 2 ? `20${expiryYearRaw}` : expiryYearRaw;

    try {
      const res = await fetch("/api/moova-pass/asaas-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          billing: plan.billing,
          paymentMethod: method,
          customer: { name, email, cpf, phone },
          creditCard:
            method === "CREDIT_CARD"
              ? {
                  holderName: cardHolder || name,
                  number: cardNumber,
                  expiryMonth: expiryMonth.trim(),
                  expiryYear: expiryYear.trim(),
                  ccv: cardCcv.trim(),
                }
              : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        subscriptionId?: string;
        sandboxMode?: boolean;
        paymentMethod?: "PIX" | "CREDIT_CARD";
        value?: number;
        pixPayload?: string;
        invoiceUrl?: string;
        message?: string;
      };

      if (!data.ok) {
        setError(data.error || "Não foi possível gerar o pagamento no Asaas.");
      } else {
        setResult({
          subscriptionId: data.subscriptionId || "",
          sandboxMode: Boolean(data.sandboxMode),
          paymentMethod: data.paymentMethod || method,
          value: data.value || plan.totalPrice,
          pixPayload: data.pixPayload || "",
          invoiceUrl: data.invoiceUrl || "",
          message: data.message || "Cobrança criada!",
        });
        onActivated(plan.name);
      }
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopyPix() {
    if (!result?.pixPayload) return;
    navigator.clipboard.writeText(result.pixPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const fmtTotal = plan
    ? `R$ ${plan.totalPrice.toFixed(2).replace(".", ",")}`
    : "";

  return (
    <AnimatePresence>
      {plan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            className="relative w-full max-w-md my-auto rounded-3xl bg-white text-[#141416] border border-zinc-200 p-6 space-y-5 shadow-2xl"
          >
            {/* Topo */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#b15edb]/15 text-[#6b21a8] text-[10px] font-black uppercase tracking-wider">
                  <Crown className="w-3 h-3" /> Checkout Asaas • Seguro
                </span>
                <h3 className="text-xl font-black mt-1">{plan.name}</h3>
                <p className="text-xs text-zinc-500">
                  {plan.billing === "ANNUAL"
                    ? lang === "en"
                      ? `Annual billing (25% OFF) • ${fmtTotal}`
                      : `Cobrança anual (25% OFF) • ${fmtTotal}`
                    : lang === "en"
                      ? `Monthly recurring • ${fmtTotal}`
                      : `Assinatura mensal • ${fmtTotal}`}
                </p>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 cursor-pointer"
                aria-label="Fechar checkout"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {/* === RESULTADO PIX / CARTÃO === */}
            {result ? (
              <div className="space-y-4 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  {result.sandboxMode ? "Preview Asaas" : "Conectado ao Asaas"}
                </div>

                <p className="text-xs text-zinc-600">{result.message}</p>

                {result.paymentMethod === "PIX" && result.pixPayload && (
                  <div className="space-y-3 rounded-2xl bg-zinc-50 border border-zinc-200 p-4">
                    {pixQrDataUrl && (
                      <img
                        src={pixQrDataUrl}
                        alt="QR Code Pix Asaas"
                        className="w-44 h-44 mx-auto rounded-xl bg-white p-1.5 border border-zinc-200"
                      />
                    )}
                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="w-full py-2.5 rounded-xl bg-[#141416] hover:bg-zinc-800 text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" /> Código Pix Copiado!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" /> Copiar Pix Copia e Cola
                        </>
                      )}
                    </button>
                  </div>
                )}

                {result.invoiceUrl && (
                  <a
                    href={result.invoiceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 rounded-xl bg-[#b15edb]/15 hover:bg-[#b15edb]/25 text-[#6b21a8] text-xs font-black inline-flex items-center justify-center gap-1.5"
                  >
                    Abrir fatura no Asaas <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <p className="text-[10px] font-mono text-zinc-400">
                  ID: {result.subscriptionId}
                </p>

                <button
                  type="button"
                  onClick={resetAndClose}
                  className="w-full py-2.5 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                >
                  Concluir
                </button>
              </div>
            ) : (
              /* === FORMULÁRIO DE CHECKOUT === */
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Seletor Pix / Cartão */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-zinc-100">
                  <button
                    type="button"
                    onClick={() => setMethod("PIX")}
                    className={`py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      method === "PIX"
                        ? "bg-white text-[#141416] shadow-sm"
                        : "text-zinc-500"
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                    Pix (Na hora)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod("CREDIT_CARD")}
                    className={`py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      method === "CREDIT_CARD"
                        ? "bg-white text-[#141416] shadow-sm"
                        : "text-zinc-500"
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 text-[#7e2cb0]" />
                    Cartão
                  </button>
                </div>

                {/* Dados do Assinante */}
                <div className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nome completo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm outline-none focus:border-[#b15edb]"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Seu e-mail"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm outline-none focus:border-[#b15edb]"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      required
                      value={cpf}
                      onChange={(e) => setCpf(e.target.value)}
                      placeholder="CPF"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono outline-none focus:border-[#b15edb]"
                    />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="WhatsApp (opcional)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm outline-none focus:border-[#b15edb]"
                    />
                  </div>
                </div>

                {/* Dados do Cartão (se Cartão) */}
                {method === "CREDIT_CARD" && (
                  <div className="space-y-2.5 pt-2 border-t border-zinc-200">
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Número do cartão"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono outline-none focus:border-[#b15edb]"
                    />
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Nome impresso no cartão"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm outline-none focus:border-[#b15edb]"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/AA"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono outline-none focus:border-[#b15edb]"
                      />
                      <input
                        type="text"
                        required
                        value={cardCcv}
                        onChange={(e) => setCardCcv(e.target.value)}
                        placeholder="CVV"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono outline-none focus:border-[#b15edb]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#b15edb] to-[#ebcb7f] text-[#0A0A0C] text-xs font-black uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Gerando no Asaas...
                    </>
                  ) : method === "PIX" ? (
                    `Gerar Pix ${fmtTotal}`
                  ) : (
                    `Assinar no Cartão • ${fmtTotal}`
                  )}
                </button>

                <p className="text-[10.5px] text-center text-zinc-500 flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Processamento direto na conta Asaas • Cancele quando quiser
                </p>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
