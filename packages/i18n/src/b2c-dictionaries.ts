import type { LangCode } from "./types";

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
    weeklyEyebrow: "Brasília • Esta semana",
    weeklyTitle: "O que rola esta semana",
    experiencesAvail: "eventos abertos",
    clearGenre: "Limpar filtro",
    whereToEatEyebrow: "Quem foi, avaliou",
    whereToEatTitle: "Onde comer em Brasília",
    whereToEatSub: "Só quem fez check-in no restaurante pode dar nota.",
    squadsEyebrow: "Saia com sua galera",
    squadsTitle: "Decida o rolê e rache a conta",
    discoverTitle1: "Encontre seu próximo",
    discoverTitle2: "rolê na cidade",
    resaleTitle1: "Mudou de plano?",
    resaleTitle2: "Revenda sem dor de cabeça",
    resaleBoxTitle: "Fila oficial de revenda",
    resaleBoxDesc:
      "Seu ingresso entra na fila oficial e o dinheiro cai na sua conta assim que outro comprador assumir.",
    resaleReceive: "Se vendido, você recebe",
    resaleSub: "Crédito via Pix ou Moovs",
    resaleBtn: "Revender meu ingresso",
    guidesEyebrow: "Curadoria local",
    guidesTitle: "Roteiros da cidade",
    seeAllGuides: "Ver todos os roteiros",
    readFullGuide: "Ler roteiro",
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
      companionSub:
        "Conecte-se com quem já tem ingresso confirmado antes mesmo de abrir os portões.",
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
      heroSub:
        "Em 1 ou 2 eventos no mês a assinatura já se paga sozinha — além dos benefícios exclusivos nos melhores restaurantes da cidade.",
    },
    fotos: {
      title: "MOOVA Fotos • Reconhecimento Facial",
      subtitle:
        "Encontre suas fotos oficiais em alta resolução com proteção anti-IA.",
    },
  },
  en: {
    backHome: "Back to Home",
    wallet: {
      mySquad: "My Squad",
      availableBalance: "Available Balance (Cashless + Moovs)",
      addBalance: "Add Balance",
      cashlessTitle: "Cashless Wallet",
      cashlessSub:
        "Top up via Pix and pay for drinks, food, and tickets with zero queues.",
    },
    squads: {
      groupsTab: "My Squad (Groups)",
      companionTab: "Event Companion (1-on-1 Match)",
      verifiedMatch: "Verified Pre-Event Match",
      companionTitle: "Event Companion",
      companionSub:
        "Connect with verified ticket holders before the gates even open.",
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
      heroSub:
        "In just 1 or 2 events a month your membership pays for itself — plus exclusive perks at the city's best restaurants.",
    },
    fotos: {
      title: "MOOVA Photos • Facial Recognition",
      subtitle:
        "Find your high-resolution official event photos with anti-AI protection.",
    },
  },
  es: {
    backHome: "Volver al Inicio",
    wallet: {
      mySquad: "Mi Grupo",
      availableBalance: "Saldo Disponible (Cashless + Moovs)",
      addBalance: "Agregar Saldo",
      cashlessTitle: "Billetera Cashless",
      cashlessSub:
        "Recarga con Pix y paga bebidas, comida y entradas sin filas.",
    },
    squads: {
      groupsTab: "Mi Grupo",
      companionTab: "Compañía de Salida (Match 1-a-1)",
      verifiedMatch: "Match Pre-Evento Verificado",
      companionTitle: "Compañía de Salida",
      companionSub:
        "Conéctate con quienes ya tienen entrada confirmada antes de abrir las puertas.",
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
      heroSub:
        "Con 1 o 2 eventos al mes la suscripción se paga sola — además de beneficios exclusivos en los mejores restaurantes.",
    },
    fotos: {
      title: "MOOVA Fotos • Reconocimiento Facial",
      subtitle:
        "Encuentra tus fotos oficiales en alta resolución con protección anti-IA.",
    },
  },
};

