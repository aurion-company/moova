"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BarChart3,
  Cake,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
  ShoppingCart,Star,
  Users,
  Bell,
  Plus,
} from "lucide-react";

type SubTab = "CRM" | "WAITLIST" | "CERTIFICATES" | "NPS";

interface AbandonedCartRow {
  id: string;
  eventId: string;
  customerName?: string | null;
  email: string;
  phone?: string | null;
  totalCents: number;
  currency: string;
  status: string;
  recoveryToken: string;
  createdAt: string;
}

interface WaitlistRow {
  id: string;
  eventId: string;
  tierId?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  quantity: number;
  notifiedAt?: string | null;
  createdAt: string;
  tier?: { id: string; name: string } | null;
}

interface SurveyResponseRow {
  id: string;
  eventId: string;
  respondentName?: string | null;
  npsScore: number;
  comment?: string | null;
  createdAt: string;
}

interface NpsStats {
  total: number;
  promoters: number;
  passives: number;
  detractors: number;
  nps: number;
  average: number;
}

interface CertificateRow {
  id: string;
  eventId: string;
  holderName: string;
  holderCpf?: string | null;
  workloadHours: number;
  validationCode: string;
  issuedAt: string;
}

const DEMO_BUYERS_CSV = [
  { name: "Ana Clara Souza", email: "ana.clara@email.com", phone: "61991234567", tier: "Pista 2º Lote", status: "Pago", checkin: "Sim" },
  { name: "Lucas Silva", email: "lucas.silva@email.com", phone: "61998765432", tier: "Camarote VIP", status: "Pago", checkin: "Sim" },
  { name: "Mariana Costa", email: "mariana.costa@email.com", phone: "61992223344", tier: "Pista 1º Lote", status: "Pago", checkin: "Pendente" },
  { name: "Pedro Henrique", email: "pedro.h@email.com", phone: "61993334455", tier: "Passaporte 2 Dias", status: "Pago", checkin: "Sim" },
];

