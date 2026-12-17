"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  TrendingUp,
  Ticket,
  BarChart3,
  ShieldCheck,
  QrCode,
  Globe,
  Smartphone,
  Users,
  Zap,
  Headphones,
  Heart,
  Flame,
  Star,
  CheckCircle2,
  Wine,
  Tag,
  Link2,
  Trophy,
  Sparkles,
  WifiOff,
  Activity,
  Instagram,
} from "lucide-react";

const WHITE_LABEL_PREVIEW_BRANDS = [
  {
    id: "eclipse",
    label: "ECLIPSE",
    slug: "eclipse-producoes",
    url: "moovatickets.com.br/p/eclipse-producoes",
    primary: "#7C3AED",
    accent: "#C4B5FD",
    eventTitle: "ECLIPSE // Open Air Techno",
    dateDay: "24",
    dateMonth: "MAI",
  },
  {
    id: "pontao",
    label: "PONTÃO",
    slug: "pontao-eventos",
    url: "moovatickets.com.br/p/pontao-eventos",
    primary: "#D97706",
    accent: "#FDE68A",
    eventTitle: "Sunset do Lago — Pagode 360º",
    dateDay: "25",
    dateMonth: "MAI",
  },
  {
    id: "club",
    label: "CLUB BSB",
    slug: "club-bsb",
    url: "moovatickets.com.br/p/club-bsb",
    primary: "#059669",
    accent: "#6EE7B7",
    eventTitle: "Stand-Up Clube Asa Sul",
    dateDay: "29",
    dateMonth: "MAI",
  },
] as const;