export const THEME_LABELS_I18N: Record<LangCode, Record<string, string>> = {
  "pt-BR": {
    rock: "Rock",
    pop: "Pop",
    sertanejo: "Sertanejo",
    funk: "Funk",
    mpb: "MPB",
    eletronica: "Eletrônica",
    classica: "Clássica",
    carnaval: "Carnaval",
    futebol: "Futebol",
    pagode: "Pagode & Samba",
    "eventos-gratuitos": "Eventos gratuitos",
    "festas-e-shows": "Festas e Shows",
    "teatro-e-espetaculos": "Teatro e Espetáculos",
    "stand-up-comedy": "Stand-up Comedy",
    "cursos-e-workshops": "Cursos e Workshops",
    "congressos-e-palestras": "Congressos e Palestras",
    esportes: "Esportes",
    "passeios-e-tours": "Passeios e Tours",
    gastronomia: "Gastronomia",
    "saude-e-bem-estar": "Saúde e Bem-estar",
    infantil: "Infantil",
    "religiao-e-espiritualidade": "Religião e Espiritualidade",
    "arte-cultura-e-lazer": "Arte, Cultura e Lazer",
    "games-e-geek": "Games e Geek",
    "moda-e-beleza": "Moda e Beleza",
  },
  en: {
    rock: "Rock",
    pop: "Pop",
    sertanejo: "Sertanejo",
    funk: "Funk",
    mpb: "MPB",
    eletronica: "Electronic",
    classica: "Classical",
    carnaval: "Carnival",
    futebol: "Soccer",
    pagode: "Pagode & Samba",
    "eventos-gratuitos": "Free Events",
    "festas-e-shows": "Parties & Shows",
    "teatro-e-espetaculos": "Theater & Shows",
    "stand-up-comedy": "Stand-up Comedy",
    "cursos-e-workshops": "Courses & Workshops",
    "congressos-e-palestras": "Conferences & Talks",
    esportes: "Sports",
    "passeios-e-tours": "Tours & Sightseeing",
    gastronomia: "Gastronomy",
    "saude-e-bem-estar": "Health & Wellness",
    infantil: "Kids & Family",
    "religiao-e-espiritualidade": "Religion & Spirituality",
    "arte-cultura-e-lazer": "Art, Culture & Leisure",
    "games-e-geek": "Games & Geek",
    "moda-e-beleza": "Fashion & Beauty",
  },
  es: {
    rock: "Rock",
    pop: "Pop",
    sertanejo: "Sertanejo",
    funk: "Funk",
    mpb: "MPB",
    eletronica: "Electrónica",
    classica: "Clásica",
    carnaval: "Carnaval",
    futebol: "Fútbol",
    pagode: "Pagode y Samba",
    "eventos-gratuitos": "Eventos Gratis",
    "festas-e-shows": "Fiestas y Shows",
    "teatro-e-espetaculos": "Teatro y Espectáculos",
    "stand-up-comedy": "Stand-up Comedy",
    "cursos-e-workshops": "Cursos y Talleres",
    "congressos-e-palestras": "Congresos y Charlas",
    esportes: "Deportes",
    "passeios-e-tours": "Paseos y Tours",
    gastronomia: "Gastronomía",
    "saude-e-bem-estar": "Salud y Bienestar",
    infantil: "Infantil",
    "religiao-e-espiritualidade": "Religión y Espiritualidad",
    "arte-cultura-e-lazer": "Arte, Cultura y Ocio",
    "games-e-geek": "Games y Geek",
    "moda-e-beleza": "Moda y Belleza",
  },
};

export interface GenreCopyTranslation {
  subtitle: string;
  emptyHeadline: string;
  emptySubtitle: string;
}

export const GENRE_COPY_I18N: Record<
  Exclude<LangCode, "pt-BR">,
  Record<string, GenreCopyTranslation>
