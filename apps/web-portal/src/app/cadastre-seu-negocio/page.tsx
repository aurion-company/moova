"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Globe,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  PILLAR_META,
  loadContentAgentState,
  saveContentAgentState,
  type CityGuidePillar,
  type DiscoveredCityPlace,
} from "@/lib/content-agent-store";
import { RestaurantScheduleIntegrationPanel } from "@/components/RestaurantScheduleIntegrationPanel";

function formatCnpj(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CadastreSeuNegocioPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Dados por CNPJ
  const [cnpj, setCnpj] = useState("");
  const [lookingUpCnpj, setLookingUpCnpj] = useState(false);
  const [cnpjFeedback, setCnpjFeedback] = useState<string | null>(null);
  const [legalName, setLegalName] = useState("");
  const [tradeName, setTradeName] = useState("");
  const [pillar, setPillar] = useState<CityGuidePillar>("GASTRONOMIA");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [website, setWebsite] = useState("");
  const [address, setAddress] = useState("");
  const [cep, setCep] = useState("");
  const [city, setCity] = useState("Brasília - DF");

  // Confirmação de E-mail + Assinatura de Reservas
  const [sendingCode, setSendingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [expectedCode, setExpectedCode] = useState<string | null>(null);
  const [enteredCode, setEnteredCode] = useState("");
  const [emailConfirmed, setEmailConfirmed] = useState(false);
  const [enableReservationsSubscription, setEnableReservationsSubscription] =
    useState(true);
  const [reservationDepositReais, setReservationDepositReais] = useState("30");

  // Conclusão e Disparo nos Contatos
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resultData, setResultData] = useState<{
    slug: string;
    emailProvider: string;
    whatsappUrl: string | null;
  } | null>(null);

  async function handleLookupCnpj() {
    const digits = cnpj.replace(/\D/g, "");
    if (digits.length !== 14) {
      setCnpjFeedback("Digite os 14 dígitos do CNPJ para consultar.");
      return;
    }

    setLookingUpCnpj(true);
    setCnpjFeedback(null);
    try {
      const res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digits}`);
      if (!res.ok) {
        setCnpjFeedback(
          "CNPJ não encontrado automaticamente — preencha os dados manualmente abaixo."
        );
        return;
      }
      const data = (await res.json()) as {
        razao_social?: string;
        nome_fantasia?: string;
        logradouro?: string;
        numero?: string;
        bairro?: string;
        municipio?: string;
        uf?: string;
        cep?: string;
        ddd_telefone_1?: string;
        email?: string;
      };

      if (data.razao_social) setLegalName(data.razao_social);
      if (data.nome_fantasia || data.razao_social) {
        setTradeName(data.nome_fantasia || data.razao_social || "");
      }
      const fullAddr = [
        data.logradouro,
        data.numero ? `, ${data.numero}` : "",
        data.bairro ? ` — ${data.bairro}` : "",
      ]
        .join("")
        .trim();
      if (fullAddr) setAddress(fullAddr);
      if (data.cep) setCep(data.cep);
      if (data.municipio && data.uf) setCity(`${data.municipio} - ${data.uf}`);
      if (data.ddd_telefone_1) {
        setPhone(data.ddd_telefone_1);
        setWhatsapp(data.ddd_telefone_1);
      }
      if (data.email && !email) setEmail(data.email.toLowerCase());

      setCnpjFeedback("Dados preenchidos automaticamente via Receita Federal / BrasilAPI!");
    } catch {
      setCnpjFeedback("Consulta externa indisponível — preencha os dados abaixo.");
    } finally {
      setLookingUpCnpj(false);
    }
  }

  async function handleSendEmailCode() {
    setErrorMsg(null);
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Informe um e-mail válido para receber o código.");
      return;
    }

    setSendingCode(true);
    try {
      const res = await fetch("/api/business-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SEND_CODE",
          cnpj,
          tradeName,
          email,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        devCode?: string;
        error?: string;
      };
      if (!json.ok) {
        setErrorMsg(json.error || "Não foi possível enviar o código.");
        return;
      }
      setExpectedCode(json.devCode ?? null);
      setCodeSent(true);
    } catch {
      setErrorMsg("Erro de rede ao enviar o código.");
    } finally {
      setSendingCode(false);
    }
  }

  function handleVerifyCode() {
    setErrorMsg(null);
    if (!enteredCode.trim()) {
      setErrorMsg("Digite o código de 6 dígitos enviado para o seu e-mail.");
      return;
    }
    if (expectedCode && enteredCode.trim() !== expectedCode.trim()) {
      setErrorMsg("Código incorreto. Confira o número recebido e tente novamente.");
      return;
    }
    setEmailConfirmed(true);
  }

  async function handleFinalize() {
    setErrorMsg(null);
    if (!emailConfirmed) {
      setErrorMsg("Confirme seu e-mail antes de concluir o cadastro.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/business-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "COMPLETE_REGISTRATION",
          cnpj,
          legalName,
          tradeName,
          pillar,
          email,
          phone,
          whatsapp,
          instagram,
          website,
          address,
          city,
          enableReservationsSubscription,
          reservationDepositCents: Math.round(
            Number(reservationDepositReais || "0") * 100
          ),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        slug?: string;
        emailProvider?: string;
        whatsappUrl?: string | null;
        error?: string;
      };
      if (!json.ok) {
        setErrorMsg(json.error || "Erro ao finalizar cadastro.");
        return;
      }

      const finalSlug = json.slug || slugify(tradeName || "negocio-moova");

      // Envia para a fila de aprovação do Admin (Agente de Conteúdo)
      const currentAgent = loadContentAgentState();
      const domain = website
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .split("/")[0];
      const pillarMeta = PILLAR_META[pillar];
      const newPlace: DiscoveredCityPlace = {
        id: `biz-${Date.now()}`,
        slug: finalSlug,
        citySlug: "brasilia",
        citySeoSlug: "brasilia-df",
        cityName: city.split(" - ")[0] || "Brasília",
        pillar,
        name: tradeName || legalName,
        subtitle: enableReservationsSubscription
          ? "Reservas Online Habilitadas • Parceiro CNPJ Verificado"
          : "Parceiro CNPJ Verificado • Guia MOOVA",
        phone: phone || whatsapp,
        whatsapp: whatsapp || phone,
        instagram: instagram || `@${finalSlug.replace(/-/g, "")}`,
        website: website || `moovatickets.com.br/brasilia-df/${pillarMeta.shortSlug}/${finalSlug}`,
        hours: "Consulte horários",
        address: `${address} — ${city}`,
        cep: cep || "70000-000",
        lat: -15.7939,
        lng: -47.8828,
        description: `${tradeName || legalName} (CNPJ ${cnpj}) cadastrado na MOOVA.${
          enableReservationsSubscription
            ? " Módulo de assinatura de reservas na plataforma habilitado."
            : ""
        }`,
        coverImageUrl:
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&auto=format&fit=crop&q=80",
        logoUrl: domain
          ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
          : "",
        gallery: [
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=75",
        ],
        seoTitle: `${tradeName || legalName} — ${pillarMeta.label} em ${city}`,
        seoDescription: `Confira endereço, WhatsApp, reservas e avaliações de ${tradeName || legalName}.`,
        seoKeywords: [tradeName || legalName, pillarMeta.label, city],
        ratingAvg: 5.0,
        ratingCount: 1,
        reviews: [],
        source: "Cadastro Direto por CNPJ",
        discoveredAt: new Date().toISOString(),
        status: "PENDING",
      };
      saveContentAgentState({
        ...currentAgent,
        places: [newPlace, ...currentAgent.places],
      });

      setResultData({
        slug: finalSlug,
        emailProvider: json.emailProvider || "Aurion Mail",
        whatsappUrl: json.whatsappUrl ?? null,
      });
      setStep(3);
    } catch {
      setErrorMsg("Erro de rede ao concluir o cadastro.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Link
              href="/cidades/brasilia"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-zinc-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Guia da Cidade
            </Link>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Cadastre seu negócio na MOOVA
            </h1>
            <p className="text-sm text-zinc-600">
              Cadastro oficial por CNPJ, confirmação de e-mail, ativação de
              reservas na plataforma e envio automático pelos contatos.
            </p>
          </div>
        </div>

        {/* Indicador de Etapas */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 1, title: "1. Dados & CNPJ" },
            { id: 2, title: "2. E-mail & Reservas" },
            { id: 3, title: "3. Gerado & Enviado" },
          ].map((s) => (
            <div
              key={s.id}
              className={`rounded-2xl px-4 py-3 border text-xs font-black text-center transition-colors ${
                step === s.id
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-transparent shadow-md"
                  : step > s.id
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-white border-zinc-200 text-zinc-500"
              }`}
            >
              {s.title}
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
            {errorMsg}
          </div>
        )}

        {/* ETAPA 1: CNPJ + DADOS DO NEGÓCIO */}
        {step === 1 && (
          <div className="rounded-3xl bg-white border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-zinc-700 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-violet-600" />
                CNPJ da Empresa
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={cnpj}
                  onChange={(e) => setCnpj(formatCnpj(e.target.value))}
                  placeholder="00.000.000/0001-00"
                  className="flex-1 px-4 py-3 rounded-xl border border-zinc-300 text-sm font-mono outline-none focus:border-violet-600"
                />
                <button
                  type="button"
                  disabled={lookingUpCnpj}
                  onClick={handleLookupCnpj}
                  className="px-5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  {lookingUpCnpj ? "Consultando CNPJ..." : "Buscar Dados do CNPJ"}
                </button>
              </div>
              {cnpjFeedback && (
                <p className="text-xs font-semibold text-violet-700">
                  {cnpjFeedback}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-zinc-700">Nome Fantasia *</label>
                <input
                  type="text"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  placeholder="Ex: Açougue do Berg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-zinc-700">Razão Social</label>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Razão Social conforme CNPJ"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700">
                  Categoria no Guia da Cidade *
                </label>
                <select
                  value={pillar}
                  onChange={(e) => setPillar(e.target.value as CityGuidePillar)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-white outline-none focus:border-violet-600"
                >
                  <option value="CULTURA">Cultura, Lazer e Bem-estar</option>
                  <option value="GASTRONOMIA">Gastronomia</option>
                  <option value="HOSPEDAGEM">Hospedagem</option>
                  <option value="TURISMO">Turismo</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700">
                  E-mail Oficial (para confirmação e envio) *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@empresa.com.br"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700">Telefone</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(61) 3333-0000"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700">
                  WhatsApp Comercial *
                </label>
                <div className="relative">
                  <MessageCircle className="w-4 h-4 text-emerald-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="(61) 99999-0000"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700">Instagram</label>
                <div className="relative">
                  <Instagram className="w-4 h-4 text-fuchsia-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@seunegocio"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700">
                  Site (para puxarmos a Logo)
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="www.seunegocio.com.br"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-zinc-700">
                  Endereço Completo
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-rose-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Rua, Quadra, Setor, Número"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-300 outline-none focus:border-violet-600"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  if (!tradeName.trim() || !email.trim()) {
                    setErrorMsg(
                      "Preencha pelo menos o Nome Fantasia e o E-mail Oficial."
                    );
                    return;
                  }
                  setStep(2);
                }}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black text-xs cursor-pointer shadow-lg shadow-violet-500/20"
              >
                Continuar para Confirmação &amp; Reservas →
              </button>
            </div>
          </div>
        )}

        {/* ETAPA 2: CONFIRMAÇÃO DE E-MAIL + ASSINATURA DE RESERVAS */}
        {step === 2 && (
          <div className="rounded-3xl bg-white border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
            {/* Confirmação de E-mail */}
            <div className="rounded-2xl bg-zinc-50 border border-zinc-200 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-black flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-violet-600" />
                    Confirmação de E-mail Corporativo
                  </h2>
                  <p className="text-xs text-zinc-600 mt-0.5">
                    Enviaremos um código de 6 dígitos para{" "}
                    <strong>{email}</strong> para validar sua propriedade sobre o
                    CNPJ.
                  </p>
                </div>
                {emailConfirmed && (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirmado
                  </span>
                )}
              </div>

              {!emailConfirmed && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      disabled={sendingCode}
                      onClick={handleSendEmailCode}
                      className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {sendingCode
                        ? "Enviando código..."
                        : codeSent
                          ? "Reenviar código"
                          : "Enviar código de confirmação"}
                    </button>
                  </div>

                  {codeSent && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <input
                        type="text"
                        maxLength={6}
                        value={enteredCode}
                        onChange={(e) => setEnteredCode(e.target.value)}
                        placeholder="Digite os 6 dígitos"
                        className="px-4 py-2.5 rounded-xl border border-zinc-300 text-sm font-mono tracking-widest w-48 outline-none focus:border-violet-600"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyCode}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
                      >
                        Validar Código
                      </button>
                      {expectedCode && (
                        <span className="text-[11px] text-zinc-500">
                          (Prévia em dev: <strong>{expectedCode}</strong>)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Opção de Habilitar Assinatura de Reservas na Plataforma */}
            <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/50 p-5 space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableReservationsSubscription}
                  onChange={(e) =>
                    setEnableReservationsSubscription(e.target.checked)
                  }
                  className="mt-1 w-5 h-5 accent-violet-600"
                />
                <div className="space-y-1">
                  <span className="text-sm font-black text-zinc-950 flex items-center gap-2">
                    <CalendarCheck className="w-4 h-4 text-violet-600" />
                    Habilitar Assinatura de Reservas direto na Plataforma MOOVA
                  </span>
                  <p className="text-xs text-zinc-600">
                    Permite receber reservas de mesas/vagas direto pela página do
                    seu negócio com sinal antecipado via Pix/Cartão, controle
                    anti no-show e abatimento em Moovs.
                  </p>
                </div>
              </label>

              {enableReservationsSubscription && (
                <div className="space-y-4 pt-2">
                  <div className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-zinc-700">
                        Sinal Antecipado por Reserva (R$)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={reservationDepositReais}
                        onChange={(e) => setReservationDepositReais(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 bg-white outline-none focus:border-violet-600"
                      />
                    </div>
                    <div className="rounded-xl bg-white border border-violet-200 p-3 flex items-center gap-2 text-[11px] text-violet-900 font-semibold">
                      <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
                      Ao concluir, geramos e enviamos a confirmação e o link de
                      ativação pelos seus contatos cadastrados.
                    </div>
                  </div>

                  {/* Horários exatos de turnos + Integração com APIs externas (GetIn, Tagme, TheFork, Webhook) */}
                  <RestaurantScheduleIntegrationPanel
                    venueSlug={slugify(tradeName || "restaurante-moova")}
                    compact
                    onChange={(cfg) => {
                      setReservationDepositReais(
                        String(Math.round(cfg.depositPerPersonCents / 100))
                      );
                    }}
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-700 cursor-pointer"
              >
                ← Voltar
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalize}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 disabled:opacity-50 text-white font-black text-xs cursor-pointer shadow-lg shadow-violet-500/20"
              >
                {submitting
                  ? "Gerando e enviando..."
                  : "Concluir Cadastro & Enviar nos Contatos →"}
              </button>
            </div>
          </div>
        )}

        {/* ETAPA 3: GERADO E ENVIADO PELOS CONTATOS */}
        {step === 3 && resultData && (
          <div className="rounded-3xl bg-white border border-emerald-200 p-6 sm:p-8 shadow-sm space-y-5 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-black">
                Cadastro gerado e enviado com sucesso!
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 max-w-lg mx-auto">
                Os dados de <strong>{tradeName}</strong> (CNPJ {cnpj}) foram
                enviados para o e-mail <strong>{email}</strong> (via{" "}
                {resultData.emailProvider}) e enviados para a fila de publicação.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {resultData.whatsappUrl && (
                <a
                  href={resultData.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar confirmação no WhatsApp ({whatsapp})
                </a>
              )}
              <Link
                href="/parceiro"
                className="px-5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-black"
              >
                Acessar Painel do Parceiro
              </Link>
              <Link
                href="/cidades/brasilia"
                className="px-5 py-3 rounded-xl border border-zinc-300 text-xs font-bold text-zinc-700 hover:border-zinc-500"
              >
                Ver Guia da Cidade
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
