"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Globe,
  Instagram,
  MapPin,
  Phone,
  Play,
  RefreshCw,
  BookOpen,
  Theater,
  Utensils,
  BedDouble,
  Compass,
  XCircle,
  Sparkles,
  Plus,
  EyeOff,
  Ban,
  Trash2,
  X,
} from "lucide-react";
import {
  PILLAR_META,
  getPlaceSeoPath,
  loadContentAgentState,
  saveContentAgentState,
  toCitySeoSlug,
  type AgentItemStatus,
  type CityGuidePillar,
  type ContentAgentState,
  type DiscoveredBlogDraft,
  type DiscoveredCityPlace,
} from "@/lib/content-agent-store";

type AgentCategoryTab = CityGuidePillar | "BLOG";

const CATEGORY_TABS: {
  id: AgentCategoryTab;
  label: string;
  icon: typeof Theater;
}[] = [
  { id: "CULTURA", label: "Cultura, Lazer e Bem-estar", icon: Theater },
  { id: "GASTRONOMIA", label: "Gastronomia", icon: Utensils },
  { id: "HOSPEDAGEM", label: "Hospedagem", icon: BedDouble },
  { id: "TURISMO", label: "Turismo", icon: Compass },
  { id: "BLOG", label: "Blog (Guias Editoriais)", icon: BookOpen },
];

const CITIES = [
  { slug: "brasilia", label: "Brasília - DF" },
  { slug: "sao-paulo", label: "São Paulo - SP" },
  { slug: "rio-de-janeiro", label: "Rio de Janeiro - RJ" },
  { slug: "belo-horizonte", label: "Belo Horizonte - MG" },
  { slug: "goiania", label: "Goiânia - GO" },
  { slug: "curitiba", label: "Curitiba - PR" },
  { slug: "salvador", label: "Salvador - BA" },
];

