export const moovaTheme = {
  /**
   * Dark Mode Nativo (#0A0A0C) — Padrão para Eventos, Shows, Festas e Baladas (estética Shotgun)
   */
  nightlife: {
    background: '#0A0A0C',
    surface: '#141418',
    surfaceElevated: '#1D1D24',
    border: '#272730',
    textPrimary: '#FAFAFC',
    textSecondary: '#A1A1AA',
    accentNeon: '#7C3AED',   // Roxo neon
    accentPulse: '#EC4899',  // Magenta vibrante
    accentLime: '#A3E635',   // Verde check-in / Moovs
  },
  /**
   * Light/Editorial Mode — Padrão para Guia Gastronômico, Restaurantes, Teatros e Listas (estética DeBoa)
   */
  editorial: {
    background: '#FAF9F6',
    surface: '#FFFFFF',
    surfaceSubtle: '#F4F3EF',
    border: '#E7E5E0',
    textPrimary: '#141416',
    textSecondary: '#52525B',
    accentBrand: '#6D28D9',
    accentGold: '#D97706',   // Selo avaliação verificada / Moova Pass
    accentSuccess: '#16A34A',
  },
} as const;

export type MoovaThemeMode = keyof typeof moovaTheme;
