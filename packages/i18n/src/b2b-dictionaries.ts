import type { LangCode } from "./types";

export interface AdminTranslations {
  backToPortal: string;
  controlTowerBadge: string;
  title: string;
  subtitle: string;
  autoTranslateActiveBadge: string;
  tabs: {
    OVERVIEW: string;
    FEES: string;
    PARTNERS: string;
    CMS: string;
    EMAIL: string;
    OAUTH_VPS: string;
    SAFETY: string;
    CONTENT_AGENT: string;
    AI_ALERTS: string;
  };
  kpis: {
    gmv30d: string;
    netPlatformRevenue: string;
    moovsIssued: string;
    activePasses: string;
  };
  cms: {
    publishGuideTitle: string;
    publishGuideSub: string;
    guideTitleLabel: string;
    guideTitlePlaceholder: string;
    guideSummaryLabel: string;
    guideSummaryPlaceholder: string;
    publishBtn: string;
    publishingBtn: string;
    autoTranslatedToast: (slug: string) => string;
  };
}

export const ADMIN_I18N: Record<LangCode, AdminTranslations> = {
  "pt-BR": {
    backToPortal: "Voltar ao Portal",
    controlTowerBadge: "Super Admin • Torre de Controle",
    title: "Torre de Controle MOOVA",
    subtitle:
      "GMV consolidado, split por parceiro, curadoria editorial com tradução automática (EN/ES) e segurança antifraude.",
    autoTranslateActiveBadge: "Auto-i18n EN/ES Ativo",
    tabs: {
      OVERVIEW: "Visão Geral & Reserva",
      FEES: "Split & Taxas (%)",
      PARTNERS: "Aprovação de Parceiros",
      CMS: "CMS Editorial & Banners",
      EMAIL: "Conector de E-mail",
      OAUTH_VPS: "OAuth & Cofre VPS",
      SAFETY: "Moderação & Antifraude",
      CONTENT_AGENT: "Agente Editorial IA",
      AI_ALERTS: "Alertas de Temas IA",
    },
    kpis: {
      gmv30d: "GMV Total (30 dias)",
      netPlatformRevenue: "Receita Líquida Moova (Taxas)",
      moovsIssued: "Cashback Moovs Emitido",
      activePasses: "Assinantes Moova Pass",
    },
    cms: {
      publishGuideTitle: "Publicar Novo Guia Editorial",
      publishGuideSub:
        "Ao publicar em português, o backend gera e salva automaticamente as versões em Inglês e Espanhol.",
      guideTitleLabel: "Título do Guia",
      guideTitlePlaceholder: "Ex: Os 7 melhores rooftops em Brasília",
      guideSummaryLabel: "Resumo Curto",
      guideSummaryPlaceholder: "Destaques, bairros e benefícios Moova Pass...",
      publishBtn: "Publicar Guia (PT + Auto EN/ES)",
      publishingBtn: "Traduzindo & Publicando...",
      autoTranslatedToast: (slug) =>
        `Guia "${slug}" publicado com tradução automática em EN e ES!`,
    },
  },
  en: {
    backToPortal: "Back to Portal",
    controlTowerBadge: "Super Admin • Control Tower",
    title: "MOOVA Control Tower",
    subtitle:
      "Consolidated GMV, partner fee splits, editorial curation with automatic EN/ES translation, and anti-fraud operations.",
    autoTranslateActiveBadge: "Auto-i18n EN/ES Active",
    tabs: {
      OVERVIEW: "Overview & Reserve",
      FEES: "Splits & Fees (%)",
      PARTNERS: "Partner Approvals",
      CMS: "Editorial CMS & Banners",
      EMAIL: "Email Connector",
      OAUTH_VPS: "OAuth & VPS Vault",
      SAFETY: "Safety & Anti-Fraud",
      CONTENT_AGENT: "AI Content Agent",
      AI_ALERTS: "AI Theme Alerts",
    },
    kpis: {
      gmv30d: "Total GMV (30 days)",
      netPlatformRevenue: "Net Moova Fee Revenue",
      moovsIssued: "Moovs Cashback Issued",
      activePasses: "Active Moova Pass Members",
    },
    cms: {
      publishGuideTitle: "Publish New Editorial Guide",
      publishGuideSub:
        "Write once — the backend automatically generates and stores English and Spanish translations.",
      guideTitleLabel: "Guide Title",
      guideTitlePlaceholder: "E.g. Top 7 sunset rooftops in Brasília",
      guideSummaryLabel: "Short Summary",
      guideSummaryPlaceholder: "Highlights, neighborhoods, and Moova Pass perks...",
      publishBtn: "Publish Guide (PT + Auto EN/ES)",
      publishingBtn: "Translating & Publishing...",
      autoTranslatedToast: (slug) =>
        `Guide "${slug}" published with automatic EN & ES translations!`,
    },
  },
  es: {
    backToPortal: "Volver al Portal",
    controlTowerBadge: "Super Admin • Torre de Control",
    title: "Torre de Control MOOVA",
    subtitle:
      "GMV consolidado, split por socio, curaduría editorial con traducción automática (EN/ES) y seguridad antifraude.",
    autoTranslateActiveBadge: "Auto-i18n EN/ES Activo",
    tabs: {
      OVERVIEW: "Resumen y Reserva",
      FEES: "Split y Comisiones (%)",
      PARTNERS: "Aprobación de Socios",
      CMS: "CMS Editorial y Banners",
      EMAIL: "Conector de Correo",
      OAUTH_VPS: "OAuth y Bóveda VPS",
      SAFETY: "Moderación y Antifraude",
      CONTENT_AGENT: "Agente Editorial IA",
      AI_ALERTS: "Alertas de Temas IA",
    },
    kpis: {
      gmv30d: "GMV Total (30 días)",
      netPlatformRevenue: "Ingresos Netos Moova (Tasas)",
      moovsIssued: "Cashback Moovs Emitido",
      activePasses: "Suscriptores Moova Pass",
    },
    cms: {
      publishGuideTitle: "Publicar Nueva Guía Editorial",
      publishGuideSub:
        "Al publicar, el backend genera y guarda automáticamente las versiones en Inglés y Español.",
      guideTitleLabel: "Título de la Guía",
      guideTitlePlaceholder: "Ej: Los 7 mejores rooftops en Brasilia",
      guideSummaryLabel: "Resumen Corto",
      guideSummaryPlaceholder: "Destacados, barrios y beneficios Moova Pass...",
      publishBtn: "Publicar Guía (PT + Auto EN/ES)",
      publishingBtn: "Traduciendo y Publicando...",
      autoTranslatedToast: (slug) =>
        `¡Guía "${slug}" publicada con traducción automática en EN y ES!`,
    },
  },
};