export function ContentAgentAdminPanel() {
  const [state, setState] = useState<ContentAgentState>(() =>
    loadContentAgentState()
  );
  const [activeCat, setActiveCat] = useState<AgentCategoryTab>("TURISMO");
  const [statusFilter, setStatusFilter] = useState<AgentItemStatus | "ALL">("ALL");
  const [showManualForm, setShowManualForm] = useState(false);
  const [manName, setManName] = useState("");
  const [manCitySlug, setManCitySlug] = useState("brasilia");
  const [manPillar, setManPillar] = useState<CityGuidePillar>("TURISMO");
  const [manAddress, setManAddress] = useState("");
  const [manPhone, setManPhone] = useState("");
  const [manInstagram, setManInstagram] = useState("");
  const [manWebsite, setManWebsite] = useState("");
  const [manCover, setManCover] = useState("");
  const [manDesc, setManDesc] = useState("");
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadContentAgentState();
    setState(loaded);

    // Se agendamento diário (1x/dia) está ativo e já passou mais de 24h, roda automaticamente
    if (loaded.autoDailyEnabled && loaded.lastRunAt) {
      const elapsedMs = Date.now() - new Date(loaded.lastRunAt).getTime();
      if (elapsedMs > 24 * 60 * 60 * 1000) {
        void handleRunAgent(loaded.targetCitySlug, loaded);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateState(next: ContentAgentState) {
    setState(next);
    saveContentAgentState(next);
  }

  async function handleRunAgent(
    citySlugOverride?: string,
    baseState?: ContentAgentState
  ) {
    const current = baseState ?? state;
    const citySlug = citySlugOverride ?? current.targetCitySlug;
    setRunning(true);
    setNotice(null);

    try {
      const res = await fetch("/api/content-agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ citySlug }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        ranAt?: string;
        cityName?: string;
        places?: DiscoveredCityPlace[];
        blogDrafts?: DiscoveredBlogDraft[];
      };

      if (!json.ok) {
        setNotice("Não foi possível executar o agente agora.");
        return;
      }

      const existingSlugs = new Set(current.places.map((p) => p.slug));
      const newPlaces = (json.places ?? []).filter(
        (p) => !existingSlugs.has(p.slug)
      );
      const existingBlogSlugs = new Set(current.blogDrafts.map((b) => b.slug));
      const newBlogs = (json.blogDrafts ?? []).filter(
        (b) => !existingBlogSlugs.has(b.slug)
      );

      const nextState: ContentAgentState = {
        ...current,
        lastRunAt: json.ranAt ?? new Date().toISOString(),
        places: [...newPlaces, ...current.places],
        blogDrafts: [...newBlogs, ...current.blogDrafts],
      };
      updateState(nextState);
      setNotice(
        `Agente finalizado para ${json.cityName}: ${newPlaces.length} novos lugares extraídos + ${newBlogs.length} artigo(s) de Blog prontos para aprovação.`
      );
    } catch {
      setNotice("Erro de conexão ao consultar fontes externas.");
    } finally {
      setRunning(false);
    }
  }

  function setPlaceStatus(id: string, status: AgentItemStatus) {
    const next: ContentAgentState = {
      ...state,
      places: state.places.map((p) => (p.id === id ? { ...p, status } : p)),
    };
    updateState(next);
    const labelMap: Record<AgentItemStatus, string> = {
      APPROVED: "Local aprovado e publicado no site!",
      HIDDEN: "Local escondido (oculto no site, mantido no painel).",
      BLOCKED: "Local bloqueado.",
      REJECTED: "Item rejeitado.",
      PENDING: "Local movido para pendente.",
    };
    setNotice(labelMap[status]);
  }

  function deletePlace(id: string) {
    updateState({
      ...state,
      places: state.places.filter((p) => p.id !== id),
    });
    setNotice("Local apagado definitivamente do painel.");
  }

  function handleCreateManualPlace(e: React.FormEvent) {
    e.preventDefault();
    if (!manName.trim()) return;

    const slug = manName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const cityObj = CITIES.find((c) => c.slug === manCitySlug) ?? CITIES[0];
    const cityName = cityObj.label.split(" - ")[0];
    const citySeoSlug = toCitySeoSlug(manCitySlug);
    const meta = PILLAR_META[manPillar];
    const domain = manWebsite
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];
    const cover =
      manCover.trim() ||
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1000&auto=format&fit=crop&q=80";

    const created: DiscoveredCityPlace = {
      id: `manual-${Date.now()}`,
      slug,
      citySlug: manCitySlug,
      citySeoSlug,
      cityName,
      pillar: manPillar,
      name: manName.trim(),
      subtitle: `${meta.label} em ${cityName}`,
      phone: manPhone.trim() || "(61) 3000-0000",
      whatsapp: manPhone.replace(/\D/g, ""),
      instagram: manInstagram.trim() || `@${slug.replace(/-/g, "")}`,
      website:
        manWebsite.trim() ||
        `moovatickets.com.br/${citySeoSlug}/${meta.shortSlug}/${slug}`,
      hours: "Consulte horários oficiais",
      address: manAddress.trim() || `Centro — ${cityObj.label}`,
      cep: "70000-000",
      lat: -15.7939,
      lng: -47.8828,
      description:
        manDesc.trim() ||
        `${manName.trim()} cadastrado manualmente pela curadoria MOOVA em ${cityName}.`,
      coverImageUrl: cover,
      logoUrl: domain
        ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
        : "",
      gallery: [cover],
      seoTitle: `${manName.trim()} — ${meta.label} em ${cityObj.label} | MOOVA`,
      seoDescription: `Veja fotos, contatos, mapa e avaliações de ${manName.trim()} em ${cityName}.`,
      seoKeywords: [manName.trim(), meta.label, cityName],
      ratingAvg: 5.0,
      ratingCount: 1,
      reviews: [],
      source: "Cadastro Manual Admin",
      discoveredAt: new Date().toISOString(),
      status: "APPROVED",
    };

    updateState({
      ...state,
      places: [created, ...state.places],
    });
    setActiveCat(manPillar);
    setManName("");
    setManAddress("");
    setManPhone("");
    setManInstagram("");
    setManWebsite("");
    setManCover("");
    setManDesc("");
    setShowManualForm(false);
    setNotice(
      `Local "${created.name}" criado manualmente e publicado em ${getPlaceSeoPath(created)}!`
    );
  }

  function setBlogStatus(id: string, status: "APPROVED" | "REJECTED") {
    const next: ContentAgentState = {
      ...state,
      blogDrafts: state.blogDrafts.map((b) =>
        b.id === id ? { ...b, status } : b
      ),
    };
    updateState(next);
    setNotice(
      status === "APPROVED"
        ? "Artigo aprovado e publicado nos Guias Editoriais Moova (/guias)!"
        : "Rascunho de blog rejeitado."
    );
  }

  function approveAllInActiveTab() {
    if (activeCat === "BLOG") {
      updateState({
        ...state,
        blogDrafts: state.blogDrafts.map((b) =>
          b.status === "PENDING" ? { ...b, status: "APPROVED" } : b
        ),
      });
      setNotice("Todos os artigos pendentes do Blog foram aprovados e publicados!");
      return;
    }

    updateState({
      ...state,
      places: state.places.map((p) =>
        p.pillar === activeCat && p.status === "PENDING"
          ? { ...p, status: "APPROVED" }
          : p
      ),
    });
    setNotice(
      `Todos os itens pendentes de "${PILLAR_META[activeCat].label}" foram aprovados e publicados!`
    );
  }

  const counts = useMemo(() => {
    const map: Record<AgentCategoryTab, { pending: number; approved: number }> = {
      CULTURA: { pending: 0, approved: 0 },
      GASTRONOMIA: { pending: 0, approved: 0 },
      HOSPEDAGEM: { pending: 0, approved: 0 },
      TURISMO: { pending: 0, approved: 0 },
      BLOG: { pending: 0, approved: 0 },
    };

    for (const p of state.places) {
      if (p.status === "PENDING") map[p.pillar].pending += 1;
      if (p.status === "APPROVED") map[p.pillar].approved += 1;
    }
    for (const b of state.blogDrafts) {
      if (b.status === "PENDING") map.BLOG.pending += 1;
      if (b.status === "APPROVED") map.BLOG.approved += 1;
    }
    return map;
  }, [state.places, state.blogDrafts]);

  const activePlaces = useMemo(
    () =>
      state.places.filter(
        (p) =>
          p.pillar === activeCat &&
          (statusFilter === "ALL" || p.status === statusFilter)
      ),
    [state.places, activeCat, statusFilter]
  );

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Agente & Rotina Diária (1x/dia) */}
      <div className="rounded-3xl bg-[#141418] border border-white/10 p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-violet-400">
              <Bot className="w-4 h-4" /> Agente de Descoberta &amp; Curadoria Web (1x/dia)
            </div>
            <h2 className="text-xl font-black">
              Páginas da Cidade &amp; Blog Guias Editoriais
            </h2>
            <p className="text-xs text-zinc-400 max-w-2xl">
              Roda 1 vez por dia buscando estabelecimentos reais na internet
              (OpenStreetMap + metadados de sites e logos), separa em Cultura,
              Gastronomia, Hospedagem, Turismo e rascunhos de Blog. Você aprova e
              sobe direto no site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={state.targetCitySlug}
              onChange={(e) =>
                updateState({ ...state, targetCitySlug: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/15 text-xs font-bold text-white outline-none"
            >
              {CITIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowManualForm((v) => !v)}
              className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {showManualForm ? "Fechar Cadastro Manual" : "Cadastrar Local Manualmente"}
            </button>

            <button
              type="button"
              disabled={running}
              onClick={() => handleRunAgent()}
              className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 font-black text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              {running ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              {running ? "Extraindo dados..." : "Rodar Agente Agora"}
            </button>
          </div>
        </div>

        {/* Barra de Agendamento 1x/dia */}
        <div className="rounded-2xl bg-[#0A0A0C] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={state.autoDailyEnabled}
                onChange={(e) =>
                  updateState({ ...state, autoDailyEnabled: e.target.checked })
                }
                className="accent-violet-500 w-4 h-4"
              />
              <span>Execução automática 1x por dia</span>
            </label>
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <CalendarClock className="w-4 h-4 text-violet-400" />
              Horário programado: <strong className="text-white">{state.dailyHour} BRT</strong>
            </span>
            <span className="text-zinc-400">
              Última coleta:{" "}
              <strong className="text-zinc-200">
                {state.lastRunAt
                  ? new Date(state.lastRunAt).toLocaleString("pt-BR")
                  : "Nunca"}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/cidades/${state.targetCitySlug}`}
              className="text-violet-400 hover:text-violet-300 font-bold inline-flex items-center gap-1"
            >
              Ver Página da Cidade <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/guias"
              className="text-emerald-400 hover:text-emerald-300 font-bold inline-flex items-center gap-1"
            >
              Ver Blog / Guias <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl bg-violet-500/15 border border-violet-500/35 px-4 py-2.5 text-xs text-violet-200 flex items-center justify-between">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-bold cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
        )}

        {/* Cadastro Manual de Local (além da IA) */}
        {showManualForm && (
          <form
            onSubmit={handleCreateManualPlace}
            className="rounded-2xl bg-[#0A0A0C] border border-violet-500/30 p-5 space-y-3 text-xs"
          >
            <p className="font-black text-violet-300 uppercase tracking-wider text-[11px]">
              Novo Local Manual (já gera rota SEO e publica no site)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={manName}
                onChange={(e) => setManName(e.target.value)}
                placeholder="Nome do local *"
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
              <select
                value={manCitySlug}
                onChange={(e) => setManCitySlug(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              >
                {CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={manPillar}
                onChange={(e) => setManPillar(e.target.value as CityGuidePillar)}
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              >
                <option value="CULTURA">Cultura, Lazer e Bem-estar</option>
                <option value="GASTRONOMIA">Gastronomia</option>
                <option value="HOSPEDAGEM">Hospedagem</option>
                <option value="TURISMO">Turismo</option>
              </select>
              <input
                type="text"
                value={manAddress}
                onChange={(e) => setManAddress(e.target.value)}
                placeholder="Endereço completo"
                className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
              <input
                type="text"
                value={manPhone}
                onChange={(e) => setManPhone(e.target.value)}
                placeholder="Telefone / WhatsApp"
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
              <input
                type="text"
                value={manInstagram}
                onChange={(e) => setManInstagram(e.target.value)}
                placeholder="Instagram (@perfil)"
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
              <input
                type="text"
                value={manWebsite}
                onChange={(e) => setManWebsite(e.target.value)}
                placeholder="Site (puxa logo automático)"
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
              <input
                type="text"
                value={manCover}
                onChange={(e) => setManCover(e.target.value)}
                placeholder="URL da foto de capa (opcional)"
                className="px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
              <textarea
                rows={2}
                value={manDesc}
                onChange={(e) => setManDesc(e.target.value)}
                placeholder="Descrição do estabelecimento..."
                className="sm:col-span-3 px-3 py-2 rounded-lg bg-[#141418] border border-white/10 outline-none focus:border-violet-500"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black cursor-pointer"
              >
                Salvar &amp; Publicar no Site
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Abas por Categoria (Cultura, Gastronomia, Hospedagem, Turismo, Blog) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((t) => {
            const Icon = t.icon;
            const c = counts[t.id];
            const active = activeCat === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveCat(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 border cursor-pointer transition-colors ${
                  active
                    ? "bg-violet-600 border-violet-500 text-white"
                    : "bg-[#141418] border-white/10 text-zinc-300 hover:border-white/25"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                {c.pending > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-black">
                    {c.pending}
                  </span>
                )}
                <span className="text-[10px] opacity-65">({c.approved} no ar)</span>
              </button>
            );
          })}
        </div>

        {counts[activeCat].pending > 0 && (
          <button
            type="button"
            onClick={approveAllInActiveTab}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Aprovar Todos ({counts[activeCat].pending})
          </button>
        )}
      </div>

      {/* Filtro por Status (Todos / Pendentes / No Ar / Ocultos / Bloqueados) */}
      {activeCat !== "BLOG" && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(
            [
              { id: "ALL", label: "Todos" },
              { id: "PENDING", label: "Pendentes" },
              { id: "APPROVED", label: "No Ar" },
              { id: "HIDDEN", label: "Ocultos" },
              { id: "BLOCKED", label: "Bloqueados" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1 rounded-lg font-bold cursor-pointer transition-colors ${
                statusFilter === f.id
                  ? "bg-white text-zinc-950"
                  : "bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Lista de Itens Extraídos para Aprovação */}
      {activeCat === "BLOG" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.blogDrafts.map((draft) => (
            <div
              key={draft.id}
              className="rounded-3xl bg-[#141418] border border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] relative bg-zinc-900">
                  <img
                    src={draft.coverImageUrl}
                    alt={draft.title}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                      draft.status === "APPROVED"
                        ? "bg-emerald-500 text-zinc-950"
                        : draft.status === "REJECTED"
                          ? "bg-red-500 text-white"
                          : "bg-amber-400 text-zinc-950"
                    }`}
                  >
                    {draft.status === "APPROVED"
                      ? "Publicado no Blog"
                      : draft.status === "REJECTED"
                        ? "Rejeitado"
                        : "Aguardando Aprovação"}
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-[11px] font-bold text-emerald-400 uppercase">
                    {draft.categoryTag} • {draft.readTime}
                  </p>
                  <h3 className="text-base font-black leading-snug">
                    {draft.title}
                  </h3>
                  <p className="text-xs text-zinc-400">{draft.summary}</p>
                </div>
              </div>

              <div className="p-4 pt-0 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBlogStatus(draft.id, "APPROVED")}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {draft.status === "APPROVED"
                    ? "Publicado"
                    : "Aprovar & Subir no Blog"}
                </button>
                <button
                  type="button"
                  onClick={() => setBlogStatus(draft.id, "REJECTED")}
                  className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-300 hover:text-red-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" /> Rejeitar
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activePlaces.length === 0 ? (
            <div className="lg:col-span-2 rounded-3xl bg-[#141418] border border-white/10 p-10 text-center text-xs text-zinc-400">
              Nenhum item encontrado nesta categoria ainda. Clique em{" "}
              <strong className="text-white">Rodar Agente Agora</strong> acima.
            </div>
          ) : (
            activePlaces.map((place) => {
              const meta = PILLAR_META[place.pillar];
              return (
                <div
                  key={place.id}
                  className="rounded-3xl bg-[#141418] border border-white/10 p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {place.logoUrl ? (
                          <img
                            src={place.logoUrl}
                            alt={`Logo ${place.name}`}
                            className="w-11 h-11 rounded-xl bg-white p-1 object-contain shrink-0 border border-white/15"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center font-black text-sm shrink-0">
                            {place.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1 ${meta.badgeBg} ${meta.badgeText}`}
                          >
                            {meta.label}
                          </span>
                          <h3 className="font-black text-base truncate">
                            {place.name}
                          </h3>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                          place.status === "APPROVED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : place.status === "HIDDEN"
                              ? "bg-zinc-600/30 text-zinc-300"
                              : place.status === "BLOCKED" || place.status === "REJECTED"
                                ? "bg-red-500/20 text-red-300"
                                : "bg-amber-400/20 text-amber-300"
                        }`}
                      >
                        {place.status === "APPROVED"
                          ? "No Ar"
                          : place.status === "HIDDEN"
                            ? "Oculto"
                            : place.status === "BLOCKED"
                              ? "Bloqueado"
                              : place.status === "REJECTED"
                                ? "Rejeitado"
                                : "Pendente"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                      <img
                        src={place.coverImageUrl}
                        alt={place.name}
                        className="sm:col-span-5 h-28 w-full rounded-xl object-cover bg-zinc-900"
                      />
                      <div className="sm:col-span-7 space-y-1.5 text-[11px] text-zinc-300">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          <span className="truncate">{place.address}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>
                            {place.phone} • WhatsApp: {place.whatsapp}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Instagram className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
                          <span>{place.instagram}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate">{place.website}</span>
                        </p>
                      </div>
                    </div>

                    <p className="text-[11px] font-mono text-violet-300 bg-violet-500/10 border border-violet-500/20 rounded-lg px-2.5 py-1 truncate">
                      Rota SEO: {getPlaceSeoPath(place)}
                    </p>

                    <p className="text-xs text-zinc-400 line-clamp-2">
                      {place.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPlaceStatus(place.id, "APPROVED")}
                      className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {place.status === "APPROVED"
                        ? "No Ar"
                        : "Aprovar & Subir"}
                    </button>
                    <Link
                      href={getPlaceSeoPath(place)}
                      className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center gap-1"
                    >
                      Ver <ExternalLink className="w-3 h-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPlaceStatus(place.id, "HIDDEN")}
                      title="Esconder do site"
                      className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-zinc-700 text-zinc-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" /> Esconder
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlaceStatus(place.id, "BLOCKED")}
                      title="Bloquear local"
                      className="px-2.5 py-2 rounded-xl bg-white/5 hover:bg-amber-500/20 text-zinc-300 hover:text-amber-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" /> Bloquear
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePlace(place.id)}
                      title="Apagar definitivamente"
                      className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
