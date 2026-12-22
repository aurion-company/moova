"use client";

import { useEffect, useState } from "react";

export type LangCode = "pt-BR" | "en" | "es";

export const LANG_COOKIE_NAME = "moova_lang";

export const LANG_OPTIONS: ReadonlyArray<{
  code: LangCode;
  label: string;
  path: "/pt" | "/us" | "/es";
}> = [
  { code: "es", label: "Español", path: "/es" },
  { code: "en", label: "English", path: "/us" },
  { code: "pt-BR", label: "Português", path: "/pt" },
];

export function pathToLangCode(pathname: string): LangCode | null {
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es";
  if (pathname === "/us" || pathname.startsWith("/us/")) return "en";
  if (pathname === "/pt" || pathname.startsWith("/pt/")) return "pt-BR";
  return null;
}

export function readLangCookie(): LangCode {
  if (typeof document === "undefined") return "pt-BR";
  try {
    const fromPath = pathToLangCode(window.location.pathname);
    if (fromPath) return fromPath;
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${LANG_COOKIE_NAME}=([^;]*)`)
    );
    const value = match ? decodeURIComponent(match[1]) : "";
    if (value === "en" || value === "es" || value === "pt-BR") {
      return value;
    }
  } catch {
    // WebView restrito
  }
  return "pt-BR";
}

export function writeLangCookie(code: LangCode, syncUrl = false): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(code)}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.lang = code;
    if (syncUrl) {
      const p = window.location.pathname;
      const targetPath = code === "en" ? "/us" : code === "es" ? "/es" : "/pt";
      if (p === "/" || p === "/pt" || p === "/us" || p === "/es") {
        window.history.replaceState(null, "", targetPath);
      }
    }
    window.dispatchEvent(new CustomEvent("moova-lang-change", { detail: code }));
  } catch {
    // WebView restrito
  }
}

export function useMoovaLang(initial?: LangCode): LangCode {
  const [lang, setLang] = useState<LangCode>(initial ?? "pt-BR");

  useEffect(() => {
    const resolved = initial ?? readLangCookie();
    setLang(resolved);
    if (initial) {
      writeLangCookie(initial, false);
    }

    function onLangChange(e: Event) {
      const next = (e as CustomEvent<LangCode>).detail;
      if (next === "pt-BR" || next === "en" || next === "es") {
        setLang(next);
      }
    }

    window.addEventListener("moova-lang-change", onLangChange);
    return () => window.removeEventListener("moova-lang-change", onLangChange);
  }, [initial]);

  return lang;
}

export interface FooterColumnLink {
  label: string;
  href: string;
  underline?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterColumnLink[];
}

export interface FooterTranslations {
  promoteCta: string;
  communityTitle: string;
  appStoreSub: string;
  playStoreSub: string;
  socialTitle: string;
  columns: FooterColumn[];
  terms: string;
  privacy: string;
  consumer: string;
  cookies: string;
  partners: string;
  rights: string;
  tagline: string;
  backToTop: string;
}

export const FOOTER_I18N: Record<LangCode, FooterTranslations> = {
  "pt-BR": {
    promoteCta: "Promova seu evento",
    communityTitle: "Baixe o App MOOVA",
    appStoreSub: "Baixar na",
    playStoreSub: "Disponível no",
    socialTitle: "Nossas redes sociais :)",
    columns: [
      {
        title: "PARA VOCÊ",
        links: [
          { label: "Explorar Eventos", href: "/" },
          { label: "Carteira Digital & Moovs", href: "/wallet" },
          { label: "Minha Galera & Matches", href: "/squads" },
          { label: "MOOVA Fotos (IA)", href: "/fotos" },
          { label: "Moova Pass VIP", href: "/moova-pass" },
          { label: "Guias & Blog Editorial", href: "/guias" },
        ],
      },
      {
        title: "REGIÕES EM BRASÍLIA",
        links: [
          { label: "Asa Sul", href: "/regioes/asa-sul" },
          { label: "Asa Norte", href: "/regioes/asa-norte" },
          { label: "Lago Sul & Pontão", href: "/regioes/lago-sul" },
          { label: "Setor de Clubes", href: "/regioes/setor-de-clubes" },
          { label: "Sudoeste & Noroeste", href: "/regioes/sudoeste" },
          { label: "Ver todas", href: "/cidades/brasilia", underline: true },
        ],
      },
      {
        title: "PARA NEGÓCIOS",
        links: [
          { label: "Sou Produtor de Eventos", href: "/para-produtores" },
          { label: "Moova para Restaurantes", href: "/para-produtores" },
          { label: "Painel do Parceiro", href: "/parceiro/login" },
          { label: "Portal do Promoter", href: "/promoter" },
          { label: "App Portaria / PDV Pro", href: "/portaria" },
        ],
      },
      {
        title: "DESCUBRA",
        links: [
          { label: "Festas & Shows", href: "/temas/festas-e-shows" },
          { label: "Gastronomia Verificada", href: "/temas/gastronomia" },
          { label: "Teatro & Stand-up", href: "/temas/teatro-e-espetaculos" },
          { label: "Eventos Gratuitos", href: "/temas/eventos-gratuitos" },
          { label: "Sorteios Exclusivos", href: "/sorteios" },
        ],
      },
      {
        title: "INSTITUCIONAL & SUPORTE",
        links: [
          { label: "Central de ajuda", href: "/ajuda" },
          { label: "Entre em contato conosco", href: "/contato" },
          { label: "Trabalhe conosco", href: "/carreiras" },
          { label: "Press kit", href: "/press-kit" },
          { label: "Denunciar conteúdo", href: "/denunciar" },
        ],
      },
    ],
    terms: "Termos e condições de uso",
    privacy: "Política de privacidade",
    consumer: "Informações para o consumidor",
    cookies: "Política de cookies",
    partners: "Parceiros",
    rights: "© 2026 Moova Tickets (moovatickets.com.br). Todos os direitos reservados.",
    tagline:
      "Bilheteria inteligente, guia gastronômico com avaliações verificadas e clube de cashback Moovs.",
    backToTop: "Voltar ao topo",
  },
  en: {
    promoteCta: "Promote your event",
    communityTitle: "Get the MOOVA App",
    appStoreSub: "Download on the",
    playStoreSub: "Get it on",
    socialTitle: "Follow our socials :)",
    columns: [
      {
        title: "FOR YOU",
        links: [
          { label: "Explore Events", href: "/" },
          { label: "Digital Wallet & Moovs", href: "/wallet" },
          { label: "My Squad & Matches", href: "/squads" },
          { label: "MOOVA Photos (AI)", href: "/fotos" },
          { label: "Moova Pass VIP", href: "/moova-pass" },
          { label: "Editorial Guides & Blog", href: "/guias" },
        ],
      },
      {
        title: "BRASÍLIA DISTRICTS",
        links: [
          { label: "Asa Sul", href: "/regioes/asa-sul" },
          { label: "Asa Norte", href: "/regioes/asa-norte" },
          { label: "Lago Sul & Pontão", href: "/regioes/lago-sul" },
          { label: "Setor de Clubes", href: "/regioes/setor-de-clubes" },
          { label: "Sudoeste & Noroeste", href: "/regioes/sudoeste" },
          { label: "View all", href: "/cidades/brasilia", underline: true },
        ],
      },
      {
        title: "FOR BUSINESS",
        links: [
          { label: "Event Producers", href: "/para-produtores" },
          { label: "Moova for Restaurants", href: "/para-produtores" },
          { label: "Partner Dashboard", href: "/parceiro/login" },
          { label: "Promoter Portal", href: "/promoter" },
          { label: "Door Check-in / POS App", href: "/portaria" },
        ],
      },
      {
        title: "DISCOVER",
        links: [
          { label: "Parties & Concerts", href: "/temas/festas-e-shows" },
          { label: "Verified Dining", href: "/temas/gastronomia" },
          { label: "Theater & Stand-up", href: "/temas/teatro-e-espetaculos" },
          { label: "Free Events", href: "/temas/eventos-gratuitos" },
          { label: "Exclusive Giveaways", href: "/sorteios" },
        ],
      },
      {
        title: "COMPANY & SUPPORT",
        links: [
          { label: "Help Center", href: "/ajuda" },
          { label: "Contact Us", href: "/contato" },
          { label: "Careers", href: "/carreiras" },
          { label: "Press Kit", href: "/press-kit" },
          { label: "Report Content", href: "/denunciar" },
        ],
      },
    ],
    terms: "Terms and conditions",
    privacy: "Privacy policy",
    consumer: "Consumer information",
    cookies: "Cookie policy",
    partners: "Partners",
    rights: "© 2026 Moova Tickets (moovatickets.com.br). All rights reserved.",
    tagline:
      "Smart ticketing, curated dining guide with verified reviews, and Moovs cashback club.",
    backToTop: "Back to top",
  },
  es: {
    promoteCta: "Promueve tu evento",
    communityTitle: "Descarga la App MOOVA",
    appStoreSub: "Descárgalo en",
    playStoreSub: "Disponible en",
    socialTitle: "Nuestras redes sociales :)",
    columns: [
      {
        title: "PARA TI",
        links: [
          { label: "Explorar Eventos", href: "/" },
          { label: "Billetera Digital & Moovs", href: "/wallet" },
          { label: "Mi Grupo & Matches", href: "/squads" },
          { label: "MOOVA Fotos (IA)", href: "/fotos" },
          { label: "Moova Pass VIP", href: "/moova-pass" },
          { label: "Guías y Blog Editorial", href: "/guias" },
        ],
      },
      {
        title: "ZONAS DE BRASILIA",
        links: [
          { label: "Asa Sul", href: "/regioes/asa-sul" },
          { label: "Asa Norte", href: "/regioes/asa-norte" },
          { label: "Lago Sul & Pontão", href: "/regioes/lago-sul" },
          { label: "Setor de Clubes", href: "/regioes/setor-de-clubes" },
          { label: "Sudoeste & Noroeste", href: "/regioes/sudoeste" },
          { label: "Ver todas", href: "/cidades/brasilia", underline: true },
        ],
      },
      {
        title: "PARA NEGOCIOS",
        links: [
          { label: "Productores de Eventos", href: "/para-produtores" },
          { label: "Moova para Restaurantes", href: "/para-produtores" },
          { label: "Panel del Socio", href: "/parceiro/login" },
          { label: "Portal del Promotor", href: "/promoter" },
          { label: "App Puerta / POS Pro", href: "/portaria" },
        ],
      },
      {
        title: "DESCUBRE",
        links: [
          { label: "Fiestas & Shows", href: "/temas/festas-e-shows" },
          { label: "Gastronomía Verificada", href: "/temas/gastronomia" },
          { label: "Teatro & Stand-up", href: "/temas/teatro-e-espetaculos" },
          { label: "Eventos Gratuitos", href: "/temas/eventos-gratuitos" },
          { label: "Sorteos Exclusivos", href: "/sorteios" },
        ],
      },
      {
        title: "EMPRESA Y SOPORTE",
        links: [
          { label: "Centro de ayuda", href: "/ajuda" },
          { label: "Contáctanos", href: "/contato" },
          { label: "Trabaja con nosotros", href: "/carreiras" },
          { label: "Kit de prensa", href: "/press-kit" },
          { label: "Denunciar contenido", href: "/denunciar" },
        ],
      },
    ],
    terms: "Términos y condiciones de uso",
    privacy: "Política de privacidad",
    consumer: "Información al consumidor",
    cookies: "Política de cookies",
    partners: "Socios",
    rights: "© 2026 Moova Tickets (moovatickets.com.br). Todos los derechos reservados.",
    tagline:
      "Boletería inteligente, guía gastronómica con reseñas verificadas y club de cashback Moovs.",
    backToTop: "Volver arriba",
  },
};

export const NAVBAR_I18N: Record<
  LangCode,
  {
    searchPlaceholder: string;
    explore: string;
    mySquad: string;
    forProducers: string;
    moovsBalance: string;
    cashbackActive: string;
    useInTickets: string;
    walletLink: string;
    passActive: string;
    myTickets: string;
    myTicketsSub: string;
    myPhotos: string;
    myPhotosSub: string;
    personalData: string;
    personalDataSub: string;
    idVerify: string;
    idVerifySub: string;
    raffles: string;
    rafflesSub: string;
    signOut: string;
  }
> = {
  "pt-BR": {
    searchPlaceholder: "Buscar eventos, festas, restaurantes...",
    explore: "EXPLORAR",
    mySquad: "MINHA GALERA",
    forProducers: "PARA PRODUTORES",
    moovsBalance: "Saldo em Moovs",
    cashbackActive: "Cashback ativo",
    useInTickets: "Use em ingressos ou restaurantes",
    walletLink: "Carteira",
    passActive: "Moova Pass Ativo",
    myTickets: "Meus Ingressos & Wallet",
    myTicketsSub: "QR Code dinâmico e revenda",
    myPhotos: "Minhas Fotos (IA)",
    myPhotosSub: "Encontre suas fotos nos eventos",
    personalData: "Dados Pessoais & Cadastro",
    personalDataSub: "Perfil, CPF e preferências",
    idVerify: "Confirmação de ID & Biometria",
    idVerifySub: "Acesso rápido na portaria",
    raffles: "Sorteios Moova Pass",
    rafflesSub: "Ingressos VIP e benefícios",
    signOut: "Sair / Trocar conta",
  },
  en: {
    searchPlaceholder: "Search events, parties, restaurants...",
    explore: "EXPLORE",
    mySquad: "MY SQUAD",
    forProducers: "FOR PRODUCERS",
    moovsBalance: "Moovs Balance",
    cashbackActive: "Cashback active",
    useInTickets: "Spend on tickets or restaurants",
    walletLink: "Wallet",
    passActive: "Moova Pass Active",
    myTickets: "My Tickets & Wallet",
    myTicketsSub: "Dynamic QR Code & resale",
    myPhotos: "My Photos (AI)",
    myPhotosSub: "Find your event photos by face",
    personalData: "Personal Info & Profile",
    personalDataSub: "Profile, ID and preferences",
    idVerify: "ID & Biometrics Verification",
    idVerifySub: "Fast-track venue check-in",
    raffles: "Moova Pass Giveaways",
    rafflesSub: "VIP tickets and perks",
    signOut: "Sign out / Switch account",
  },
  es: {
    searchPlaceholder: "Buscar eventos, fiestas, restaurantes...",
    explore: "EXPLORAR",
    mySquad: "MI GRUPO",
    forProducers: "PARA PRODUCTORES",
    moovsBalance: "Saldo en Moovs",
    cashbackActive: "Cashback activo",
    useInTickets: "Úsalo en entradas o restaurantes",
    walletLink: "Billetera",
    passActive: "Moova Pass Activo",
    myTickets: "Mis Entradas & Billetera",
    myTicketsSub: "Código QR dinámico y reventa",
    myPhotos: "Mis Fotos (IA)",
    myPhotosSub: "Encuentra tus fotos de eventos",
    personalData: "Datos Personales y Perfil",
    personalDataSub: "Perfil, documento y preferencias",
    idVerify: "Verificación de ID y Biometría",
    idVerifySub: "Acceso rápido en puerta",
    raffles: "Sorteos Moova Pass",
    rafflesSub: "Entradas VIP y beneficios",
    signOut: "Cerrar sesión / Cambiar cuenta",
  },
};

export const HOME_I18N: Record<
  LangCode,
  {
    weeklyEyebrow: string;
    weeklyTitle: string;
    experiencesAvail: string;
    clearGenre: string;
    whereToEatEyebrow: string;
    whereToEatTitle: string;
    whereToEatSub: string;
    squadsEyebrow: string;
    squadsTitle: string;
    discoverTitle1: string;
    discoverTitle2: string;
    resaleTitle1: string;
    resaleTitle2: string;
    resaleBoxTitle: string;
    resaleBoxDesc: string;
    resaleReceive: string;
    resaleSub: string;
    resaleBtn: string;
    guidesEyebrow: string;
    guidesTitle: string;
    seeAllGuides: string;
    readFullGuide: string;
  }
> = {
  "pt-BR": {
    weeklyEyebrow: "Bilheteria Inteligente • Brasília",
    weeklyTitle: "Destaques da Semana em Brasília",
    experiencesAvail: "experiências disponíveis",
    clearGenre: "Limpar gênero",
    whereToEatEyebrow: "Avaliações 100% Verificadas",
    whereToEatTitle: "Onde Comer — Guia Gastronômico",
    whereToEatSub: "Apenas clientes com check-in concluído avaliam",
    squadsEyebrow: "Grupos • Enquetes & Pagamento Rateado",
    squadsTitle: "Minha Galera & Match de Rolê",
    discoverTitle1: "Descubra os melhores",
    discoverTitle2: "eventos da cidade",
    resaleTitle1: "Revenda seu ingresso",
    resaleTitle2: "se não puder ir",
    resaleBoxTitle: "Revenda com segurança na Moova",
    resaleBoxDesc:
      "Seu ingresso volta para a fila oficial e o valor cai direto na sua conta ou em Moovs.",
    resaleReceive: "Se vendido, você recebe",
    resaleSub: "Crédito instantâneo via Pix ou Moovs",
    resaleBtn: "Revender meu ingresso",
    guidesEyebrow: "Curadoria Local • Estilo Revista Digital",
    guidesTitle: "Guias Editoriais Moova",
    seeAllGuides: "Ver todos os guias",
    readFullGuide: "Ler guia completo",
  },
  en: {
    weeklyEyebrow: "Smart Ticketing • Brasília",
    weeklyTitle: "This Week's Highlights in Brasília",
    experiencesAvail: "experiences available",
    clearGenre: "Clear filter",
    whereToEatEyebrow: "100% Verified Reviews",
    whereToEatTitle: "Where to Eat — Dining Guide",
    whereToEatSub: "Only guests with completed check-in can review",
    squadsEyebrow: "Groups • Polls & Split Payments",
    squadsTitle: "My Squad & Event Match",
    discoverTitle1: "Discover the best",
    discoverTitle2: "events in town",
    resaleTitle1: "Resell your ticket",
    resaleTitle2: "if you can't make it",
    resaleBoxTitle: "Safe official resale on Moova",
    resaleBoxDesc:
      "Your ticket goes back to the official queue and funds land directly in your account or Moovs.",
    resaleReceive: "If sold, you receive",
    resaleSub: "Instant credit via Pix or Moovs",
    resaleBtn: "Resell my ticket",
    guidesEyebrow: "Local Curation • Digital Magazine",
    guidesTitle: "Moova Editorial Guides",
    seeAllGuides: "View all guides",
    readFullGuide: "Read full guide",
  },
  es: {
    weeklyEyebrow: "Boletería Inteligente • Brasilia",
    weeklyTitle: "Destacados de la Semana en Brasilia",
    experiencesAvail: "experiencias disponibles",
    clearGenre: "Limpiar filtro",
    whereToEatEyebrow: "Reseñas 100% Verificadas",
    whereToEatTitle: "Dónde Comer — Guía Gastronómica",
    whereToEatSub: "Solo clientes con check-in confirmado pueden opinar",
    squadsEyebrow: "Grupos • Encuestas y Pago Dividido",
    squadsTitle: "Mi Grupo & Match de Salida",
    discoverTitle1: "Descubre los mejores",
    discoverTitle2: "eventos de la ciudad",
    resaleTitle1: "Revende tu entrada",
    resaleTitle2: "si no puedes ir",
    resaleBoxTitle: "Reventa segura en Moova",
    resaleBoxDesc:
      "Tu entrada vuelve a la fila oficial y el monto llega directo a tu cuenta o en Moovs.",
    resaleReceive: "Si se vende, recibes",
    resaleSub: "Crédito instantáneo vía Pix o Moovs",
    resaleBtn: "Revender mi entrada",
    guidesEyebrow: "Curaduría Local • Revista Digital",
    guidesTitle: "Guías Editoriales Moova",
    seeAllGuides: "Ver todas las guías",
    readFullGuide: "Leer guía completa",
  },
};

export const USER_AREA_I18N: Record<
  LangCode,
  {
    backHome: string;
    wallet: {
      mySquad: string;
      availableBalance: string;
      addBalance: string;
      cashlessTitle: string;
      cashlessSub: string;
    };
    squads: {
      groupsTab: string;
      companionTab: string;
      verifiedMatch: string;
      companionTitle: string;
      companionSub: string;
      byEvent: string;
      general: string;
    };
    conta: {
      myAccount: string;
      personalData: string;
      address: string;
      biometrics: string;
      myOrders: string;
      myWallet: string;
    };
    moovaPass: {
      activeRaffles: string;
      myWallet: string;
      badge: string;
      heroTitle: string;
      heroSub: string;
    };
    fotos: {
      title: string;
      subtitle: string;
    };
  }
> = {
  "pt-BR": {
    backHome: "Voltar para Home",
    wallet: {
      mySquad: "Minha Galera",
      availableBalance: "Saldo Disponível (Cashless + Moovs)",
      addBalance: "Adicionar Saldo",
      cashlessTitle: "Carteira Cashless",
      cashlessSub: "Abasteça com Pix e pague bebidas, comida e ingressos sem fila.",
    },
    squads: {
      groupsTab: "Minha Galera (Grupos)",
      companionTab: "Companhia de Rolê (Match 1-a-1)",
      verifiedMatch: "Match Pré-Evento Verificado",
      companionTitle: "Companhia de Rolê",
      companionSub: "Conecte-se com quem já tem ingresso confirmado antes mesmo de abrir os portões.",
      byEvent: "Por Evento",
      general: "Geral",
    },
    conta: {
      myAccount: "Minha Conta",
      personalData: "Dados Pessoais",
      address: "Endereço",
      biometrics: "Biometria Facial",
      myOrders: "Meus Ingressos",
      myWallet: "Carteira & Moovs",
    },
    moovaPass: {
      activeRaffles: "Ver Sorteios Ativos →",
      myWallet: "Minha Carteira",
      badge: "Clube de Assinatura Moova",
      heroTitle: "Saia mais, pague zero taxa e ganhe Moovs em dobro",
      heroSub: "Em 1 ou 2 eventos no mês a assinatura já se paga sozinha — além dos benefícios exclusivos nos melhores restaurantes da cidade.",
    },
    fotos: {
      title: "MOOVA Fotos • Reconhecimento Facial",
      subtitle: "Encontre suas fotos oficiais em alta resolução com proteção anti-IA.",
    },
  },
  en: {
    backHome: "Back to Home",
    wallet: {
      mySquad: "My Squad",
      availableBalance: "Available Balance (Cashless + Moovs)",
      addBalance: "Add Balance",
      cashlessTitle: "Cashless Wallet",
      cashlessSub: "Top up via Pix and pay for drinks, food, and tickets with zero queues.",
    },
    squads: {
      groupsTab: "My Squad (Groups)",
      companionTab: "Event Companion (1-on-1 Match)",
      verifiedMatch: "Verified Pre-Event Match",
      companionTitle: "Event Companion",
      companionSub: "Connect with verified ticket holders before the gates even open.",
      byEvent: "By Event",
      general: "General",
    },
    conta: {
      myAccount: "My Account",
      personalData: "Personal Info",
      address: "Address",
      biometrics: "Facial Biometrics",
      myOrders: "My Tickets",
      myWallet: "Wallet & Moovs",
    },
    moovaPass: {
      activeRaffles: "Active Giveaways →",
      myWallet: "My Wallet",
      badge: "Moova Membership Club",
      heroTitle: "Go out more, pay zero fees, and earn 2x Moovs",
      heroSub: "In just 1 or 2 events a month your membership pays for itself — plus exclusive perks at the city's best restaurants.",
    },
    fotos: {
      title: "MOOVA Photos • Facial Recognition",
      subtitle: "Find your high-resolution official event photos with anti-AI protection.",
    },
  },
  es: {
    backHome: "Volver al Inicio",
    wallet: {
      mySquad: "Mi Grupo",
      availableBalance: "Saldo Disponible (Cashless + Moovs)",
      addBalance: "Agregar Saldo",
      cashlessTitle: "Billetera Cashless",
      cashlessSub: "Recarga con Pix y paga bebidas, comida y entradas sin filas.",
    },
    squads: {
      groupsTab: "Mi Grupo",
      companionTab: "Compañía de Salida (Match 1-a-1)",
      verifiedMatch: "Match Pre-Evento Verificado",
      companionTitle: "Compañía de Salida",
      companionSub: "Conéctate con quienes ya tienen entrada confirmada antes de abrir las puertas.",
      byEvent: "Por Evento",
      general: "General",
    },
    conta: {
      myAccount: "Mi Cuenta",
      personalData: "Datos Personales",
      address: "Dirección",
      biometrics: "Biometría Facial",
      myOrders: "Mis Entradas",
      myWallet: "Billetera & Moovs",
    },
    moovaPass: {
      activeRaffles: "Ver Sorteos Activos →",
      myWallet: "Mi Billetera",
      badge: "Club de Suscripción Moova",
      heroTitle: "Sal más, paga cero comisiones y gana Moovs al doble",
      heroSub: "Con 1 o 2 eventos al mes la suscripción se paga sola — además de beneficios exclusivos en los mejores restaurantes.",
    },
    fotos: {
      title: "MOOVA Fotos • Reconocimiento Facial",
      subtitle: "Encuentra tus fotos oficiales en alta resolución con protección anti-IA.",
    },
  },
};