const SOCIAL_DEMO_PEOPLE = [
  { id: "s1", name: "Ana Clara", handle: "@anaclara", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400", likesBack: true },
  { id: "s2", name: "Lucas Silva", handle: "@lucassilva", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400", likesBack: false },
  { id: "s3", name: "Gabriel Oliveira", handle: "@gabrieloliveira", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400", likesBack: true },
  { id: "s4", name: "Pedro Henrique", handle: "@pedrohenrique", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400", likesBack: false },
  { id: "s5", name: "Julia Santos", handle: "@juliasantos", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400", likesBack: true },
  { id: "s6", name: "Marina Costa", handle: "@marinacosta", img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400", likesBack: false },
];

const VERTICAL_TABS = [
  {
    id: "clube",
    label: "Clube",
    title: "Lote seu espaço com o público certo",
    description:
      "Crie seu evento em poucos minutos, acompanhe as vendas em tempo real e fidelize sua comunidade com Moovs para ela voltar sempre.",
    cta: "Moova para clubes",
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200",
    badgeTitle: "Ingressos vendidos",
    badgeValue: "765",
    badgeDelta: "+148 hoje",
  },
  {
    id: "coletivo",
    label: "Coletivo",
    title: "Transforme sua festa em um movimento",
    description:
      "Ative links de promoters, listas VIP, pré-venda para assinantes Moova Pass e pagamento rateado entre amigos no Moova Squad.",
    cta: "Moova para coletivos",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200",
    badgeTitle: "Moova Squads ativos",
    badgeValue: "42 grupos",
    badgeDelta: "+19% conversão",
  },
  {
    id: "festival",
    label: "Festival",
    title: "Torne cada lançamento um momento único",
    description:
      "Aumente sua pré-venda, engaje seu público em cada virada de lote automática e gerencie seu caixa com Split nativo sem bitributação.",
    cta: "Moova para festivais",
    image:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200",
    badgeTitle: "Pré-cadastro aberto",
    badgeValue: "PRE REGISTER",
    badgeDelta: "Fila VIP ativa",
  },
  {
    id: "restaurantes",
    label: "Restaurantes",
    title: "Atraia mesas qualificadas com Moovs",
    description:
      "Converta o público dos maiores eventos de Brasília em reservas no seu restaurante com avaliações 100% verificadas e benefícios Moova Pass.",
    cta: "Moova para restaurantes",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200",
    badgeTitle: "Reservas verificadas",
    badgeValue: "4.9 ★",
    badgeDelta: "Casa cheia",
  },
] as const;

export default function ForProducersPage() {
  const [activeTabId, setActiveTabId] = useState<string>("clube");
  const [likes, setLikes] = useState<string[]>([]);
  const [superLikes, setSuperLikes] = useState<string[]>([]);
  const [previewBrandId, setPreviewBrandId] = useState<string>("eclipse");
  const activeTab =
    VERTICAL_TABS.find((t) => t.id === activeTabId) ?? VERTICAL_TABS[0];
  const activePreviewBrand =
    WHITE_LABEL_PREVIEW_BRANDS.find((b) => b.id === previewBrandId) ??
    WHITE_LABEL_PREVIEW_BRANDS[0];

  const matchesCount = SOCIAL_DEMO_PEOPLE.filter(
    (p) => p.likesBack && (likes.includes(p.id) || superLikes.includes(p.id))
  ).length;

  function toggleLike(id: string) {
    setLikes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSuperLike(id: string) {
    setSuperLikes((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-white">
      {/* Topbar B2B */}
      <header className="sticky top-0 z-40 bg-[#070709]/85 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="font-black tracking-tighter text-lg">
            MOOVA <span className="text-violet-400 font-normal text-xs">PRO</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-zinc-400">
            <Link href="/parceiro" className="hover:text-white">
              Smartboard
            </Link>
            <Link href="/p/eclipse-producoes" className="hover:text-white">
              White Label
            </Link>
            <Link href="/promoter" className="hover:text-white">
              Portal Promoter
            </Link>
            <Link href="/parceiro/login" className="hover:text-white">
              Backstage
            </Link>
            <Link href="/" className="hover:text-white">
              Portal B2C
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/parceiro/login"
              className="text-xs font-semibold text-zinc-300 hover:text-white"
            >
              Entrar
            </Link>
            <Link
              href="/parceiro"
              className="px-4 py-2 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-bold transition-colors"
            >
              Lançar meu evento
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-24">
        {/* HERO B2B */}
        <section className="max-w-3xl space-y-6">
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.05]">
            Lote seus eventos e construa conexões reais com seus fãs
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
            Mais do que uma plataforma de ingressos, a Moova ajuda produtores e
            restaurantes a venderem mais, engajarem sua comunidade com Moovs e
            receberem via Split automático sem bitributação.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/parceiro"
              className="px-6 py-3 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-black transition-colors"
            >
              Lançar meu evento
            </Link>
            <Link
              href="/parceiro/login"
              className="px-5 py-3 rounded-lg text-xs font-bold text-zinc-300 hover:text-white"
            >
              Acessar Backstage →
            </Link>
          </div>
        </section>

        {/* 4 ABAS INTERATIVAS (CLUBE / COLETIVO / FESTIVAL / RESTAURANTES) */}
        <section className="space-y-8">
          <h2 className="text-2xl sm:text-4xl font-black text-center max-w-2xl mx-auto tracking-tight">
            Unimos todas as funcionalidades para impulsionar o seu evento
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {VERTICAL_TABS.map((tab) => {
              const active = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? "bg-violet-600/20 border-violet-500/60 text-violet-300"
                      : "bg-[#111114] border-white/5 text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Card Showcase */}
          <div className="rounded-3xl bg-[#111114] border border-white/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 p-8 sm:p-10 space-y-5">
              <h3 className="text-2xl sm:text-3xl font-black leading-tight">
                {activeTab.title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {activeTab.description}
              </p>
              <Link
                href="/parceiro"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-violet-300 pt-2"
              >
                <span>{activeTab.cta}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[360px] bg-zinc-900">
              <img
                src={activeTab.image}
                alt={activeTab.title}
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111114] via-transparent to-transparent" />

              {/* Floating KPI Widget */}
              <div className="absolute top-6 left-6 rounded-2xl bg-[#141418]/90 backdrop-blur-md border border-white/15 p-4 min-w-[190px] shadow-2xl">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{activeTab.badgeTitle}</span>
                  <span className="text-violet-300 font-bold inline-flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" /> {activeTab.badgeDelta}
                  </span>
                </div>
                <p className="text-2xl font-black mt-1 text-white">
                  {activeTab.badgeValue}
                </p>
              </div>

              {/* Floating Pre-register Pill */}
              <div className="absolute bottom-6 right-6 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 px-4 py-3 flex items-center gap-2 text-xs font-bold">
                <Bell className="w-4 h-4 text-lime-300" />
                <span>Split Automático + Check-in Offline</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 BIG STAT CARDS */}
        <section className="space-y-12 text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { value: "+500k", label: "usuários conectados na rede Moova" },
              { value: "100%", label: "split líquido direto ao produtor" },
              { value: "15s", label: "renovação antifraude do QR TOTP" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-[#0F0F12] border border-white/10 py-10 px-6 space-y-2"
              >
                <p className="text-4xl sm:text-5xl font-black tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs text-zinc-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            Feita para crescer.
            <br />
            Criada para conexões reais.
          </h2>
        </section>

        {/* 6 RECURSOS OPERACIONAIS (ESTILO NITTIO) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: Ticket, title: "Venda de ingressos", desc: "Checkout rápido em 3 cliques. Pix com Webhook e pagamento em até 3 cartões." },
            { icon: BarChart3, title: "Dashboard em tempo real", desc: "Acompanhe vendas, check-ins, Split e origem por promoter num painel completo." },
            { icon: ShieldCheck, title: "Antifraude inteligente", desc: "QR Code dinâmico TOTP (15s) e proteção automática contra cambismo e chargebacks." },
            { icon: QrCode, title: "Check-in por QR Code", desc: "Entrada rápida e sem filas com modo 100% offline na portaria." },
            { icon: Globe, title: "Presença nacional", desc: "De festas universitárias a grandes festivais — a Moova acompanha a cena em todo o Brasil." },
            { icon: Smartphone, title: "App nativo", desc: "Ingressos, social, cashless e check-in — tudo num lugar só." },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl bg-[#0D0E14] border border-white/5 p-6 space-y-3 hover:border-blue-500/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base">{feat.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </section>

        {/* CONEXÃO TAMBÉM VENDE */}
        <section className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-black uppercase tracking-widest text-blue-500">
              Para Produtores
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              Conexão também vende.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              A Moova não é só operacional. É estratégica. Ajudamos produtores a construir desejo, visibilidade e performance real — do lançamento ao pós-evento.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: TrendingUp, title: "Mais desejo, mais vendas", desc: "O social gera buzz orgânico. Pessoas vendo quem vai, interagindo e comprando juntas." },
              { icon: Users, title: "Comunidade do evento", desc: "Construa uma base engajada que volta sempre. O público não é só um número, é uma rede." },
              { icon: BarChart3, title: "Dados que importam", desc: "Entenda seu público de verdade: comportamento, engajamento e conversão no Smartboard." },
              { icon: Zap, title: "Evento vivo o ciclo todo", desc: "Chega de depender só da reta final. Seu evento se mantém ativo desde o lançamento." },
              { icon: Headphones, title: "Suporte estratégico", desc: "Trabalhamos junto: posicionamento, comunidades VIP e performance de vendas." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#0D0E14] border border-white/5 p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base">{item.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}

            <div className="rounded-2xl bg-gradient-to-br from-blue-950/60 to-[#0D0E14] border border-blue-500/30 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <h3 className="font-bold text-base">Pronto pra fazer diferente?</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Fale com nosso time e descubra como a Moova pode transformar seus eventos.
                </p>
              </div>
              <Link
                href="/parceiro"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold w-fit transition-colors"
              >
                Começar agora →
              </Link>
            </div>
          </div>
        </section>

        {/* BENTO GRID ESCURO DE 6 RECURSOS B2B (FUNDO AZUL-MARINHO PROFUNDO #0B1026) */}
        <section className="rounded-[2rem] bg-[#0B1026] bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(56,189,248,0.14),transparent_55%)] border border-indigo-400/20 p-6 sm:p-10 lg:p-12 space-y-10 shadow-2xl">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-[11px] font-black uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              Ecossistema Completo B2B
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Tudo que sua operação precisa para vender mais e zerar filas
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/75 leading-relaxed">
              Bilheteria, bar digital cashless, check-in offline, rede de promoters, cupons inteligentes e pixels de conversão no mesmo ecossistema.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. Controle total em uma tela */}
            <div className="rounded-2xl bg-[#0F1633]/90 border border-indigo-400/20 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="font-black text-base text-white">
                  Controle total em uma tela
                </h3>
                <p className="text-xs text-indigo-200/70 leading-relaxed">
                  Acompanhe bilheteria, consumo no bar e fluxo de portaria em tempo real no Smartboard.
                </p>
              </div>

              <div className="rounded-xl bg-[#090E22] border border-white/10 p-3.5 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-indigo-500/10 border border-indigo-400/20 p-2">
                    <p className="text-[10px] text-indigo-300/80 font-semibold">Vendas</p>
                    <p className="text-sm font-black text-white">R$ 53 mil</p>
                  </div>
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/20 p-2">
                    <p className="text-[10px] text-emerald-300/80 font-semibold">Bar</p>
                    <p className="text-sm font-black text-emerald-300">R$ 26 mil</p>
                  </div>
                  <div className="rounded-lg bg-sky-500/10 border border-sky-400/20 p-2">
                    <p className="text-[10px] text-sky-300/80 font-semibold">Check-in</p>
                    <p className="text-sm font-black text-sky-300">1.284</p>
                  </div>
                </div>
                <div className="flex items-end gap-1.5 h-10 pt-1">
                  {[35, 52, 48, 68, 82, 74, 96, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t bg-gradient-to-t from-indigo-600 to-sky-400"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Bar digital sem filas */}
            <div className="rounded-2xl bg-[#0F1633]/90 border border-indigo-400/20 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center">
                  <Wine className="w-5 h-5" />
                </div>
                <h3 className="font-black text-base text-white">
                  Bar digital sem filas
                </h3>
                <p className="text-xs text-indigo-200/70 leading-relaxed">
                  Aumente o ticket médio do bar eliminando filas de ficha com pedido direto pelo celular.
                </p>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { step: "1", label: "Escaneia" },
                    { step: "2", label: "Pede" },
                    { step: "3", label: "Paga no PIX" },
                    { step: "4", label: "Retira" },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className="rounded-xl bg-[#090E22] border border-white/10 px-3 py-2 flex items-center gap-2"
                    >
                      <span className="w-5 h-5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-black flex items-center justify-center shrink-0">
                        {s.step}
                      </span>
                      <span className="text-[11px] font-bold text-zinc-200">
                        {s.label}
                      </span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/bar/eclipse-open-air-bsb"
                  className="inline-flex items-center gap-1.5 text-xs font-black text-amber-300 hover:text-amber-200 transition-colors"
                >
                  <span>Testar Bar Digital ao vivo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 3. Check-in pelo celular */}
            <div className="rounded-2xl bg-[#0F1633]/90 border border-indigo-400/20 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <h3 className="font-black text-base text-white">
                  Check-in pelo celular
                </h3>
                <p className="text-xs text-indigo-200/70 leading-relaxed">
                  Validação instantânea com câmera do celular, proteção TOTP antifraude e sincronização offline.
                </p>
              </div>

              <div className="rounded-xl bg-emerald-950/50 border border-emerald-500/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    QR VÁLIDO · ENTRADA LIBERADA
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100/80">
                  Ana Clara Silva · Pista VIP (Lote 2)
                </p>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-[10px] font-bold">
                  <WifiOff className="w-3 h-3" />
                  <span>Funciona 100% offline na portaria</span>
                </div>
              </div>
            </div>

            {/* 4. Promoters e afiliados */}
            <div className="rounded-2xl bg-[#0F1633]/90 border border-indigo-400/20 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-400/30 text-violet-300 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-black text-base text-white">
                  Promoters e afiliados
                </h3>
                <p className="text-xs text-indigo-200/70 leading-relaxed">
                  Cada promoter recebe link exclusivo, listas integradas e comissão calculada automaticamente.
                </p>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl bg-[#090E22] border border-white/10 p-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-violet-300 truncate">
                    ?ref=PROMO2026
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-black shrink-0">
                    +10% auto
                  </span>
                </div>
                <Link
                  href="/promoter"
                  className="inline-flex items-center gap-1.5 text-xs font-black text-violet-300 hover:text-violet-200 transition-colors"
                >
                  <span>Abrir Portal do Promoter</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* 5. Cupons personalizados */}
            <div className="rounded-2xl bg-[#0F1633]/90 border border-indigo-400/20 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-300 flex items-center justify-center">
                  <Tag className="w-5 h-5" />
                </div>
                <h3 className="font-black text-base text-white">
                  Cupons personalizados
                </h3>
                <p className="text-xs text-indigo-200/70 leading-relaxed">
                  Crie códigos por percentual ou valor fixo com regras por setor, prazo de validade e limite de usos.
                </p>
              </div>

              <div className="rounded-xl bg-[#090E22] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-xs text-white">
                    ECLIPSE20
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-black">
                    -20%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-3/4 rounded-full bg-rose-500" />
                </div>
                <p className="text-[10px] text-zinc-400 flex items-center justify-between">
                  <span>38/50 usos</span>
                  <span>Válido até 24/05</span>
                </p>
              </div>
            </div>

            {/* 6. Pixels da Meta e do Google */}
            <div className="rounded-2xl bg-[#0F1633]/90 border border-indigo-400/20 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-black text-base text-white">
                  Pixels da Meta e do Google
                </h3>
                <p className="text-xs text-indigo-200/70 leading-relaxed">
                  Otimize suas campanhas de tráfego pago com rastreamento nativo de PageView, Checkout e Purchase.
                </p>
              </div>

              <div className="rounded-xl bg-[#090E22] border border-white/10 p-3.5 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[10px] font-black">
                    Meta Pixel
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/30 text-amber-300 text-[10px] font-black">
                    Google GA4
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-pink-500/20 border border-pink-400/30 text-pink-300 text-[10px] font-black">
                    TikTok Pixel
                  </span>
                </div>
                <p className="text-[11px] text-emerald-400 font-semibold">
                  ● Conversões atribuídas em tempo real
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SEÇÃO WHITE LABEL: TENHA UMA PÁGINA COM A SUA CARA! */}
        <section className="rounded-[2rem] bg-[#101118] border border-white/10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300 text-[11px] font-black uppercase tracking-widest">
              White Label MOOVA
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.08]">
              TENHA UMA PÁGINA COM A SUA CARA!
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Personalize sua vitrine de eventos com a cor da sua marca, logo, link do Instagram e seus próprios pixels de anúncio — sem distrair seu público com eventos concorrentes.
            </p>

            <ul className="space-y-2.5 text-xs text-zinc-300">
              {[
                "Link exclusivo /p/sua-produtora pronto para a bio do Instagram",
                "Identidade visual 100% nas cores da sua produtora ou casa",
                "Meta Pixel, GA4 e TikTok Pixel disparando direto no seu checkout",
              ].map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href={`/p/${activePreviewBrand.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-black uppercase tracking-wide transition-colors"
              >
                <span>VER EXEMPLO WHITE LABEL</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Mockup de Laptop Interativo */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
              <span>Teste a cor da marca no mockup:</span>
              <div className="flex items-center gap-1.5">
                {WHITE_LABEL_PREVIEW_BRANDS.map((brand) => {
                  const active = brand.id === activePreviewBrand.id;
                  return (
                    <button
                      key={brand.id}
                      type="button"
                      onClick={() => setPreviewBrandId(brand.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border cursor-pointer transition-all ${
                        active
                          ? "text-white"
                          : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: brand.primary,
                              borderColor: brand.accent,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: active ? "#FFFFFF" : brand.primary,
                        }}
                      />
                      {brand.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tela do Laptop */}
            <div className="rounded-t-2xl border-4 border-zinc-800 bg-[#08080B] overflow-hidden shadow-2xl">
              {/* Browser Chrome */}
              <div className="bg-zinc-900 px-3 py-2 flex items-center gap-2 border-b border-white/10">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="flex-1 mx-2 px-3 py-1 rounded-md bg-black/50 text-[10px] font-mono text-zinc-400 truncate">
                  https://{activePreviewBrand.url}
                </div>
              </div>

              {/* Mini Barra da Marca */}
              <div
                className="px-4 py-3 flex items-center justify-between transition-colors duration-300"
                style={{ backgroundColor: activePreviewBrand.primary }}
              >
                <span className="font-black text-xs tracking-tight text-white">
                  {activePreviewBrand.label}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-zinc-950 text-[10px] font-black">
                  <Instagram className="w-3 h-3" />
                  Seguir
                </span>
              </div>

              {/* Mini Vitrine */}
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#09090D]">
                <div className="rounded-xl bg-[#121218] border border-white/10 p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="rounded-lg bg-black/70 border border-white/10 px-2 py-1 text-center">
                      <span
                        className="block text-[8px] font-black uppercase"
                        style={{ color: activePreviewBrand.accent }}
                      >
                        {activePreviewBrand.dateMonth}
                      </span>
                      <span className="block text-sm font-black leading-none text-white">
                        {activePreviewBrand.dateDay}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400">
                      ● Lote Aberto
                    </span>
                  </div>
                  <p className="font-black text-xs text-white leading-snug">
                    {activePreviewBrand.eventTitle}
                  </p>
                  <div
                    className="w-full py-1.5 rounded-lg text-center text-[10px] font-black text-white transition-colors duration-300"
                    style={{ backgroundColor: activePreviewBrand.primary }}
                  >
                    Comprar Ingresso
                  </div>
                </div>

                <div className="rounded-xl bg-[#121218] border border-white/10 p-3 flex flex-col justify-between gap-2">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-black uppercase tracking-wider text-zinc-400">
                      Conversão White Label
                    </span>
                    <p className="text-lg font-black text-white">+34% ROAS</p>
                    <p className="text-[10px] text-zinc-400">
                      Checkout limpo sem concorrentes na vitrine e pixel disparando no seu BM.
                    </p>
                  </div>
                  <p className="text-[9px] text-zinc-500 text-right">
                    Tecnologia por MOOVA Tickets
                  </p>
                </div>
              </div>
            </div>
            {/* Base do Laptop */}
            <div className="h-3.5 mx-auto w-[94%] rounded-b-xl bg-gradient-to-b from-zinc-700 to-zinc-800 border-t border-white/10" />
          </div>
        </section>

        {/* SEÇÃO PROMOTERS: GERENCIAMENTO COMPLETO DE PROMOTERS, MUITO ALÉM DO BÁSICO! */}
        <section className="rounded-[2rem] bg-gradient-to-br from-[#120F24] via-[#0D0E14] to-[#090A0F] border border-violet-500/25 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-black uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5" />
              Rede de Promoters
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.08]">
              GERENCIAMENTO COMPLETO DE PROMOTERS,{" "}
              <span className="text-violet-400">muito além do básico!</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Chega de planilhas manuais e print de comprovante no WhatsApp. Dê um portal exclusivo para cada promoter da sua equipe vender mais e acompanhar a própria comissão.
            </p>

            <div className="space-y-3.5">
              {[
                {
                  icon: Link2,
                  title: "3 links inteligentes por promoter",
                  desc: "Link de Vendas (?ref=), Link das Listas (Lista Amiga / VIP) e Lista Pública com atribuição automática.",
                },
                {
                  icon: Users,
                  title: "Gestor de nomes conectado à portaria",
                  desc: "O promoter cadastra convidados com WhatsApp em tempo real e a portaria valida sem papel ou atraso.",
                },
                {
                  icon: Trophy,
                  title: "Ranking gamificado e comissão transparente",
                  desc: "Acompanhe top vendedores, check-ins confirmados, taxa de conversão e repasse de comissão por evento.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl bg-white/[0.03] border border-white/10 p-4"
                  >
                    <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 text-violet-300 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="font-bold text-sm text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-1">
              <Link
                href="/promoter"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-black uppercase tracking-wide transition-colors shadow-lg shadow-violet-600/25"
              >
                <span>ABRIR PORTAL DO PROMOTER</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Preview do Portal do Promoter */}
          <div className="lg:col-span-6 rounded-3xl bg-[#0B0C12] border border-white/10 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  Ranking ao vivo
                </p>
                <p className="font-black text-base text-white">
                  Top Promoters · ECLIPSE BSB
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black">
                Split Automático
              </span>
            </div>

            <div className="space-y-2.5">
              {[
                { pos: "#1", name: "Ana Clara Mendes", sales: "142 vendas", comm: "R$ 1.846,00", badge: "bg-amber-400 text-zinc-950" },
                { pos: "#2", name: "Gabriel Oliveira", sales: "126 vendas", comm: "R$ 1.612,00", badge: "bg-zinc-300 text-zinc-950" },
                { pos: "#3", name: "Julia Santos", sales: "98 vendas", comm: "R$ 1.249,00", badge: "bg-amber-700 text-white" },
              ].map((row) => (
                <div
                  key={row.pos}
                  className="rounded-xl bg-[#12131C] border border-white/10 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg text-[11px] font-black flex items-center justify-center ${row.badge}`}
                    >
                      {row.pos}
                    </span>
                    <div>
                      <p className="font-bold text-xs text-white">{row.name}</p>
                      <p className="text-[10px] text-zinc-400">{row.sales}</p>
                    </div>
                  </div>
                  <span className="font-black text-xs text-emerald-400">
                    {row.comm}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-violet-600/10 border border-violet-500/30 p-3.5 flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-300 font-semibold">
                Links de Venda + Lista Amiga + Lista Pública
              </span>
              <span className="text-violet-300 font-black shrink-0">
                1 clique para copiar
              </span>
            </div>
          </div>
        </section>

        {/* SINTA O SOCIAL DA MOOVA (LIKE, SUPERLIKE & MATCHES) */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-[11px] font-black uppercase tracking-widest text-blue-500">
              Experimente Agora
            </p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Sinta o <span className="text-blue-500">social da Moova</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Dê Likes ou SuperLikes, descubra quem curtiu você de volta e veja como a conexão começa antes do evento.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-lg">Veja quem vai estar lá</h3>
              <p className="text-xs text-zinc-400">
                Envie Like ou SuperLike e descubra quem deu Match com você
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-600/15 border border-blue-500/30 text-blue-300">
                <Heart className="w-3.5 h-3.5" /> Likes · {likes.length}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300">
                <Star className="w-3.5 h-3.5" /> SuperLikes · {superLikes.length}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-600/15 border border-rose-500/30 text-rose-300">
                <Flame className="w-3.5 h-3.5" /> Matches · {matchesCount}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {SOCIAL_DEMO_PEOPLE.map((person) => {
              const liked = likes.includes(person.id);
              const superLiked = superLikes.includes(person.id);
              const isMatch = (liked || superLiked) && person.likesBack;
              return (
                <div
                  key={person.id}
                  className="rounded-2xl overflow-hidden bg-[#111218] border border-white/10 flex flex-col"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-zinc-800 relative">
                    <img
                      src={person.img}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                    {isMatch && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                        MATCH!
                      </span>
                    )}
                  </div>
                  <div className="p-3 space-y-2.5">
                    <div>
                      <p className="font-bold text-xs truncate">{person.name}</p>
                      <p className="text-[10px] text-zinc-400 truncate">
                        {person.handle}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleLike(person.id)}
                        className={`py-2 rounded-lg text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          liked
                            ? "bg-rose-600 text-white"
                            : "bg-blue-600 hover:bg-blue-500 text-white"
                        }`}
                      >
                        <Heart className={`w-3 h-3 ${liked ? "fill-current" : ""}`} />
                        <span>Like</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSuperLike(person.id)}
                        className={`py-2 rounded-lg text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          superLiked
                            ? "bg-amber-400 text-zinc-950"
                            : "bg-white/10 hover:bg-amber-400/20 text-amber-300"
                        }`}
                      >
                        <Star className={`w-3 h-3 ${superLiked ? "fill-current" : ""}`} />
                        <span>Super</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
