import type { LangCode } from "./types";

export interface MobileTranslations {
  tabs: {
    explore: string;
    wallet: string;
    squad: string;
    doorCheckin: string;
    profile: string;
  };
  explore: {
    greeting: (name: string) => string;
    searchPlaceholder: string;
    categoriesAll: string;
    featuredEyebrow: string;
    featuredTitle: string;
    buyIn3Taps: string;
    fromPrice: string;
    cashbackTag: (moovs: number) => string;
    noEventsFound: string;
    checkoutStep1: string;
    checkoutStep2: string;
    checkoutStep3: string;
    confirmPayBtn: string;
    ticketConfirmedTitle: string;
    goToWalletBtn: string;
  };
  wallet: {
    title: string;
    subtitle: string;
    dynamicQrBadge: string;
    refreshesIn: (sec: number) => string;
    transferBtn: string;
    resellBtn: string;
    cashlessBalance: string;
    topUpPix: string;
  };
  squad: {
    title: string;
    subtitle: string;
    activePolls: string;
    splitBill: string;
    voteNow: string;
  };
  door: {
    title: string;
    subtitle: string;
    offlineReady: string;
    syncedQueue: (count: number) => string;
    scanQrBtn: string;
    tapNfcBtn: string;
  };
  profile: {
    title: string;
    languageSectionTitle: string;
    languageSectionSub: string;
    passActive: string;
    biometricsVerified: string;
    signOut: string;
  };
}

