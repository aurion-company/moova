import { GENRE_CATEGORIES } from "@/lib/genres-data";
import { analyzeAndFixEmail } from "@/lib/email-hygiene";

export interface UnifiedThemeCategory {
  slug: string;
  label: string;
  group: "GENERO" | "HOME";
}

export const HOME_EXTRA_CATEGORIES: UnifiedThemeCategory[] = [
  { slug: "eventos-gratuitos", label: "Eventos gratuitos", group: "HOME" },
  { slug: "festas-e-shows", label: "Festas e Shows", group: "HOME" },
  { slug: "teatro-e-espetaculos", label: "Teatro e Espetáculos", group: "HOME" },
  { slug: "stand-up-comedy", label: "Stand-up Comedy", group: "HOME" },
  { slug: "cursos-e-workshops", label: "Cursos e Workshops", group: "HOME" },
  { slug: "congressos-e-palestras", label: "Congressos e Palestras", group: "HOME" },
  { slug: "esportes", label: "Esportes", group: "HOME" },
  { slug: "passeios-e-tours", label: "Passeios e Tours", group: "HOME" },
  { slug: "gastronomia", label: "Gastronomia", group: "HOME" },
  { slug: "saude-e-bem-estar", label: "Saúde e Bem-estar", group: "HOME" },
  { slug: "infantil", label: "Infantil", group: "HOME" },
  { slug: "religiao-e-espiritualidade", label: "Religião e Espiritualidade", group: "HOME" },
  { slug: "arte-cultura-e-lazer", label: "Arte, Cultura e Lazer", group: "HOME" },
  { slug: "games-e-geek", label: "Games e Geek", group: "HOME" },
  { slug: "moda-e-beleza", label: "Moda e Beleza", group: "HOME" },
];

export const ALL_HOME_AND_GENRE_CATEGORIES: UnifiedThemeCategory[] = [
  ...GENRE_CATEGORIES.map((g) => ({
    slug: g.slug,
    label: g.label,
    group: "GENERO" as const,
  })),
  ...HOME_EXTRA_CATEGORIES,
];

export interface ThemeAlertSubscriber {
  id: string;
  email: string;
  originalEmail?: string;
  autoFixed?: boolean;
  themeSlug: string;
  themeLabel: string;
  status: "ACTIVE" | "PAUSED";
  dispatchesCount: number;
  lastDispatchedAt?: string;
  createdAt: string;
}

const STORAGE_KEY = "moova-ai-theme-alerts-v1";

const SEED_SUBSCRIBERS: ThemeAlertSubscriber[] = [
  {
    id: "alert-seed-1",
    email: "rafael.rock@gmail.com",
    themeSlug: "rock",
    themeLabel: "Rock",
    status: "ACTIVE",
    dispatchesCount: 1,
    lastDispatchedAt: "2026-12-21T14:00:00-03:00",
    createdAt: "2026-12-20T18:30:00-03:00",
  },
  {
    id: "alert-seed-2",
    email: "juliana.pop@hotmail.com",
    themeSlug: "pop",
    themeLabel: "Pop",
    status: "ACTIVE",
    dispatchesCount: 0,
    createdAt: "2026-12-21T10:15:00-03:00",
  },
  {
    id: "alert-seed-3",
    email: "pedro.baile@gmail.com",
    originalEmail: "pedro.baile@gmial.com",
    autoFixed: true,
    themeSlug: "funk",
    themeLabel: "Funk",
    status: "ACTIVE",
    dispatchesCount: 0,
    createdAt: "2026-12-22T09:40:00-03:00",
  },
  {
    id: "alert-seed-4",
    email: "bianca.teatro@outlook.com",
    themeSlug: "stand-up-comedy",
    themeLabel: "Stand-up Comedy",
    status: "ACTIVE",
    dispatchesCount: 2,
    lastDispatchedAt: "2026-12-22T12:00:00-03:00",
    createdAt: "2026-12-19T21:10:00-03:00",
  },
];

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("moova-theme-alerts-change"));
  }
}

export function loadThemeAlerts(): ThemeAlertSubscriber[] {
  if (typeof window === "undefined") return SEED_SUBSCRIBERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_SUBSCRIBERS));
      return SEED_SUBSCRIBERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_SUBSCRIBERS;
  } catch {
    return SEED_SUBSCRIBERS;
  }
}

function saveThemeAlerts(list: ThemeAlertSubscriber[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // WebView restrito
  }
  notifyChange();
}

export function addThemeAlertSubscriber(
  rawEmail: string,
  themeSlug: string,
  themeLabel: string
): { subscriber: ThemeAlertSubscriber; alreadyExists: boolean } {
  const checked = analyzeAndFixEmail(rawEmail);
  const cleanEmail = (checked.normalized || rawEmail).trim().toLowerCase();
  const current = loadThemeAlerts();

  const existing = current.find(
    (s) => s.email === cleanEmail && s.themeSlug === themeSlug
  );
  if (existing) {
    return { subscriber: existing, alreadyExists: true };
  }

  const next: ThemeAlertSubscriber = {
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    email: cleanEmail,
    originalEmail:
      checked.status === "FIXED" ? rawEmail.trim() : undefined,
    autoFixed: checked.status === "FIXED",
    themeSlug,
    themeLabel,
    status: "ACTIVE",
    dispatchesCount: 0,
    createdAt: new Date().toISOString(),
  };

  saveThemeAlerts([next, ...current]);
  return { subscriber: next, alreadyExists: false };
}

export function toggleThemeAlertStatus(id: string): ThemeAlertSubscriber[] {
  const next = loadThemeAlerts().map((s) =>
    s.id === id
      ? { ...s, status: s.status === "ACTIVE" ? ("PAUSED" as const) : ("ACTIVE" as const) }
      : s
  );
  saveThemeAlerts(next);
  return next;
}

export function removeThemeAlertSubscriber(id: string): ThemeAlertSubscriber[] {
  const next = loadThemeAlerts().filter((s) => s.id !== id);
  saveThemeAlerts(next);
  return next;
}

export function dispatchAiAgentForTheme(
  themeSlug: string | "ALL"
): { sentCount: number; updated: ThemeAlertSubscriber[] } {
  const now = new Date().toISOString();
  let sentCount = 0;
  const updated = loadThemeAlerts().map((s) => {
    const matches = themeSlug === "ALL" || s.themeSlug === themeSlug;
    if (matches && s.status === "ACTIVE") {
      sentCount += 1;
      return {
        ...s,
        dispatchesCount: s.dispatchesCount + 1,
        lastDispatchedAt: now,
      };
    }
    return s;
  });
  saveThemeAlerts(updated);
  return { sentCount, updated };
}