> = {
  en: {
    rock: {
      subtitle: "Live concerts, festivals, and bands",
      emptyHeadline: "No Rock shows published here yet",
      emptySubtitle:
        "The amps are warming up! Turn on the alert below to be the first to know when a Rock tour or festival opens ticket tiers.",
    },
    pop: {
      subtitle: "National and international tours",
      emptyHeadline: "No Pop shows scheduled in this region yet",
      emptySubtitle:
        "New national and international tours are coming soon with exclusive pre-sale on Moova Pass.",
    },
    sertanejo: {
      subtitle: "Sunsets, arenas, and classic country hits",
      emptyHeadline: "No Sertanejo shows published yet",
      emptySubtitle:
        "Stay tuned! As soon as the next sunset party or Sertanejo festival releases its first batch, you'll be notified.",
    },
    funk: {
      subtitle: "Street parties, MCs, and packed dancefloors",
      emptyHeadline: "No Funk parties or shows here yet",
      emptySubtitle:
        "The dancefloor is getting ready. Leave your email to get pre-sale alerts and guest list access for upcoming shows.",
    },
    mpb: {
      subtitle: "Acoustic sets, theaters, and classics",
      emptyHeadline: "No MPB performances open yet",
      emptySubtitle:
        "New acoustic shows, theater runs, and tributes are coming soon to the MOOVA lineup.",
    },
    eletronica: {
      subtitle: "Open air, clubs, and melodic techno",
      emptyHeadline: "No Electronic Music parties available yet",
      emptySubtitle:
        "Upcoming clubs and open-air festivals are joining the calendar soon. Sign up to grab early-bird tickets.",
    },
    classica: {
      subtitle: "Orchestras, concerts, and opera",
      emptyHeadline: "No Classical Music concerts scheduled yet",
      emptySubtitle:
        "New orchestra seasons, candlelight concerts, and operas with interactive seating maps are coming soon.",
    },
    carnaval: {
      subtitle: "Street blocks, VIP boxes, and rehearsals",
      emptyHeadline: "No Carnival blocks or VIP boxes open yet",
      emptySubtitle:
        "Pre-Carnival rehearsals and official VIP boxes will be released soon with Moovs cashback.",
    },
    futebol: {
      subtitle: "Big matches and packed stadiums",
      emptyHeadline: "No Soccer matches with open tickets yet",
      emptySubtitle:
        "As soon as the next official round or friendly match opens tickets and boxes, you'll get an alert here.",
    },
    pagode: {
      subtitle: "Live samba circles and lakeside sunsets",
      emptyHeadline: "No Pagode & Samba events open yet",
      emptySubtitle:
        "New samba circles, feijoada parties, and lakeside sunsets are joining the lineup soon.",
    },
  },
  es: {
    rock: {
      subtitle: "Conciertos, festivales y bandas en vivo",
      emptyHeadline: "Aún no hay shows de Rock publicados por aquí",
      emptySubtitle:
        "¡Los amplificadores se están calentando! Activa la alerta abajo para enterarte primero cuando una gira o festival de Rock abra lotes.",
    },
    pop: {
      subtitle: "Giras nacionales e internacionales",
      emptyHeadline: "Aún no hay shows Pop en cartelera en esta región",
      emptySubtitle:
        "Próximamente llegarán nuevas giras nacionales e internacionales con preventa exclusiva en Moova Pass.",
    },
    sertanejo: {
      subtitle: "Sunset, arenas y clásicos del género",
      emptyHeadline: "Aún no hay shows de Sertanejo publicados",
      emptySubtitle:
        "¡Mantente atento! Apenas el próximo sunset o festival sertanejo libere el primer lote, te avisaremos.",
    },
    funk: {
      subtitle: "Bailes, MCs y pista llena",
      emptyHeadline: "Aún no hay bailes ni shows de Funk por aquí",
      emptySubtitle:
        "La pista ya se está preparando. Deja tu correo para recibir avisos de preventa y lista amiga de los próximos bailes.",
    },
    mpb: {
      subtitle: "Acústicos, teatros y clásicos",
      emptyHeadline: "Aún no hay presentaciones de MPB abiertas",
      emptySubtitle:
        "Nuevos shows acústicos, temporadas en teatro y tributos llegan pronto a la programación de MOOVA.",
    },
    eletronica: {
      subtitle: "Open air, clubs y melodic techno",
      emptyHeadline: "Aún no hay fiestas de Música Electrónica disponibles",
      emptySubtitle:
        "Los próximos clubs y festivales open air están entrando en la agenda. Regístrate para asegurar el lote promocional.",
    },
    classica: {
      subtitle: "Orquestas, conciertos y ópera",
      emptyHeadline: "Aún no hay conciertos de Música Clásica en cartelera",
      emptySubtitle:
        "Próximamente nuevas temporadas de orquestas, conciertos a la luz de las velas y óperas con mapa de asientos numerados.",
    },
    carnaval: {
      subtitle: "Comparsas, palcos y ensayos",
      emptyHeadline: "Aún no hay bloques ni palcos de Carnaval abiertos",
      emptySubtitle:
        "Los ensayos de precarnaval y palcos oficiales se liberarán pronto con cashback Moovs.",
    },
    futebol: {
      subtitle: "Grandes partidos y estadios llenos",
      emptyHeadline: "Aún no hay partidos de Fútbol con entradas abiertas",
      emptySubtitle:
        "Apenas la próxima fecha o amistoso oficial libere entradas y palcos, recibirás la alerta aquí.",
    },
    pagode: {
      subtitle: "Ruedas en vivo y sunset junto al lago",
      emptyHeadline: "Aún no hay eventos de Pagode y Samba abiertos",
      emptySubtitle:
        "Nuevas ruedas de samba, feijoadas y sunsets junto al lago llegan pronto a la programación.",
    },
  },
};