export const MOBILE_I18N: Record<LangCode, MobileTranslations> = {
  "pt-BR": {
    tabs: {
      explore: "Explorar",
      wallet: "Carteira",
      squad: "Minha Galera",
      doorCheckin: "Portaria",
      profile: "Perfil",
    },
    explore: {
      greeting: (name) => `Olá, ${name} 👋`,
      searchPlaceholder: "Buscar shows, DJs, locais em BSB...",
      categoriesAll: "Todos",
      featuredEyebrow: "EM ALTA NESTA SEMANA",
      featuredTitle: "Experiências ao vivo",
      buyIn3Taps: "Comprar em 3 toques",
      fromPrice: "A partir de",
      cashbackTag: (m) => `+${m} Moovs de volta`,
      noEventsFound: "Nenhum evento encontrado para este filtro.",
      checkoutStep1: "1. Escolha seu lote",
      checkoutStep2: "2. Pagamento rápido",
      checkoutStep3: "3. Ingresso emitido!",
      confirmPayBtn: "Confirmar & Gerar QR",
      ticketConfirmedTitle: "Ingresso garantido na Carteira!",
      goToWalletBtn: "Abrir Carteira Digital",
    },
    wallet: {
      title: "Minha Carteira",
      subtitle: "QR Code antifraude renovado a cada 15 segundos + NFC",
      dynamicQrBadge: "QR Dinâmico TOTP Ativo",
      refreshesIn: (s) => `Renova em ${s}s`,
      transferBtn: "Transferir",
      resellBtn: "Revender",
      cashlessBalance: "Saldo Cashless & Moovs",
      topUpPix: "Recarregar via Pix",
    },
    squad: {
      title: "Minha Galera",
      subtitle: "Enquetes de rolê e rateio automático via Pix",
      activePolls: "Enquetes Ativas",
      splitBill: "Rateio do Grupo",
      voteNow: "Votar agora",
    },
    door: {
      title: "Portaria & PDV Offline",
      subtitle: "Validação TOTP sem internet com sincronização SQLite",
      offlineReady: "Modo Offline-First Ativo",
      syncedQueue: (c) => `${c} leituras pendentes de sync`,
      scanQrBtn: "Ler QR Code",
      tapNfcBtn: "Cobrar por Aproximação (NFC)",
    },
    profile: {
      title: "Meu Perfil",
      languageSectionTitle: "Idioma do App",
      languageSectionSub: "Altera instantaneamente todas as abas e eventos (@moova/i18n)",
      passActive: "Assinante Moova Pass VIP",
      biometricsVerified: "Biometria Facial Verificada",
      signOut: "Sair da conta",
    },
  },
  en: {
    tabs: {
      explore: "Explore",
      wallet: "Wallet",
      squad: "My Squad",
      doorCheckin: "Door POS",
      profile: "Profile",
    },
    explore: {
      greeting: (name) => `Hi, ${name} 👋`,
      searchPlaceholder: "Search concerts, DJs, venues in BSB...",
      categoriesAll: "All",
      featuredEyebrow: "TRENDING THIS WEEK",
      featuredTitle: "Live experiences",
      buyIn3Taps: "Buy in 3 taps",
      fromPrice: "Starting at",
      cashbackTag: (m) => `+${m} Moovs cashback`,
      noEventsFound: "No events found for this filter.",
      checkoutStep1: "1. Pick your tier",
      checkoutStep2: "2. Fast payment",
      checkoutStep3: "3. Ticket issued!",
      confirmPayBtn: "Confirm & Generate QR",
      ticketConfirmedTitle: "Ticket added to your Wallet!",
      goToWalletBtn: "Open Digital Wallet",
    },
    wallet: {
      title: "My Wallet",
      subtitle: "Anti-fraud QR Code refreshed every 15 seconds + NFC",
      dynamicQrBadge: "Dynamic TOTP QR Active",
      refreshesIn: (s) => `Refreshes in ${s}s`,
      transferBtn: "Transfer",
      resellBtn: "Resell",
      cashlessBalance: "Cashless & Moovs Balance",
      topUpPix: "Top up via Pix",
    },
    squad: {
      title: "My Squad",
      subtitle: "Group event polls and instant split payments",
      activePolls: "Active Polls",
      splitBill: "Squad Split",
      voteNow: "Vote now",
    },
    door: {
      title: "Door Check-in & Offline POS",
      subtitle: "Offline TOTP validation with local sync queue",
      offlineReady: "Offline-First Mode Active",
      syncedQueue: (c) => `${c} scans pending sync`,
      scanQrBtn: "Scan QR Code",
      tapNfcBtn: "Tap to Pay (NFC)",
    },
    profile: {
      title: "My Profile",
      languageSectionTitle: "App Language",
      languageSectionSub: "Instantly updates all tabs and events (@moova/i18n)",
      passActive: "Moova Pass VIP Member",
      biometricsVerified: "Facial Biometrics Verified",
      signOut: "Sign out",
    },
  },
  es: {
    tabs: {
      explore: "Explorar",
      wallet: "Billetera",
      squad: "Mi Grupo",
      doorCheckin: "Puerta POS",
      profile: "Perfil",
    },
    explore: {
      greeting: (name) => `Hola, ${name} 👋`,
      searchPlaceholder: "Buscar shows, DJs, locales en BSB...",
      categoriesAll: "Todos",
      featuredEyebrow: "DESTACADOS DE LA SEMANA",
      featuredTitle: "Experiencias en vivo",
      buyIn3Taps: "Comprar en 3 toques",
      fromPrice: "Desde",
      cashbackTag: (m) => `+${m} Moovs de vuelta`,
      noEventsFound: "No se encontraron eventos para este filtro.",
      checkoutStep1: "1. Elige tu lote",
      checkoutStep2: "2. Pago rápido",
      checkoutStep3: "3. ¡Entrada emitida!",
      confirmPayBtn: "Confirmar y Generar QR",
      ticketConfirmedTitle: "¡Entrada guardada en tu Billetera!",
      goToWalletBtn: "Abrir Billetera Digital",
    },
    wallet: {
      title: "Mi Billetera",
      subtitle: "Código QR antifraude renovado cada 15 segundos + NFC",
      dynamicQrBadge: "QR Dinámico TOTP Activo",
      refreshesIn: (s) => `Se renueva en ${s}s`,
      transferBtn: "Transferir",
      resellBtn: "Revender",
      cashlessBalance: "Saldo Cashless y Moovs",
      topUpPix: "Recargar con Pix",
    },
    squad: {
      title: "Mi Grupo",
      subtitle: "Encuestas de salida y división automática de pagos",
      activePolls: "Encuestas Activas",
      splitBill: "Pago Dividido",
      voteNow: "Votar ahora",
    },
    door: {
      title: "Puerta y POS Offline",
      subtitle: "Validación TOTP sin conexión con cola local",
      offlineReady: "Modo Offline-First Activo",
      syncedQueue: (c) => `${c} lecturas pendientes de sincronizar`,
      scanQrBtn: "Escanear Código QR",
      tapNfcBtn: "Cobrar sin Contacto (NFC)",
    },
    profile: {
      title: "Mi Perfil",
      languageSectionTitle: "Idioma de la App",
      languageSectionSub: "Actualiza al instante todas las pestañas y eventos (@moova/i18n)",
      passActive: "Miembro Moova Pass VIP",
      biometricsVerified: "Biometría Facial Verificada",
      signOut: "Cerrar sesión",
    },
  },
};
