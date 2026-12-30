"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Shield,
  TrendingUp,
  Coins,
  Users,
  Percent,
  CheckCircle2,
  XCircle,
  BookOpen,
  Megaphone,
  ArrowLeft,
  Mail,
  Send,
  KeyRound,
  Bot,
  BellRing,
  X,
} from "lucide-react";
import { ContentAgentAdminPanel } from "@/components/ContentAgentAdminPanel";
import { ThemeAlertAdminPanel } from "@/components/ThemeAlertAdminPanel";
import { AdminPayoutReservePanel } from "@/components/AdminPayoutReservePanel";
import { AdminOAuthVaultPanel } from "@/components/AdminOAuthVaultPanel";
import { AdminSafetyModerationPanel } from "@/components/AdminSafetyModerationPanel";
import { COMMERCIAL_PLANS } from "@moova/shared-types";
import {
  updateOrgFeesAction,
  approveOrganizationAction,
  createEditorialGuideAction,
} from "@/app/actions/admin-partner-actions";
import {
  saveEmailConnectorAction,
  testEmailDispatchAction,
} from "@/app/actions/email-connector-actions";
import type { EmailProviderType } from "@/lib/email-service";
import { EmailHygienePanel } from "@/components/EmailHygienePanel";
import { LanguageSwitcherPill } from "@/components/LanguageSwitcherPill";
import {
  ADMIN_I18N,
  useMoovaLang,
  type StoredTranslationsMap,
} from "@/lib/i18n";

interface PartnerRow {
  id: string;
  tradeName: string;
  type: string;
  cnpj: string;
  customFeePercent: number;
  payoutDelayDays: number;
  allowAnticipation: boolean;
  showInFooter: boolean;
  status: "ACTIVE" | "PENDING_APPROVAL" | "REJECTED";
}

const INITIAL_PARTNERS: PartnerRow[] = [
  {
    id: "org-bsb-pulse",
    tradeName: "BSB Pulse Entretenimento",
    type: "PRODUCER",
    cnpj: "12.345.678/0001-90",
    customFeePercent: 10,
    payoutDelayDays: 2,
    allowAnticipation: true,
    showInFooter: true,
    status: "ACTIVE",
  },
  {
    id: "org-capital-gastro",
    tradeName: "Grupo Capital Gastronomia & Cultura",
    type: "BOTH",
    cnpj: "98.765.432/0001-10",
    customFeePercent: 8.5,
    payoutDelayDays: 3,
    allowAnticipation: false,
    showInFooter: true,
    status: "ACTIVE",
  },
  {
    id: "org-pending-1",
    tradeName: "Festival Cerrado Indie & Craft Beer",
    type: "PRODUCER",
    cnpj: "44.111.222/0001-55",
    customFeePercent: 10,
    payoutDelayDays: 2,
    allowAnticipation: false,
    showInFooter: false,
    status: "PENDING_APPROVAL",
  },
];