export const GENRE_PAGE_I18N: Record<
  LangCode,
  {
    backHome: string;
    themeBadge: string;
    noEvents: string;
    oneEvent: string;
    manyEvents: (count: number) => string;
    officialLineup: string;
    availableEventsTitle: (label: string) => string;
    comingSoonBadge: string;
    emailPlaceholder: (label: string) => string;
    notifyBtn: string;
    exploreAllBtn: string;
    publishEventBtn: (label: string) => string;
    alertAlreadyExists: (email: string, label: string) => string;
    alertAutoFixed: (email: string, label: string) => string;
    alertActivated: (email: string, label: string) => string;
  }
> = {
  "pt-BR": {
    backHome: "Voltar para a Home",
    themeBadge: "Tema",
    noEvents: "Nenhum evento no momento",
    oneEvent: "1 evento encontrado",
    manyEvents: (count) => `${count} eventos encontrados`,
    officialLineup: "Programação oficial",
    availableEventsTitle: (label) => `Eventos de ${label} disponíveis`,
    comingSoonBadge: "Em breve na MOOVA",
    emailPlaceholder: (label) => `Seu e-mail para alertas de ${label}...`,
    notifyBtn: "Me avise",
    exploreAllBtn: "Explorar todos os eventos",
    publishEventBtn: (label) => `Publicar evento de ${label}`,
    alertAlreadyExists: (email, label) =>
      `O e-mail ${email} já está na lista do Agente de IA para ${label}!`,
    alertAutoFixed: (email, label) =>
      `Alerta ativado para ${email} (corrigido automaticamente)! Nosso Agente de IA avisará assim que abrir um evento de ${label}.`,
    alertActivated: (email, label) =>
      `Alerta ativado! ${email} entrou na lista do Agente de IA para ${label}.`,
  },
  en: {
    backHome: "Back to Home",
    themeBadge: "Theme",
    noEvents: "No events at the moment",
    oneEvent: "1 event found",
    manyEvents: (count) => `${count} events found`,
    officialLineup: "Official lineup",
    availableEventsTitle: (label) => `Available ${label} events`,
    comingSoonBadge: "Coming soon to MOOVA",
    emailPlaceholder: (label) => `Your email for ${label} alerts...`,
    notifyBtn: "Notify me",
    exploreAllBtn: "Explore all events",
    publishEventBtn: (label) => `Publish a ${label} event`,
    alertAlreadyExists: (email, label) =>
      `${email} is already on the AI Agent alert list for ${label}!`,
    alertAutoFixed: (email, label) =>
      `Alert activated for ${email} (auto-corrected)! Our AI Agent will notify you as soon as a ${label} event opens.`,
    alertActivated: (email, label) =>
      `Alert activated! ${email} joined the AI Agent alert list for ${label}.`,
  },
  es: {
    backHome: "Volver al Inicio",
    themeBadge: "Tema",
    noEvents: "Ningún evento por el momento",
    oneEvent: "1 evento encontrado",
    manyEvents: (count) => `${count} eventos encontrados`,
    officialLineup: "Programación oficial",
    availableEventsTitle: (label) => `Eventos de ${label} disponibles`,
    comingSoonBadge: "Próximamente en MOOVA",
    emailPlaceholder: (label) => `Tu correo para alertas de ${label}...`,
    notifyBtn: "Avísame",
    exploreAllBtn: "Explorar todos los eventos",
    publishEventBtn: (label) => `Publicar evento de ${label}`,
    alertAlreadyExists: (email, label) =>
      `¡El correo ${email} ya está en la lista del Agente de IA para ${label}!`,
    alertAutoFixed: (email, label) =>
      `¡Alerta activada para ${email} (corregido automáticamente)! Nuestro Agente de IA avisará apenas se abra un evento de ${label}.`,
    alertActivated: (email, label) =>
      `¡Alerta activada! ${email} entró en la lista del Agente de IA para ${label}.`,
  },
};