export function PartnerGrowthCrmPanel({
  defaultEventId = "eclipse-open-air-bsb",
  defaultEventTitle = "Eclipse Open Air — BSB",
}: {
  defaultEventId?: string;
  defaultEventTitle?: string;
}) {
  const [subTab, setSubTab] = useState<SubTab>("CRM");
  const [toast, setToast] = useState<string | null>(null);

  const [carts, setCarts] = useState<AbandonedCartRow[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistRow[]>([]);
  const [surveys, setSurveys] = useState<SurveyResponseRow[]>([]);
  const [npsStats, setNpsStats] = useState<NpsStats>({
    total: 0,
    promoters: 0,
    passives: 0,
    detractors: 0,
    nps: 0,
    average: 0,
  });
  const [certificates, setCertificates] = useState<CertificateRow[]>([]);

  // Form Certificado
  const [certName, setCertName] = useState("");
  const [certCpf, setCertCpf] = useState("");
  const [certHours, setCertHours] = useState(4);
  const [issuingCert, setIssuingCert] = useState(false);

  // Form NPS
  const [npsName, setNpsName] = useState("");
  const [npsScore, setNpsScore] = useState(10);
  const [npsComment, setNpsComment] = useState("");
  const [savingNps, setSavingNps] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    fetch(`/api/abandoned-carts`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.carts)) setCarts(d.carts);
      })
      .catch(() => {});

    fetch(`/api/waitlist`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.entries)) setWaitlist(d.entries);
      })
      .catch(() => {});

    fetch(`/api/surveys`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok) {
          setSurveys(Array.isArray(d.responses) ? d.responses : []);
          if (d.stats) setNpsStats(d.stats);
        }
      })
      .catch(() => {});

    fetch(`/api/certificates`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && Array.isArray(d.certificates)) setCertificates(d.certificates);
      })
      .catch(() => {});
  }, []);

  function handleExportBuyersCsv() {
    const headers = ["Nome", "E-mail", "Telefone", "Lote/Setor", "Status", "Check-in"];
    const rows = DEMO_BUYERS_CSV.map((b) => [
      `"${b.name}"`,
      b.email,
      b.phone,
      `"${b.tier}"`,
      b.status,
      b.checkin,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moova-compradores-${defaultEventId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Base de compradores exportada em CSV!");
  }

  async function handleRemindCart(cart: AbandonedCartRow) {
    await fetch("/api/abandoned-carts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cart.id, action: "REMIND" }),
    }).catch(() => {});

    setCarts((prev) =>
      prev.map((c) => (c.id === cart.id ? { ...c, status: "REMINDED" } : c))
    );
    notify(`Lembrete registrado para ${cart.email}`);
  }

  async function handleNotifyWaitlist(entry: WaitlistRow) {
    await fetch("/api/waitlist", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entry.id }),
    }).catch(() => {});

    setWaitlist((prev) =>
      prev.map((w) =>
        w.id === entry.id ? { ...w, notifiedAt: new Date().toISOString() } : w
      )
    );
    notify(`${entry.name} marcado como notificado!`);
  }

  async function handleIssueCertificate(e: React.FormEvent) {
    e.preventDefault();
    if (!certName.trim()) return;
    setIssuingCert(true);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: defaultEventId,
          holderName: certName.trim(),
          holderCpf: certCpf.trim() || undefined,
          workloadHours: certHours,
        }),
      });
      const json = await res.json();
      if (json?.ok && json.certificate) {
        setCertificates((prev) => [json.certificate, ...prev]);
        setCertName("");
        setCertCpf("");
        notify(`Certificado ${json.certificate.validationCode} emitido!`);
      }
    } finally {
      setIssuingCert(false);
    }
  }

  async function handleSubmitSurvey(e: React.FormEvent) {
    e.preventDefault();
    setSavingNps(true);
    try {
      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: defaultEventId,
          respondentName: npsName.trim() || "Participante",
          npsScore,
          comment: npsComment.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (json?.ok && json.response) {
        const next = [json.response, ...surveys];
        setSurveys(next);
        const total = next.length;
        const promoters = next.filter((r) => r.npsScore >= 9).length;
        const passives = next.filter((r) => r.npsScore >= 7 && r.npsScore <= 8).length;
        const detractors = next.filter((r) => r.npsScore <= 6).length;
        setNpsStats({
          total,
          promoters,
          passives,
          detractors,
          nps: Math.round(((promoters - detractors) / total) * 100),
          average: Number(
            (next.reduce((a, b) => a + b.npsScore, 0) / total).toFixed(1)
          ),
        });
        setNpsName("");
        setNpsComment("");
        notify("Resposta NPS registrada com sucesso!");
      }
    } finally {
      setSavingNps(false);
    }
  }

  const formatMoney = (cents: number, currency = "BRL") =>
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: ["BRL", "USD", "EUR"].includes(currency) ? currency : "BRL",
    });

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-emerald-500 text-black px-4 py-2.5 text-xs font-black shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-400 uppercase tracking-wider">
            Retenção, Corporativo &amp; Dados
          </span>
          <h1 className="text-xl sm:text-2xl font-black mt-0.5">
            CRM, Lista de Espera, NPS &amp; Certificados
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            O público é seu: recupere carrinhos, reative edições anteriores, colete NPS e emita certificados digitais com QR.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportBuyersCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4 text-lime-300" />
          Exportar Compradores (CSV)
        </button>
      </div>

      {/* Sub-abas */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#141418] border border-white/10">
        {(
          [
            { id: "CRM", label: "CRM & Carrinho", icon: Users },
            { id: "WAITLIST", label: `Lista de Espera (${waitlist.length})`, icon: Bell },
            { id: "CERTIFICATES", label: `Certificados (${certificates.length})`, icon: Award },
            { id: "NPS", label: `Pesquisa NPS (${npsStats.total})`, icon: BarChart3 },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                active
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* SUB-ABA: CRM & CARRINHO ABANDONADO */}
      {subTab === "CRM" && (
        <div className="space-y-6">
          {/* 3 Campanhas Prontas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300">
                  Segmento 1
                </span>
              </div>
              <div>
                <h3 className="font-bold text-sm">Quem foi na última edição</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Dispare pré-venda exclusiva do 1º lote para quem já comprou e validou presença.
                </p>
              </div>
              <div className="flex gap-2 pt-1">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Oi! O 1º lote do ${defaultEventTitle} abriu hoje. Você foi na última edição e fica sabendo antes!`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => notify("Template de e-mail 'Última edição' copiado!")}
                  className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-zinc-200 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                  {carts.length} pendentes
                </span>
              </div>
              <div>
                <h3 className="font-bold text-sm">Quem abandonou o carrinho</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Lembrete automático com link direto para retomar a compra parada no checkout.
                </p>
              </div>
              <button
                type="button"
                onClick={() => notify("Links de recuperação prontos na tabela abaixo!")}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Recuperar carrinhos
              </button>
            </div>

            <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-fuchsia-500/15 text-fuchsia-300 flex items-center justify-center">
                  <Cake className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300">
                  Segmento 3
                </span>
              </div>
              <div>
                <h3 className="font-bold text-sm">Aniversariantes do mês</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Envie cupom de cortesia ou condição especial para grupos de aniversário.
                </p>
              </div>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Parabéns! Neste mês do seu aniversário você tem condição VIP no ${defaultEventTitle}. Use o cupom ANIVER10!`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-bold"
              >
                <MessageCircle className="w-3.5 h-3.5" /> Disparar parabéns
              </a>
            </div>
          </div>

          {/* Lista de Carrinhos Abandonados */}
          <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-amber-300" />
                Carrinhos Abandonados ({carts.length})
              </h3>
              <span className="text-[11px] text-zinc-400">
                Capturados automaticamente ao fechar o CheckoutDrawer
              </span>
            </div>

            {carts.length === 0 ? (
              <div className="rounded-xl bg-black/30 border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                Nenhum carrinho abandonado registrado ainda. Quando um comprador fechar o checkout sem concluir, aparecerá aqui automaticamente.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400">
                      <th className="py-2 pr-4">Cliente</th>
                      <th className="py-2 pr-4">Contato</th>
                      <th className="py-2 pr-4">Valor</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 text-right">Recuperação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {carts.map((cart) => (
                      <tr key={cart.id}>
                        <td className="py-3 pr-4 font-semibold text-white">
                          {cart.customerName || "Comprador"}
                        </td>
                        <td className="py-3 pr-4 text-zinc-300">
                          <div>{cart.email}</div>
                          {cart.phone && (
                            <div className="text-[11px] text-zinc-500">{cart.phone}</div>
                          )}
                        </td>
                        <td className="py-3 pr-4 font-bold text-lime-300">
                          {formatMoney(cart.totalCents, cart.currency)}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                              cart.status === "RECOVERED"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : cart.status === "REMINDED"
                                  ? "bg-blue-500/20 text-blue-300"
                                  : "bg-amber-500/20 text-amber-300"
                            }`}
                          >
                            {cart.status}
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => handleRemindCart(cart)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Lembrar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const url = `${window.location.origin}/eventos/${cart.eventId}?recover=${cart.recoveryToken}`;
                              navigator.clipboard?.writeText(url);
                              notify("Link de retomada copiado!");
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 font-bold cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Link
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-ABA: LISTA DE ESPERA */}
      {subTab === "WAITLIST" && (
        <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-300" />
                Inscritos na Lista de Espera ({waitlist.length})
              </h3>
              <p className="text-xs text-zinc-400">
                Leads capturados automaticamente quando um lote esgota na página do evento.
              </p>
            </div>
          </div>

          {waitlist.length === 0 ? (
            <div className="rounded-xl bg-black/30 border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
              Ninguém na lista de espera ainda. Quando um lote estiver esgotado, o botão &quot;Entrar na Lista de Espera&quot; envia os contatos direto para cá.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400">
                    <th className="py-2 pr-4">Nome</th>
                    <th className="py-2 pr-4">Contato</th>
                    <th className="py-2 pr-4">Lote</th>
                    <th className="py-2 pr-4">Qtd.</th>
                    <th className="py-2 text-right">Status / Aviso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {waitlist.map((w) => (
                    <tr key={w.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{w.name}</td>
                      <td className="py-3 pr-4 text-zinc-300">
                        <div>{w.email}</div>
                        {w.phone && <div className="text-[11px] text-zinc-500">{w.phone}</div>}
                      </td>
                      <td className="py-3 pr-4 text-zinc-300">{w.tier?.name || w.tierId || "Geral"}</td>
                      <td className="py-3 pr-4 font-mono">{w.quantity}x</td>
                      <td className="py-3 text-right">
                        {w.notifiedAt ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Avisado
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleNotifyWaitlist(w)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 font-bold cursor-pointer"
                          >
                            <Send className="w-3 h-3" /> Avisar abertura
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUB-ABA: CERTIFICADOS AUTOMÁTICOS */}
      {subTab === "CERTIFICATES" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleIssueCertificate}
            className="lg:col-span-5 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4 text-xs"
          >
            <div>
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Award className="w-4 h-4 text-lime-300" />
                Emitir Certificado Digital
              </h3>
              <p className="text-zinc-400 mt-0.5">
                Gera certificado imprimível (PDF) com código único de autenticidade.
              </p>
            </div>

            <div>
              <label className="block text-zinc-300 font-semibold mb-1">
                Nome do participante *
              </label>
              <input
                required
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Ex: Juliana Mendes"
                className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-zinc-300 font-semibold mb-1">
                  CPF (opcional)
                </label>
                <input
                  value={certCpf}
                  onChange={(e) => setCertCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">
                  Horas
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={certHours}
                  onChange={(e) => setCertHours(Math.max(1, Number(e.target.value) || 4))}
                  className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={issuingCert}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-black cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              {issuingCert ? "Emitindo..." : "Emitir Certificado"}
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
            <h3 className="font-bold text-sm">
              Certificados Emitidos ({certificates.length})
            </h3>
            {certificates.length === 0 ? (
              <div className="rounded-xl bg-black/30 border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                Emita o primeiro certificado ao lado para gerar o link público de validação e impressão em PDF.
              </div>
            ) : (
              <div className="space-y-2.5">
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">{cert.holderName}</p>
                      <p className="text-[11px] text-zinc-400 font-mono">
                        {cert.validationCode} &bull; {cert.workloadHours}h
                      </p>
                    </div>
                    <Link
                      href={`/certificado/${cert.validationCode}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/35 text-violet-300 font-bold"
                    >
                      Abrir / PDF
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-ABA: PESQUISA PÓS-EVENTO (NPS) */}
      {subTab === "NPS" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
              <p className="text-[11px] text-zinc-400 font-bold uppercase">Score NPS</p>
              <p className="text-3xl font-black text-lime-300 mt-1">{npsStats.nps}</p>
            </div>
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
              <p className="text-[11px] text-zinc-400 font-bold uppercase">Nota Média</p>
              <p className="text-3xl font-black text-white mt-1 flex items-center gap-1.5">
                {npsStats.average}
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              </p>
            </div>
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
              <p className="text-[11px] text-emerald-400 font-bold uppercase">Promotores (9-10)</p>
              <p className="text-3xl font-black text-emerald-300 mt-1">{npsStats.promoters}</p>
            </div>
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-4">
              <p className="text-[11px] text-red-400 font-bold uppercase">Detratores (0-6)</p>
              <p className="text-3xl font-black text-red-300 mt-1">{npsStats.detractors}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <form
              onSubmit={handleSubmitSurvey}
              className="lg:col-span-5 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4 text-xs"
            >
              <h3 className="font-bold text-sm">Registrar Avaliação Pós-Evento</h3>
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Nome</label>
                <input
                  value={npsName}
                  onChange={(e) => setNpsName(e.target.value)}
                  placeholder="Ex: Rafael Lima"
                  className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-zinc-300 font-semibold mb-1.5">
                  Nota (0 a 10): <strong className="text-lime-300">{npsScore}</strong>
                </label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={npsScore}
                  onChange={(e) => setNpsScore(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Comentário</label>
                <textarea
                  rows={3}
                  value={npsComment}
                  onChange={(e) => setNpsComment(e.target.value)}
                  placeholder="O que achou da estrutura, fila e experiência?"
                  className="w-full rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 text-white outline-none resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingNps}
                className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black cursor-pointer"
              >
                {savingNps ? "Salvando..." : "Salvar resposta NPS"}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3">
              <h3 className="font-bold text-sm">Comentários Recebidos ({surveys.length})</h3>
              {surveys.length === 0 ? (
                <div className="rounded-xl bg-black/30 border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                  Nenhuma resposta NPS ainda.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {surveys.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">
                          {r.respondentName || "Anônimo"}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-black text-[11px] ${
                            r.npsScore >= 9
                              ? "bg-emerald-500/20 text-emerald-300"
                              : r.npsScore >= 7
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-red-500/20 text-red-300"
                          }`}
                        >
                          Nota {r.npsScore}/10
                        </span>
                      </div>
                      {r.comment && <p className="text-zinc-300">{r.comment}</p>}
                      <p className="text-[10.5px] text-zinc-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(r.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