export function AdminDashboardClient() {
  const lang = useMoovaLang();
  const at = ADMIN_I18N[lang];
  const [tab, setTab] = useState<"OVERVIEW" | "FEES" | "PARTNERS" | "CMS" | "EMAIL" | "OAUTH_VPS" | "SAFETY" | "CONTENT_AGENT" | "AI_ALERTS">("OVERVIEW");
  const [partners, setPartners] = useState<PartnerRow[]>(INITIAL_PARTNERS);
  const [guideTitle, setGuideTitle] = useState("");
  const [guideSummary, setGuideSummary] = useState("");
  const [lastGuideTranslations, setLastGuideTranslations] =
    useState<StoredTranslationsMap | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Estado do Conector de E-mail & API (Aurion Mail / Resend / Mailgun / SMTP)
  const [emailProvider, setEmailProvider] = useState<EmailProviderType>("AURION_MAIL");
  const [emailApiUrl, setEmailApiUrl] = useState("http://localhost:3005/api/v1/send");
  const [emailApiKey, setEmailApiKey] = useState("");
  const [emailFromName, setEmailFromName] = useState("MOOVA Tickets");
  const [emailFromAddress, setEmailFromAddress] = useState("no-reply@moovatickets.com.br");
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [testRecipient, setTestRecipient] = useState("ana.clara@moova.app");
  const [emailTriggers, setEmailTriggers] = useState({
    orderConfirmation: true,
    ticketTransfer: true,
    passwordReset: true,
    venueReservation: true,
    moovaPassWelcome: true,
  });
  const [dispatchLogs, setDispatchLogs] = useState<
    { id: string; to: string; provider: string; status: string; detail: string }[]
  >([]);

  function handleSaveEmailConnector(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveEmailConnectorAction({
        provider: emailProvider,
        apiUrl: emailApiUrl,
        apiKey: emailApiKey,
        fromName: emailFromName,
        fromEmail: emailFromAddress,
        smtpHost: smtpHost || undefined,
        smtpPort: smtpPort ? Number(smtpPort) : undefined,
        smtpUser: smtpUser || undefined,
        smtpPassword: smtpPassword || undefined,
      });
      setToast(res.message);
    });
  }

  function handleTestEmailDispatch() {
    if (!testRecipient.trim()) return;
    startTransition(async () => {
      const res = await testEmailDispatchAction(testRecipient, {
        provider: emailProvider,
        apiUrl: emailApiUrl,
        apiKey: emailApiKey,
        fromName: emailFromName,
        fromEmail: emailFromAddress,
        smtpHost: smtpHost || undefined,
        smtpPort: smtpPort ? Number(smtpPort) : undefined,
        smtpUser: smtpUser || undefined,
        smtpPassword: smtpPassword || undefined,
      });
      setDispatchLogs((prev) => [
        {
          id: res.messageId ?? `log_${Date.now()}`,
          to: testRecipient,
          provider: res.provider,
          status: res.status,
          detail: res.detail,
        },
        ...prev,
      ]);
      setToast(res.detail);
    });
  }

  function handleSaveFee(p: PartnerRow) {
    startTransition(async () => {
      await updateOrgFeesAction(
        p.id,
        p.customFeePercent,
        p.payoutDelayDays,
        p.allowAnticipation
      );
      setToast(`Taxa de ${p.tradeName} atualizada para ${p.customFeePercent}%!`);
    });
  }

  function handleApproval(orgId: string, status: "ACTIVE" | "REJECTED") {
    setPartners((prev) =>
      prev.map((p) => (p.id === orgId ? { ...p, status } : p))
    );
    startTransition(async () => {
      await approveOrganizationAction(orgId, status);
      setToast(
        status === "ACTIVE"
          ? "Parceiro aprovado e liberado para publicar!"
          : "Cadastro recusado."
      );
    });
  }

  function handlePublishGuide(e: React.FormEvent) {
    e.preventDefault();
    if (!guideTitle.trim()) return;
    startTransition(async () => {
      const res = await createEditorialGuideAction(guideTitle, guideSummary);
      setLastGuideTranslations(res.translationsJson);
      setToast(at.cms.autoTranslatedToast(res.slug));
      setGuideTitle("");
      setGuideSummary("");
    });
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#FAFAFC] pb-20">
      <header className="sticky top-0 z-40 h-14 bg-[#111114] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-zinc-400 hover:text-white inline-flex items-center gap-1.5 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> {at.backToPortal}
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-amber-400 uppercase">
            <Shield className="w-4 h-4" /> {at.controlTowerBadge}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black text-emerald-300">
            {at.autoTranslateActiveBadge}
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <LanguageSwitcherPill isDark />
          <Link
            href="/parceiro"
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 font-semibold"
          >
            {lang === "en"
              ? "Partner View"
              : lang === "es"
                ? "Vista Socio"
                : "Visão Parceiro"}
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {toast && (
          <div className="rounded-xl bg-lime-400/15 border border-lime-400/30 px-4 py-3 text-xs text-lime-200 flex items-center justify-between">
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="font-bold cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
        )}

        {/* Abas da Torre de Controle */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {(
            [
              { id: "OVERVIEW", label: at.tabs.OVERVIEW, icon: TrendingUp },
              { id: "FEES", label: at.tabs.FEES, icon: Percent },
              { id: "PARTNERS", label: at.tabs.PARTNERS, icon: Users },
              { id: "CMS", label: at.tabs.CMS, icon: BookOpen },
              { id: "CONTENT_AGENT", label: at.tabs.CONTENT_AGENT, icon: Bot },
              { id: "AI_ALERTS", label: at.tabs.AI_ALERTS, icon: BellRing },
              { id: "EMAIL", label: at.tabs.EMAIL, icon: Mail },
              { id: "OAUTH_VPS", label: at.tabs.OAUTH_VPS, icon: KeyRound },
              { id: "SAFETY", label: at.tabs.SAFETY, icon: Shield },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  tab === item.id
                    ? "bg-white text-[#0A0A0C]"
                    : "bg-white/5 text-zinc-400 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === "OVERVIEW" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: at.kpis.gmv30d, value: "R$ 412.800,00", sub: "+28% vs mês anterior" },
                { label: at.kpis.netPlatformRevenue, value: "R$ 49.420,00", sub: "Taxas + Pass + Ads" },
                { label: at.kpis.moovsIssued, value: "R$ 8.940,00", sub: "Expira em até 30 dias" },
                { label: at.kpis.activePasses, value: "642 VIPs", sub: "MRR R$ 21.840/mês" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-2"
                >
                  <p className="text-xs text-zinc-400">{kpi.label}</p>
                  <p className="text-2xl font-black text-white">{kpi.value}</p>
                  <p className="text-[11px] text-lime-300 font-semibold">{kpi.sub}</p>
                </div>
              ))}
            </div>

            {/* Vendas por Região de Brasília */}
            <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                Vendas por Região — Brasília-DF
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {[
                  { region: "Setor de Clubes / Lago Sul", pct: "41%", gmv: "R$ 169.248" },
                  { region: "Asa Sul (405 / 409 Sul)", pct: "27%", gmv: "R$ 111.456" },
                  { region: "Asa Norte & SHN", pct: "19%", gmv: "R$ 78.432" },
                  { region: "Sudoeste & Águas Claras", pct: "13%", gmv: "R$ 53.664" },
                ].map((r) => (
                  <div key={r.region} className="rounded-xl bg-[#0A0A0C] border border-white/5 p-4">
                    <p className="font-bold text-white">{r.region}</p>
                    <p className="text-lg font-black text-violet-400 mt-1">{r.pct}</p>
                    <p className="text-[11px] text-zinc-400">{r.gmv}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "FEES" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {COMMERCIAL_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-2"
                >
                  <p className="text-xs font-black text-violet-300">{plan.name}</p>
                  <p className="text-2xl font-black">
                    {plan.feePercentMin}%–{plan.feePercentMax}%
                  </p>
                  <p className="text-[11px] text-zinc-400">{plan.description}</p>
                </div>
              ))}
            </div>

            <AdminPayoutReservePanel onSaved={(msg) => setToast(msg)} />

            <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold">Customização Individual por Parceiro</h2>
              <div className="space-y-3">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl bg-[#0A0A0C] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm">{p.tradeName}</p>
                      <p className="text-zinc-400">{p.cnpj} • {p.type}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPartners((prev) =>
                            prev.map((row) =>
                              row.id === p.id
                                ? { ...row, showInFooter: !row.showInFooter }
                                : row
                            )
                          );
                          setToast(
                            `Tag "Exibir no Rodapé" ${
                              !p.showInFooter ? "ativada" : "removida"
                            } para ${p.tradeName}!`
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          p.showInFooter
                            ? "bg-violet-600/20 border-violet-500 text-violet-300"
                            : "bg-white/5 border-white/10 text-zinc-400"
                        }`}
                      >
                        {p.showInFooter ? "No Rodapé" : "+ Tag Rodapé"}
                      </button>

                      <label className="flex items-center gap-1.5">
                        <span className="text-zinc-400">Taxa %:</span>
                        <input
                          type="number"
                          step="0.5"
                          value={p.customFeePercent}
                          onChange={(e) =>
                            setPartners((prev) =>
                              prev.map((row) =>
                                row.id === p.id
                                  ? { ...row, customFeePercent: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                          className="w-16 px-2 py-1 rounded bg-[#141418] border border-white/15 text-white font-bold"
                        />
                      </label>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSaveFee(p)}
                        className="px-3.5 py-1.5 rounded-lg bg-lime-400 text-zinc-950 font-black cursor-pointer"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "PARTNERS" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold">Fila de Aprovação & Onboarding</h2>
            {partners.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-[#141418] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-base">{p.tradeName}</p>
                  <p className="text-xs text-zinc-400">
                    CNPJ {p.cnpj} • Taxa proposta: {p.customFeePercent}% • Status: <strong className="text-white">{p.status}</strong>
                  </p>
                </div>
                {p.status === "PENDING_APPROVAL" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleApproval(p.id, "ACTIVE")}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-black cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Aprovar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproval(p.id, "REJECTED")}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" /> Recusar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "CMS" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handlePublishGuide}
              className="rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-4"
            >
              <h2 className="text-base font-bold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                {at.cms.publishGuideTitle}
              </h2>
              <p className="text-xs text-zinc-400">{at.cms.publishGuideSub}</p>
              <input
                type="text"
                value={guideTitle}
                onChange={(e) => setGuideTitle(e.target.value)}
                placeholder={at.cms.guideTitlePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
              />
              <textarea
                rows={3}
                value={guideSummary}
                onChange={(e) => setGuideSummary(e.target.value)}
                placeholder={at.cms.guideSummaryPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
              />
              <button
                type="submit"
                disabled={isPending}
                className="px-5 py-2.5 rounded-lg bg-white text-zinc-950 font-black text-xs cursor-pointer"
              >
                {isPending ? at.cms.publishingBtn : at.cms.publishBtn}
              </button>

              {lastGuideTranslations && (
                <div
                  data-no-i18n="true"
                  className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs space-y-1.5"
                >
                  <p className="font-black text-emerald-300">
                    🇺🇸 EN: {lastGuideTranslations.en?.title}
                  </p>
                  <p className="font-black text-amber-300">
                    🇪🇸 ES: {lastGuideTranslations.es?.title}
                  </p>
                </div>
              )}
            </form>

            <div className="rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-400" />
                Mídia B2B & Banners Patrocinados (Ads)
              </h2>
              <div className="space-y-3 text-xs">
                {[
                  { slot: "Hero Banner Principal (Home)", price: "R$ 800/semana", status: "Ocupado • ECLIPSE" },
                  { slot: "Destaque Guia Gastronômico", price: "R$ 350/semana", status: "Ocupado • Casa Cerrado" },
                  { slot: "Card Patrocinado • Cidades", price: "R$ 150/semana", status: "Disponível" },
                ].map((ad) => (
                  <div
                    key={ad.slot}
                    className="rounded-xl bg-[#0A0A0C] border border-white/5 p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-white">{ad.slot}</p>
                      <p className="text-zinc-400">{ad.status}</p>
                    </div>
                    <span className="font-black text-lime-300">{ad.price}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "EMAIL" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Formulário do Conector */}
            <form
              onSubmit={handleSaveEmailConnector}
              className="lg:col-span-7 rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-violet-400" />
                    Conector de E-mail Transacional & API
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Conecte o MOOVA ao Aurion Co. Mail (BullMQ), Resend, Mailgun ou servidor SMTP próprio.
                  </p>
                </div>
              </div>

              {/* Provedor */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: "AURION_MAIL", label: "Aurion Mail" },
                    { id: "RESEND", label: "Resend" },
                    { id: "MAILGUN", label: "Mailgun" },
                    { id: "SMTP", label: "SMTP Próprio" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setEmailProvider(p.id)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                      emailProvider === p.id
                        ? "bg-violet-600/20 border-violet-500 text-violet-200"
                        : "bg-[#0A0A0C] border-white/10 text-zinc-400"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3 text-xs">
                {emailProvider !== "SMTP" ? (
                  <>
                    <div className="space-y-1">
                      <label className="font-semibold text-zinc-400">
                        Endpoint da API ({emailProvider})
                      </label>
                      <input
                        type="url"
                        value={emailApiUrl}
                        onChange={(e) => setEmailApiUrl(e.target.value)}
                        placeholder="https://mail.aurionco.com.br/api/v1/send"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-zinc-400">
                        API Key / Senha de Autenticação
                      </label>
                      <input
                        type="password"
                        value={emailApiKey}
                        onChange={(e) => setEmailApiKey(e.target.value)}
                        placeholder="Cole a API Key gerada no Aurion Mail ou senha"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={smtpHost}
                      onChange={(e) => setSmtpHost(e.target.value)}
                      placeholder="SMTP Host (ex: smtp.aurionco.com.br)"
                      className="px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                    <input
                      type="number"
                      value={smtpPort}
                      onChange={(e) => setSmtpPort(e.target.value)}
                      placeholder="Porta (587 / 465)"
                      className="px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                    <input
                      type="text"
                      value={smtpUser}
                      onChange={(e) => setSmtpUser(e.target.value)}
                      placeholder="Usuário SMTP"
                      className="px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                    <input
                      type="password"
                      value={smtpPassword}
                      onChange={(e) => setSmtpPassword(e.target.value)}
                      placeholder="Senha SMTP"
                      className="px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-400">
                      Nome do Remetente
                    </label>
                    <input
                      type="text"
                      value={emailFromName}
                      onChange={(e) => setEmailFromName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-400">
                      E-mail Remetente (From)
                    </label>
                    <input
                      type="email"
                      value={emailFromAddress}
                      onChange={(e) => setEmailFromAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </div>

              {/* Gatilhos Transacionais Automáticos */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <p className="text-xs font-bold text-zinc-300">
                  Gatilhos Automáticos do MOOVA
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(
                    [
                      { key: "orderConfirmation", label: "Confirmação de Ingresso & Pix" },
                      { key: "ticketTransfer", label: "Transferência de Ingresso" },
                      { key: "passwordReset", label: "Recuperação de Senha" },
                      { key: "venueReservation", label: "Reserva de Restaurante" },
                      { key: "moovaPassWelcome", label: "Boas-vindas Moova Pass" },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 rounded-lg bg-[#0A0A0C] border border-white/5 px-3 py-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={emailTriggers[item.key]}
                        onChange={(e) =>
                          setEmailTriggers((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="accent-lime-400"
                      />
                      <span className="text-zinc-300">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-black text-xs cursor-pointer transition-colors"
              >
                Salvar Conector de E-mail
              </button>
            </form>

            {/* Painel de Teste de Disparo & Logs */}
            <div className="lg:col-span-5 rounded-2xl bg-[#141418] border border-white/10 p-6 space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <Send className="w-4 h-4 text-lime-400" />
                  Testar Disparo API
                </h2>
                <p className="text-xs text-zinc-400">
                  Envie um e-mail transacional de teste agora para validar a conexão com o Aurion Mail (BullMQ) ou provedor selecionado.
                </p>

                <div className="flex gap-2">
                  <input
                    type="email"
                    value={testRecipient}
                    onChange={(e) => setTestRecipient(e.target.value)}
                    placeholder="destinatario@email.com"
                    className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleTestEmailDispatch}
                    className="px-4 py-2.5 rounded-lg bg-lime-400 hover:bg-lime-300 text-zinc-950 font-black text-xs cursor-pointer shrink-0"
                  >
                    Disparar
                  </button>
                </div>

                {/* Logs Recentes */}
                <div className="space-y-2 pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Logs de Teste ({dispatchLogs.length})
                  </p>
                  {dispatchLogs.length === 0 ? (
                    <p className="text-xs text-zinc-500 rounded-xl bg-[#0A0A0C] border border-white/5 p-4 text-center">
                      Nenhum disparo de teste realizado ainda.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {dispatchLogs.map((log) => (
                        <div
                          key={log.id}
                          className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white truncate">
                              {log.to}
                            </span>
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                log.status === "ERROR"
                                  ? "bg-red-500/20 text-red-300"
                                  : "bg-lime-400/20 text-lime-300"
                              }`}
                            >
                              {log.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400">{log.detail}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Higienizador, Auto-Correção de Provedores & Exportação Separada */}
            <EmailHygienePanel />
          </div>
        )}

        {tab === "OAUTH_VPS" && <AdminOAuthVaultPanel />}
        {tab === "SAFETY" && <AdminSafetyModerationPanel />}
        {tab === "CONTENT_AGENT" && <ContentAgentAdminPanel />}
        {tab === "AI_ALERTS" && <ThemeAlertAdminPanel />}
      </main>
    </div>
  );
}