export interface EventDetailTranslations {
  loadingEvent: string;
  backHome: string;
  cashbackBadge: (percent: number) => string;
  viewOnMap: string;
  metaOfficialSite: string;
  metaWhatsappGroup: string;
  metaPastAlbum: string;
  metaDuration: string;
  metaAttraction: string;
  metaVibe: string;
  metaAge: string;
  metaVenue: string;
  pillTickets: string;
  pillBar: string;
  pillParking: string;
  pill360: string;
  squadWhoIsGoing: string;
  squadConfirmedSuffix: (names: string) => string;
  aboutEvent: string;
  lineupTitle: string;
  howToGetThere: string;
  legalPaymentNote: string;
  needHelpTitle: string;
  talkToUs: string;
  whatsappDailySub: string;
  chatOnWhatsapp: string;
  commonQuestions: string;
  whereAreMyTickets: string;
  transferTicket: string;
  cancellation: string;
  viewHelpCenter: string;
  ticketsAndTiers: string;
  stage360Btn: string;
  gpsTitle: string;
  gpsDefaultHint: string;
  gpsUnavailable: string;
  gpsChecking: string;
  gpsZeroActive: (meters: number) => string;
  gpsDistanceInfo: (km: string) => string;
  gpsDenied: string;
  gpsZeroBtnActive: string;
  gpsVerifyBtn: string;
  chooseSession: string;
  mainSession: string;
  extraSession: string;
  multiDayPassport: string;
  soldOut: string;
  lastUnits: (n: number) => string;
  availableRemaining: (n: number) => string;
  joinWaitlist: string;
  view360Short: string;
  decreaseQty: string;
  increaseQty: string;
  haveCoupon: string;
  couponPlaceholder: string;
  couponApplied: string;
  couponApply: string;
  barPresaleSummary: (count: number) => string;
  selectAtLeastOne: string;
  buyNowCta: (count: number, total: string) => string;
  termsPrefix: string;
  termsLink: string;
  termsMiddle: string;
  privacyLink: string;
  antiFraudBadge: string;
  freeTransferBadge: string;
  merchItemsAdded: (count: number) => string;
  mobileStickySummary: (tickets: number, barCount: number, hasParking: boolean) => string;
  checkoutBtn: string;
  waitlistEyebrow: string;
  waitlistSubtitle: string;
  closeBtn: string;
  gotItBtn: string;
  yourNameLabel: string;
  emailLabel: string;
  qtyLabel: string;
  savingBtn: string;
  joinWaitlistSubmit: string;
  waitlistSuccessMsg: (firstName: string, tierName: string) => string;
  pastGalleryTitle: string;
  visitorReviewsTitle: string;
  officialStoreTitle: string;
}