export interface PartnerTranslations {
  backToPortal: string;
  badge: string;
  title: string;
  subtitle: string;
  autoTranslateHint: string;
  newEventCta: string;
  exportBorderoBtn: string;
  topTabs: {
    EVENTS: string;
    BAR_PDV: string;
    MERCH_STORE: string;
    MOOVA_FOTOS: string;
    COUPONS: string;
    CRM_GROWTH: string;
    COURTESY_FISCAL: string;
    WHITE_LABEL: string;
    MY_PAGE: string;
    MARKETING: string;
    ANALYTICS: string;
    FINANCE: string;
  };
  sideSections: {
    OVERVIEW: string;
    SALES: string;
    DEMOGRAPHICS: string;
    TRAFFIC: string;
    RESERVATIONS: string;
  };
  quickTranslateBox: {
    title: string;
    subtitle: string;
    eventTitlePlaceholder: string;
    eventDescPlaceholder: string;
    saveAndTranslateBtn: string;
    translatingBtn: string;
    savedBadge: string;
    previewEnLabel: string;
    previewEsLabel: string;
  };
}

export const PARTNER_I18N: Record<LangCode, PartnerTranslations> = {
  "pt-BR": {
    backToPortal: "Ver Portal B2C",
    badge: "Painel do Parceiro B2B",
    title: "Central do Produtor & Restaurante",
    subtitle:
      "Lotes automáticos, Bar Digital, Estacionamento, Split em tempo real e tradução automática EN/ES ao publicar.",
    autoTranslateHint: "Tudo que você criar já é traduzido automaticamente para EN e ES",
    newEventCta: "Novo Evento (Auto EN/ES)",
    exportBorderoBtn: "Exportar Borderô",
    topTabs: {
      EVENTS: "Eventos & Lotes",
      BAR_PDV: "Bar Digital & PDV",
      MERCH_STORE: "Loja & Merch",
      MOOVA_FOTOS: "MOOVA Fotos IA",
      COUPONS: "Cupons & Promoters",
      CRM_GROWTH: "CRM & Audiência",
      COURTESY_FISCAL: "Cortesias & NFC-e",
      WHITE_LABEL: "White Label",
      MY_PAGE: "Minha Vitrine",
      MARKETING: "Pixels & Tráfego",
      ANALYTICS: "Relatórios BI",
      FINANCE: "Financeiro & Split",
    },
    sideSections: {
      OVERVIEW: "Visão Geral",
      SALES: "Vendas & Lotes",
      DEMOGRAPHICS: "Público & Idade",
      TRAFFIC: "Origem de Tráfego",
      RESERVATIONS: "Reservas & Mesas",
    },
    quickTranslateBox: {
      title: "Publicação Rápida com Auto-Tradução (PT → EN + ES)",
      subtitle:
        "Cadastre o evento em português: o motor de i18n da Moova gera e salva automaticamente título, categoria, descrição e lotes em Inglês e Espanhol no banco.",
      eventTitlePlaceholder: "Nome do evento (ex: Sunset Lago Sul — Edição Verão)",
      eventDescPlaceholder: "Descrição do evento, atrações e experiência...",
      saveAndTranslateBtn: "Salvar & Traduzir Automaticamente",
      translatingBtn: "Gerando EN + ES...",
      savedBadge: "Salvo no banco com traduções EN/ES ✓",
      previewEnLabel: "Prévia automática em Inglês (/us)",
      previewEsLabel: "Prévia automática em Espanhol (/es)",
    },
  },
  en: {
    backToPortal: "View B2C Portal",
    badge: "B2B Partner Dashboard",
    title: "Producer & Venue Hub",
    subtitle:
      "Auto-turning ticket tiers, Pre-sale Bar, Parking Maps, real-time Splits, and automatic EN/ES translation on save.",
    autoTranslateHint: "Everything you create is automatically translated to EN & ES",
    newEventCta: "New Event (Auto EN/ES)",
    exportBorderoBtn: "Export Settlement",
    topTabs: {
      EVENTS: "Events & Tiers",
      BAR_PDV: "Digital Bar & POS",
      MERCH_STORE: "Merch Store",
      MOOVA_FOTOS: "MOOVA AI Photos",
      COUPONS: "Promo Codes & Affiliates",
      CRM_GROWTH: "CRM & Audience",
      COURTESY_FISCAL: "Comps & Tax Invoices",
      WHITE_LABEL: "White Label",
      MY_PAGE: "Public Storefront",
      MARKETING: "Pixels & Attribution",
      ANALYTICS: "BI Analytics",
      FINANCE: "Payouts & Splits",
    },
    sideSections: {
      OVERVIEW: "Overview",
      SALES: "Sales & Batches",
      DEMOGRAPHICS: "Audience & Age",
      TRAFFIC: "Traffic Sources",
      RESERVATIONS: "Table Reservations",
    },
    quickTranslateBox: {
      title: "Quick Publish with Auto-Translation (PT → EN + ES)",
      subtitle:
        "Write your event in Portuguese: Moova's i18n engine automatically generates and stores English and Spanish versions in the database.",
      eventTitlePlaceholder: "Event title (e.g. Lago Sul Sunset — Summer Edition)",
      eventDescPlaceholder: "Event description, lineup, and experience...",
      saveAndTranslateBtn: "Save & Auto-Translate",
      translatingBtn: "Generating EN + ES...",
      savedBadge: "Saved with EN/ES translations ✓",
      previewEnLabel: "Automatic English Preview (/us)",
      previewEsLabel: "Automatic Spanish Preview (/es)",
    },
  },
  es: {
    backToPortal: "Ver Portal B2C",
    badge: "Panel del Socio B2B",
    title: "Central del Productor y Restaurante",
    subtitle:
      "Lotes automáticos, Bar Digital, Estacionamiento, Split en tiempo real y traducción automática EN/ES al guardar.",
    autoTranslateHint: "Todo lo que creas se traduce automáticamente a EN y ES",
    newEventCta: "Nuevo Evento (Auto EN/ES)",
    exportBorderoBtn: "Exportar Liquidación",
    topTabs: {
      EVENTS: "Eventos y Lotes",
      BAR_PDV: "Bar Digital y POS",
      MERCH_STORE: "Tienda y Merch",
      MOOVA_FOTOS: "MOOVA Fotos IA",
      COUPONS: "Cupones y Promotores",
      CRM_GROWTH: "CRM y Audiencia",
      COURTESY_FISCAL: "Cortesías y Facturación",
      WHITE_LABEL: "White Label",
      MY_PAGE: "Mi Vitrina",
      MARKETING: "Píxeles y Tráfico",
      ANALYTICS: "Reportes BI",
      FINANCE: "Finanzas y Split",
    },
    sideSections: {
      OVERVIEW: "Resumen General",
      SALES: "Ventas y Lotes",
      DEMOGRAPHICS: "Público y Edad",
      TRAFFIC: "Fuentes de Tráfico",
      RESERVATIONS: "Reservas y Mesas",
    },
    quickTranslateBox: {
      title: "Publicación Rápida con Auto-Traducción (PT → EN + ES)",
      subtitle:
        "Escribe tu evento en portugués: el motor i18n de Moova genera y guarda automáticamente las versiones en Inglés y Español.",
      eventTitlePlaceholder: "Nombre del evento (ej: Sunset Lago Sul — Edición Verano)",
      eventDescPlaceholder: "Descripción del evento, artistas y experiencia...",
      saveAndTranslateBtn: "Guardar y Traducir Automáticamente",
      translatingBtn: "Generando EN + ES...",
      savedBadge: "Guardado con traducciones EN/ES ✓",
      previewEnLabel: "Vista previa automática en Inglés (/us)",
      previewEsLabel: "Vista previa automática en Español (/es)",
    },
  },
};
