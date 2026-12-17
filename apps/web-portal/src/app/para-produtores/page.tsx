"use client";

import { useState } from "react";
import Link from "next/link";
import {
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
} from "lucide-react";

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
  const activeTab =
    VERTICAL_TABS.find((t) => t.id === activeTabId) ?? VERTICAL_TABS[0];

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