export const EVENT_DETAIL_I18N: Record<LangCode, EventDetailTranslations> = {
  "pt-BR": {
    loadingEvent: "Carregando evento...",
    backHome: "Voltar para Home",
    cashbackBadge: (p) => `Ganhe ${p}% de volta em Moovs`,
    viewOnMap: "Ver no Mapa",
    metaOfficialSite: "Site Oficial",
    metaWhatsappGroup: "Grupo WhatsApp",
    metaPastAlbum: "Álbum Anterior",
    metaDuration: "Duração",
    metaAttraction: "Atração",
    metaVibe: "Ambiente",
    metaAge: "Idade",
    metaVenue: "Local",
    pillTickets: "Ingressos",
    pillBar: "Bar do Evento (até 25% OFF)",
    pillParking: "Mapa de Estacionamento (-30%)",
    pill360: "Visão 360°",
    squadWhoIsGoing: "Quem vai do seu Moova Squad",
    squadConfirmedSuffix: (names) => `${names} e +68 pessoas confirmadas`,
    aboutEvent: "Sobre o Evento",
    lineupTitle: "Line-up & Programação",
    howToGetThere: "Como chegar ao evento.",
    legalPaymentNote:
      "Pagamento em até 10x no cartão ou Pix com aprovação na hora. Meia-entrada conforme Lei nº 12.933/2013 — apresente documento na entrada.",
    needHelpTitle: "Precisa de ajuda?",
    talkToUs: "Fale com a gente",
    whatsappDailySub: "Atendimento pelo WhatsApp, todos os dias",
    chatOnWhatsapp: "Chamar no WhatsApp",
    commonQuestions: "Dúvidas mais comuns",
    whereAreMyTickets: "Onde estão meus ingressos",
    transferTicket: "Transferir ingresso",
    cancellation: "Cancelamento",
    viewHelpCenter: "Ver central de ajuda",
    ticketsAndTiers: "Ingressos & Lotes",
    stage360Btn: "Visão 360° do Palco",
    gpsTitle: "Bilheteria Virtual GPS (Taxa Zero ≤ 300m)",
    gpsDefaultHint:
      "Chegou na porta do evento? Ative o GPS e compre sem taxa de conveniência.",
    gpsUnavailable: "Geolocalização indisponível neste navegador.",
    gpsChecking: "Verificando distância até a bilheteria...",
    gpsZeroActive: (m) => `Você está a ${m}m do evento! Taxa de conveniência ZERADA.`,
    gpsDistanceInfo: (km) => `Você está a ${km}km do local (taxa zero a até 300m).`,
    gpsDenied:
      "Permissão de GPS negada — mantenha a localização ativa perto da portaria.",
    gpsZeroBtnActive: "Taxa Zero Ativa ✓",
    gpsVerifyBtn: "Verificar GPS",
    chooseSession: "Escolha a Sessão",
    mainSession: "Sessão Principal",
    extraSession: "Sessão Extra • 22h",
    multiDayPassport: "Passaporte Multi-dia",
    soldOut: "Esgotado",
    lastUnits: (n) => `Últimas ${n} unidades`,
    availableRemaining: (n) => `Disponível (${n} restantes)`,
    joinWaitlist: "Entrar na Lista de Espera",
    view360Short: "Ver Visão 360°",
    decreaseQty: "Diminuir quantidade",
    increaseQty: "Aumentar quantidade",
    haveCoupon: "Tem um cupom de desconto?",
    couponPlaceholder: "Digite o cupom (ex: MOOVA10)",
    couponApplied: "Aplicado ✓",
    couponApply: "Aplicar",
    barPresaleSummary: (count) => `Bar Antecipado (${count}x)`,
    selectAtLeastOne: "Selecione ao menos 1 ingresso",
    buyNowCta: (count, total) => `Comprar agora (${count}x) • ${total}`,
    termsPrefix: "Ao prosseguir, você aceita os ",
    termsLink: "Termos de uso",
    termsMiddle: " e a ",
    privacyLink: "Privacidade",
    antiFraudBadge: "Ingresso nominal e antifraude",
    freeTransferBadge: "Transferência grátis",
    merchItemsAdded: (count) =>
      `+ ${count} ${count === 1 ? "item na Loja Oficial" : "itens na Loja Oficial"}`,
    mobileStickySummary: (tickets, barCount, hasParking) =>
      `${tickets}x ingresso${barCount > 0 ? ` • +${barCount} bar` : ""}${hasParking ? " • +estac." : ""}`,
    checkoutBtn: "Finalizar Compra",
    waitlistEyebrow: "Lista de Espera",
    waitlistSubtitle:
      "Seja avisado em primeira mão se abrir um novo lote ou devolução.",
    closeBtn: "Fechar",
    gotItBtn: "Ok, entendi",
    yourNameLabel: "Seu nome *",
    emailLabel: "E-mail *",
    qtyLabel: "Qtd.",
    savingBtn: "Salvando...",
    joinWaitlistSubmit: "Garantir meu lugar na lista",
    waitlistSuccessMsg: (firstName, tierName) =>
      `Pronto, ${firstName}! Você está na lista de espera para "${tierName}". Avisaremos assim que abrir vaga.`,
    pastGalleryTitle: "Galeria de Edições Anteriores",
    visitorReviewsTitle: "Avaliações Verificadas de Visitantes",
    officialStoreTitle: "Loja Oficial do Evento",
  },
  en: {
    loadingEvent: "Loading event...",
    backHome: "Back to Home",
    cashbackBadge: (p) => `Earn ${p}% back in Moovs`,
    viewOnMap: "View on Map",
    metaOfficialSite: "Official Website",
    metaWhatsappGroup: "WhatsApp Group",
    metaPastAlbum: "Past Edition Album",
    metaDuration: "Duration",
    metaAttraction: "Attraction",
    metaVibe: "Vibe",
    metaAge: "Age",
    metaVenue: "Venue",
    pillTickets: "Tickets",
    pillBar: "Event Bar (up to 25% OFF)",
    pillParking: "Parking Map (-30%)",
    pill360: "360° View",
    squadWhoIsGoing: "Who's going from your Moova Squad",
    squadConfirmedSuffix: (names) => `${names} and +68 confirmed guests`,
    aboutEvent: "About the Event",
    lineupTitle: "Lineup & Schedule",
    howToGetThere: "How to get to the venue.",
    legalPaymentNote:
      "Pay in up to 10x on credit card or instant Pix approval. Half-price tickets follow Brazilian Law 12.933/2013 — present valid ID at check-in.",
    needHelpTitle: "Need help?",
    talkToUs: "Talk to our team",
    whatsappDailySub: "WhatsApp support available every day",
    chatOnWhatsapp: "Chat on WhatsApp",
    commonQuestions: "Most common questions",
    whereAreMyTickets: "Where are my tickets",
    transferTicket: "Transfer a ticket",
    cancellation: "Refunds & cancellation",
    viewHelpCenter: "Visit Help Center",
    ticketsAndTiers: "Tickets & Tiers",
    stage360Btn: "360° Stage View",
    gpsTitle: "Virtual GPS Box Office (Zero Fee ≤ 300m)",
    gpsDefaultHint:
      "At the venue entrance? Enable GPS to buy with zero service fee.",
    gpsUnavailable: "Geolocation is unavailable in this browser.",
    gpsChecking: "Checking distance to the box office...",
    gpsZeroActive: (m) => `You are ${m}m from the venue! Service fee WAIVED.`,
    gpsDistanceInfo: (km) => `You are ${km}km away (zero fee within 300m).`,
    gpsDenied:
      "GPS permission denied — enable location near the venue entrance.",
    gpsZeroBtnActive: "Zero Fee Active ✓",
    gpsVerifyBtn: "Verify GPS",
    chooseSession: "Choose Session",
    mainSession: "Main Session",
    extraSession: "Extra Session • 10 PM",
    multiDayPassport: "Multi-day Pass",
    soldOut: "Sold Out",
    lastUnits: (n) => `Last ${n} tickets left`,
    availableRemaining: (n) => `Available (${n} remaining)`,
    joinWaitlist: "Join Waitlist",
    view360Short: "View 360°",
    decreaseQty: "Decrease quantity",
    increaseQty: "Increase quantity",
    haveCoupon: "Have a promo code?",
    couponPlaceholder: "Enter code (e.g. MOOVA10)",
    couponApplied: "Applied ✓",
    couponApply: "Apply",
    barPresaleSummary: (count) => `Pre-sale Bar (${count}x)`,
    selectAtLeastOne: "Select at least 1 ticket",
    buyNowCta: (count, total) => `Buy now (${count}x) • ${total}`,
    termsPrefix: "By continuing, you agree to our ",
    termsLink: "Terms of Use",
    termsMiddle: " and ",
    privacyLink: "Privacy Policy",
    antiFraudBadge: "Named anti-fraud ticket",
    freeTransferBadge: "Free ticket transfer",
    merchItemsAdded: (count) =>
      `+ ${count} ${count === 1 ? "item from Official Store" : "items from Official Store"}`,
    mobileStickySummary: (tickets, barCount, hasParking) =>
      `${tickets}x ticket${tickets === 1 ? "" : "s"}${barCount > 0 ? ` • +${barCount} bar` : ""}${hasParking ? " • +parking" : ""}`,
    checkoutBtn: "Checkout",
    waitlistEyebrow: "Waitlist",
    waitlistSubtitle:
      "Be the first to know if a new ticket batch or returned ticket opens up.",
    closeBtn: "Close",
    gotItBtn: "Got it",
    yourNameLabel: "Your name *",
    emailLabel: "Email *",
    qtyLabel: "Qty.",
    savingBtn: "Saving...",
    joinWaitlistSubmit: "Save my spot on the waitlist",
    waitlistSuccessMsg: (firstName, tierName) =>
      `All set, ${firstName}! You're on the waitlist for "${tierName}". We'll notify you as soon as a spot opens.`,
    pastGalleryTitle: "Past Editions Gallery",
    visitorReviewsTitle: "Verified Attendee Reviews",
    officialStoreTitle: "Official Event Merch Store",
  },
  es: {
    loadingEvent: "Cargando evento...",
    backHome: "Volver al Inicio",
    cashbackBadge: (p) => `Gana ${p}% de vuelta en Moovs`,
    viewOnMap: "Ver en el Mapa",
    metaOfficialSite: "Sitio Oficial",
    metaWhatsappGroup: "Grupo WhatsApp",
    metaPastAlbum: "Álbum Anterior",
    metaDuration: "Duración",
    metaAttraction: "Atracción",
    metaVibe: "Ambiente",
    metaAge: "Edad",
    metaVenue: "Lugar",
    pillTickets: "Entradas",
    pillBar: "Bar del Evento (hasta 25% OFF)",
    pillParking: "Mapa de Estacionamiento (-30%)",
    pill360: "Vista 360°",
    squadWhoIsGoing: "Quién va de tu Moova Squad",
    squadConfirmedSuffix: (names) => `${names} y +68 personas confirmadas`,
    aboutEvent: "Sobre el Evento",
    lineupTitle: "Line-up y Programación",
    howToGetThere: "Cómo llegar al evento.",
    legalPaymentNote:
      "Pago en hasta 10 cuotas con tarjeta o Pix con aprobación inmediata. Media entrada según Ley nº 12.933/2013 — presenta documento al ingresar.",
    needHelpTitle: "¿Necesitas ayuda?",
    talkToUs: "Habla con nosotros",
    whatsappDailySub: "Atención por WhatsApp, todos los días",
    chatOnWhatsapp: "Escribir por WhatsApp",
    commonQuestions: "Preguntas frecuentes",
    whereAreMyTickets: "Dónde están mis entradas",
    transferTicket: "Transferir entrada",
    cancellation: "Cancelación",
    viewHelpCenter: "Ver centro de ayuda",
    ticketsAndTiers: "Entradas y Lotes",
    stage360Btn: "Vista 360° del Escenario",
    gpsTitle: "Taquilla Virtual GPS (Tasa Cero ≤ 300m)",
    gpsDefaultHint:
      "¿Llegaste a la puerta del evento? Activa el GPS y compra sin cargo por servicio.",
    gpsUnavailable: "Geolocalización no disponible en este navegador.",
    gpsChecking: "Verificando distancia hasta la taquilla...",
    gpsZeroActive: (m) => `¡Estás a ${m}m del evento! Cargo por servicio CERO.`,
    gpsDistanceInfo: (km) => `Estás a ${km}km del lugar (tasa cero hasta 300m).`,
    gpsDenied:
      "Permiso de GPS denegado — mantén la ubicación activa cerca de la entrada.",
    gpsZeroBtnActive: "Tasa Cero Activa ✓",
    gpsVerifyBtn: "Verificar GPS",
    chooseSession: "Elige la Función",
    mainSession: "Función Principal",
    extraSession: "Función Extra • 22h",
    multiDayPassport: "Pasaporte Multidía",
    soldOut: "Agotado",
    lastUnits: (n) => `Últimas ${n} unidades`,
    availableRemaining: (n) => `Disponible (${n} restantes)`,
    joinWaitlist: "Unirse a la Lista de Espera",
    view360Short: "Ver Vista 360°",
    decreaseQty: "Disminuir cantidad",
    increaseQty: "Aumentar cantidad",
    haveCoupon: "¿Tienes un cupón de descuento?",
    couponPlaceholder: "Ingresa el cupón (ej: MOOVA10)",
    couponApplied: "Aplicado ✓",
    couponApply: "Aplicar",
    barPresaleSummary: (count) => `Bar Anticipado (${count}x)`,
    selectAtLeastOne: "Selecciona al menos 1 entrada",
    buyNowCta: (count, total) => `Comprar ahora (${count}x) • ${total}`,
    termsPrefix: "Al continuar, aceptas los ",
    termsLink: "Términos de uso",
    termsMiddle: " y la ",
    privacyLink: "Privacidad",
    antiFraudBadge: "Entrada nominal y antifraude",
    freeTransferBadge: "Transferencia gratis",
    merchItemsAdded: (count) =>
      `+ ${count} ${count === 1 ? "artículo en Tienda Oficial" : "artículos en Tienda Oficial"}`,
    mobileStickySummary: (tickets, barCount, hasParking) =>
      `${tickets}x entrada${tickets === 1 ? "" : "s"}${barCount > 0 ? ` • +${barCount} bar` : ""}${hasParking ? " • +estac." : ""}`,
    checkoutBtn: "Finalizar Compra",
    waitlistEyebrow: "Lista de Espera",
    waitlistSubtitle:
      "Recibe aviso primero si se abre un nuevo lote o devolución.",
    closeBtn: "Cerrar",
    gotItBtn: "Entendido",
    yourNameLabel: "Tu nombre *",
    emailLabel: "Correo *",
    qtyLabel: "Cant.",
    savingBtn: "Guardando...",
    joinWaitlistSubmit: "Asegurar mi lugar en la lista",
    waitlistSuccessMsg: (firstName, tierName) =>
      `¡Listo, ${firstName}! Estás en la lista de espera para "${tierName}". Te avisaremos apenas haya cupo.`,
    pastGalleryTitle: "Galería de Ediciones Anteriores",
    visitorReviewsTitle: "Reseñas Verificadas de Asistentes",
    officialStoreTitle: "Tienda Oficial del Evento",
  },
};
