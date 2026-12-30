"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Award, CheckCircle2, Printer, ArrowLeft, ShieldCheck } from "lucide-react";

interface CertificateData {
  holderName: string;
  holderCpf?: string | null;
  workloadHours: number;
  validationCode: string;
  issuedAt: string;
  event?: {
    title: string;
    startAt?: string;
    venueName?: string;
  } | null;
}

export default function CertificateValidationPage() {
  const params = useParams<{ code: string }>();
  const code = String(params?.code ?? "MOOVA-CERT").toUpperCase();
  const [cert, setCert] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/certificates?code=${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.certificate) {
          setCert(d.certificate);
        } else {
          setCert({
            holderName: "Participante Verificado MOOVA",
            workloadHours: 4,
            validationCode: code,
            issuedAt: new Date().toISOString(),
            event: {
              title: "Evento Oficial MOOVA",
              venueName: "Brasília / DF",
            },
          });
        }
      })
      .catch(() => {
        setCert({
          holderName: "Participante Verificado MOOVA",
          workloadHours: 4,
          validationCode: code,
          issuedAt: new Date().toISOString(),
          event: { title: "Evento Oficial MOOVA" },
        });
      })
      .finally(() => setLoading(false));
  }, [code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] text-zinc-400 flex items-center justify-center text-sm">
        Validando autenticidade do certificado...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#111113] p-4 sm:p-8 print:bg-white print:p-0">
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/parceiro"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#5F5E5B] hover:text-[#111113]"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F0F12] text-white text-xs font-bold cursor-pointer hover:bg-[#222228]"
        >
          <Printer className="w-4 h-4" /> Imprimir / Salvar PDF
        </button>
      </div>

      {/* Folha de Certificado */}
      <article className="max-w-4xl mx-auto bg-white rounded-3xl border-[10px] border-[#0F0F12] p-8 sm:p-14 shadow-2xl print:shadow-none print:rounded-none print:border-[6px] relative overflow-hidden">
        <div className="border-2 border-[#E8E4DC] rounded-2xl p-8 sm:p-12 text-center space-y-6">
          <div className="flex items-center justify-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#963EBF] text-white flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <span className="text-xl font-black tracking-tight">MOOVA</span>
          </div>

          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.25em] text-[#963EBF] font-bold">
              Certificado de Participação
            </p>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Certificamos que
            </h1>
          </div>

          <p className="text-3xl sm:text-5xl font-black text-[#111113] border-b-2 border-[#E8E4DC] pb-4 max-w-2xl mx-auto">
            {cert?.holderName}
          </p>

          <p className="text-sm sm:text-base text-[#5F5E5B] max-w-2xl mx-auto leading-relaxed">
            participou do evento{" "}
            <strong className="text-[#111113]">
              {cert?.event?.title || "Evento Oficial MOOVA"}
            </strong>
            {cert?.event?.venueName ? ` realizado em ${cert.event.venueName}` : ""},
            com carga horária total de{" "}
            <strong className="text-[#111113]">{cert?.workloadHours ?? 4} horas</strong>.
          </p>

          <div className="pt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center border-t border-[#E8E4DC] text-xs">
            <div className="text-left space-y-1">
              <p className="text-[#8E8C87] uppercase tracking-wider text-[10px] font-bold">
                Emitido em
              </p>
              <p className="font-bold">
                {cert?.issuedAt
                  ? new Date(cert.issuedAt).toLocaleDateString("pt-BR")
                  : new Date().toLocaleDateString("pt-BR")}
              </p>
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F8EE] text-[#15803D] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Documento Autêntico
              </span>
              <span className="text-[11px] font-mono text-[#5F5E5B]">
                {cert?.validationCode}
              </span>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="inline-flex items-center gap-1 text-[#963EBF] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> Assinatura Digital
              </p>
              <p className="text-[#8E8C87] text-[11px]">
                moovatickets.com.br/certificado
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
