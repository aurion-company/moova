export type EmailHygieneStatus = "VALID" | "FIXED" | "INVALID" | "DUPLICATE";

export interface EmailHygieneResult {
  original: string;
  normalized: string;
  status: EmailHygieneStatus;
  reason: string;
  provider: string;
}

export interface EmailHygieneReport {
  total: number;
  valid: EmailHygieneResult[];
  fixed: EmailHygieneResult[];
  invalid: EmailHygieneResult[];
  duplicates: EmailHygieneResult[];
  readyToSend: EmailHygieneResult[];
  byProvider: Record<string, EmailHygieneResult[]>;
}

const KNOWN_PROVIDERS: { domain: string; stem: string; defaultTld: string }[] = [
  { domain: "gmail.com", stem: "gmail", defaultTld: "com" },
  { domain: "hotmail.com", stem: "hotmail", defaultTld: "com" },
  { domain: "hotmail.com.br", stem: "hotmail", defaultTld: "com.br" },
  { domain: "outlook.com", stem: "outlook", defaultTld: "com" },
  { domain: "outlook.com.br", stem: "outlook", defaultTld: "com.br" },
  { domain: "live.com", stem: "live", defaultTld: "com" },
  { domain: "yahoo.com.br", stem: "yahoo", defaultTld: "com.br" },
  { domain: "yahoo.com", stem: "yahoo", defaultTld: "com" },
  { domain: "icloud.com", stem: "icloud", defaultTld: "com" },
  { domain: "uol.com.br", stem: "uol", defaultTld: "com.br" },
  { domain: "bol.com.br", stem: "bol", defaultTld: "com.br" },
  { domain: "terra.com.br", stem: "terra", defaultTld: "com.br" },
  { domain: "ig.com.br", stem: "ig", defaultTld: "com.br" },
  { domain: "globo.com", stem: "globo", defaultTld: "com" },
  { domain: "globomail.com", stem: "globomail", defaultTld: "com" },
  { domain: "r7.com", stem: "r7", defaultTld: "com" },
  { domain: "msn.com", stem: "msn", defaultTld: "com" },
  { domain: "proton.me", stem: "proton", defaultTld: "me" },
  { domain: "protonmail.com", stem: "protonmail", defaultTld: "com" },
  { domain: "me.com", stem: "me", defaultTld: "com" },
  { domain: "aol.com", stem: "aol", defaultTld: "com" },
  { domain: "zoho.com", stem: "zoho", defaultTld: "com" },
];

const STEM_TO_CANONICAL_DOMAIN: Record<string, string> = {
  gmail: "gmail.com",
  hotmail: "hotmail.com",
  outlook: "outlook.com",
  live: "live.com",
  yahoo: "yahoo.com.br",
  icloud: "icloud.com",
  uol: "uol.com.br",
  bol: "bol.com.br",
  terra: "terra.com.br",
  ig: "ig.com.br",
  globo: "globo.com",
  globomail: "globomail.com",
  r7: "r7.com",
  msn: "msn.com",
  protonmail: "protonmail.com",
  proton: "proton.me",
};

const EXPLICIT_STEM_TYPOS: Record<string, string> = {
  // Gmail
  gmial: "gmail",
  gmal: "gmail",
  gamil: "gmail",
  gmaim: "gmail",
  glail: "gmail",
  gmai: "gmail",
  gmali: "gmail",
  gnail: "gmail",
  gimail: "gmail",
  gmaill: "gmail",
  gmeil: "gmail",
  gemail: "gmail",
  gmailo: "gmail",
  gmaul: "gmail",
  gmil: "gmail",
  gamilcom: "gmail",
  gmailcom: "gmail",
  gmialcom: "gmail",
  gmalcom: "gmail",
  gmaimcom: "gmail",
  glailcom: "gmail",
  // Hotmail
  hotmal: "hotmail",
  hotmial: "hotmail",
  hotamil: "hotmail",
  hotmai: "hotmail",
  hotmaill: "hotmail",
  htomail: "hotmail",
  homail: "hotmail",
  hotmil: "hotmail",
  hotmeil: "hotmail",
  hotmali: "hotmail",
  otmail: "hotmail",
  hotmailcom: "hotmail",
  hotmailcombr: "hotmail",
  // Outlook
  outlok: "outlook",
  outllok: "outlook",
  outloook: "outlook",
  oultook: "outlook",
  outlock: "outlook",
  otlook: "outlook",
  autlook: "outlook",
  outloock: "outlook",
  outlookcom: "outlook",
  outlookcombr: "outlook",
  // Yahoo
  yaho: "yahoo",
  yahooo: "yahoo",
  yahho: "yahoo",
  yhaoo: "yahoo",
  yaoo: "yahoo",
  yahool: "yahoo",
  yahoocom: "yahoo",
  yahoocombr: "yahoo",
  // iCloud
  iclod: "icloud",
  iclould: "icloud",
  icoud: "icloud",
  iclou: "icloud",
  iclud: "icloud",
  iclooud: "icloud",
  icloudcom: "icloud",
  // Brasileiros
  uolcombr: "uol",
  uoll: "uol",
  bolcombr: "bol",
  terracombr: "terra",
  tera: "terra",
  globocom: "globo",
  livecom: "live",
};

const TLD_TYPO_MAP: Record<string, string> = {
  con: "com",
  vom: "com",
  cmo: "com",
  ocm: "com",
  xom: "com",
  cpm: "com",
  cim: "com",
  comm: "com",
  coom: "com",
  cm: "com",
  om: "com",
  comn: "com",
  copm: "com",
  "con.br": "com.br",
  "vom.br": "com.br",
  "cmo.br": "com.br",
  "com.b": "com.br",
  "com.r": "com.br",
  "com.brr": "com.br",
  "com.rb": "com.br",
  combr: "com.br",
  "co.br": "com.br",
  "cm.br": "com.br",
  "om.br": "com.br",
};

const BASIC_EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function matchClosestProviderStem(stem: string): string | null {
  const clean = stem.toLowerCase().trim();
  if (STEM_TO_CANONICAL_DOMAIN[clean]) return clean;
  if (EXPLICIT_STEM_TYPOS[clean]) return EXPLICIT_STEM_TYPOS[clean];

  // Evita falsos positivos em domínios corporativos curtos (<= 3 letras)
  if (clean.length < 4) return null;

  let bestStem: string | null = null;
  let bestDist = Infinity;
  const candidates = ["gmail", "hotmail", "outlook", "yahoo", "icloud", "terra", "globo", "protonmail"];

  for (const cand of candidates) {
    const d = levenshtein(clean, cand);
    const maxAllowed = cand.length >= 6 ? 2 : 1;
    if (d <= maxAllowed && d < bestDist) {
      bestDist = d;
      bestStem = cand;
    }
  }
  return bestStem;
}

export function analyzeAndFixEmail(rawInput: string): EmailHygieneResult {
  const original = rawInput.trim();
  if (!original) {
    return {
      original,
      normalized: "",
      status: "INVALID",
      reason: "Linha vazia",
      provider: "inválido",
    };
  }

  const reasons: string[] = [];
  let candidate = original
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/\.{2,}/g, ".")
    .replace(/^[.,;:]+|[.,;:]+$/g, "");

  if (candidate !== original.toLowerCase()) {
    reasons.push("Removidos espaços/pontuação inválida");
  }

  const atParts = candidate.split("@");
  if (atParts.length !== 2 || !atParts[0] || !atParts[1]) {
    return {
      original,
      normalized: candidate,
      status: "INVALID",
      reason: "Formato inválido (ausência ou excesso de @)",
      provider: "inválido",
    };
  }

  const localPart = atParts[0].replace(/^\.+|\.+$/g, "");
  let domain = atParts[1].replace(/^\.+|\.+$/g, "");

  if (!localPart || !domain) {
    return {
      original,
      normalized: candidate,
      status: "INVALID",
      reason: "Usuário ou domínio vazio",
      provider: "inválido",
    };
  }

  // Caso 1: Domínio sem ponto (ex: @gmail, @glail, @gmaim, @gmailcom, @hotmailcombr)
  if (!domain.includes(".")) {
    let working = domain;
    let detectedTld: string | null = null;

    if (working.endsWith("combr") && working.length > 5) {
      working = working.slice(0, -5);
      detectedTld = "com.br";
      reasons.push(`Ponto ausente corrigido (@${domain})`);
    } else if (working.endsWith("com") && working.length > 3) {
      working = working.slice(0, -3);
      detectedTld = "com";
      reasons.push(`Ponto ausente corrigido (@${domain})`);
    }

    const matchedStem = matchClosestProviderStem(working);
    if (matchedStem) {
      const canonical = STEM_TO_CANONICAL_DOMAIN[matchedStem];
      const finalDomain =
        detectedTld === "com.br" &&
        (matchedStem === "hotmail" ||
          matchedStem === "outlook" ||
          matchedStem === "yahoo")
          ? `${matchedStem}.com.br`
          : canonical;

      if (reasons.length === 0) {
        reasons.push(
          matchedStem === working
            ? `Extensão ausente completada (@${domain} → @${finalDomain})`
            : `Provedor corrigido (@${domain} → @${finalDomain})`
        );
      } else {
        reasons.push(`Associado ao provedor @${finalDomain}`);
      }
      domain = finalDomain;
    } else {
      return {
        original,
        normalized: `${localPart}@${domain}`,
        status: "INVALID",
        reason: `Domínio incompleto sem extensão (@${domain})`,
        provider: "inválido",
      };
    }
  } else {
    // Caso 2: Domínio com ponto — separar stem + tld
    const dotIdx = domain.indexOf(".");
    const rawStem = domain.slice(0, dotIdx);
    const rawTld = domain.slice(dotIdx + 1);

    let fixedTld = rawTld;
    if (TLD_TYPO_MAP[rawTld]) {
      fixedTld = TLD_TYPO_MAP[rawTld];
      reasons.push(`Extensão corrigida (.${rawTld} → .${fixedTld})`);
    }

    const matchedStem = matchClosestProviderStem(rawStem);
    if (matchedStem && matchedStem !== rawStem) {
      const targetDomain =
        fixedTld === "com.br" &&
        KNOWN_PROVIDERS.some((p) => p.domain === `${matchedStem}.com.br`)
          ? `${matchedStem}.com.br`
          : STEM_TO_CANONICAL_DOMAIN[matchedStem] ?? `${matchedStem}.${fixedTld}`;

      reasons.push(`Provedor corrigido (@${rawStem}.${rawTld} → @${targetDomain})`);
      domain = targetDomain;
    } else if (matchedStem) {
      // Stem já está certo (ex: gmail.vom -> gmail.com, uol.com -> uol.com.br)
      const rebuilt = `${matchedStem}.${fixedTld}`;
      const isExactKnown = KNOWN_PROVIDERS.some((p) => p.domain === rebuilt);
      if (!isExactKnown && STEM_TO_CANONICAL_DOMAIN[matchedStem]) {
        const canonical = STEM_TO_CANONICAL_DOMAIN[matchedStem];
        // Ex: gmail.com.br ou gmail.co -> gmail.com; uol.com -> uol.com.br
        if (
          matchedStem === "gmail" ||
          matchedStem === "icloud" ||
          matchedStem === "uol" ||
          matchedStem === "bol" ||
          matchedStem === "terra"
        ) {
          reasons.push(`Domínio padronizado (@${domain} → @${canonical})`);
          domain = canonical;
        } else {
          domain = rebuilt;
        }
      } else {
        domain = rebuilt;
      }
    } else if (fixedTld !== rawTld) {
      domain = `${rawStem}.${fixedTld}`;
    }
  }

  const normalized = `${localPart}@${domain}`;
  if (!BASIC_EMAIL_REGEX.test(normalized)) {
    return {
      original,
      normalized,
      status: "INVALID",
      reason: "Sintaxe de e-mail inválida mesmo após análise",
      provider: "inválido",
    };
  }

  const isKnownProvider = KNOWN_PROVIDERS.some((p) => p.domain === domain);
  const providerLabel = isKnownProvider ? domain : "corporativo / outro";

  if (normalized !== original.toLowerCase() || reasons.length > 0) {
    return {
      original,
      normalized,
      status: "FIXED",
      reason:
        reasons.length > 0
          ? reasons.join(" • ")
          : `Corrigido para ${normalized}`,
      provider: providerLabel,
    };
  }

  return {
    original,
    normalized,
    status: "VALID",
    reason: "E-mail válido",
    provider: providerLabel,
  };
}

export function extractEmailsFromText(rawText: string): string[] {
  return rawText
    .split(/[\r\n,;|\t]+/)
    .map((item) => item.trim().replace(/^["']|["']$/g, ""))
    .filter((item) => item.length > 0 && item.toLowerCase() !== "email" && item.toLowerCase() !== "e-mail");
}

export function analyzeEmailBatch(rawText: string): EmailHygieneReport {
  const items = extractEmailsFromText(rawText);
  const valid: EmailHygieneResult[] = [];
  const fixed: EmailHygieneResult[] = [];
  const invalid: EmailHygieneResult[] = [];
  const duplicates: EmailHygieneResult[] = [];
  const readyToSend: EmailHygieneResult[] = [];
  const byProvider: Record<string, EmailHygieneResult[]> = {};
  const seen = new Set<string>();

  for (const item of items) {
    const res = analyzeAndFixEmail(item);

    if (res.status === "INVALID") {
      invalid.push(res);
      continue;
    }

    if (seen.has(res.normalized)) {
      duplicates.push({
        ...res,
        status: "DUPLICATE",
        reason: `Duplicado de ${res.normalized}`,
      });
      continue;
    }

    seen.add(res.normalized);
    if (res.status === "FIXED") {
      fixed.push(res);
    } else {
      valid.push(res);
    }

    readyToSend.push(res);
    if (!byProvider[res.provider]) {
      byProvider[res.provider] = [];
    }
    byProvider[res.provider].push(res);
  }

  return {
    total: items.length,
    valid,
    fixed,
    invalid,
    duplicates,
    readyToSend,
    byProvider,
  };
}

export const SAMPLE_EMAIL_BATCH = [
  "sales@emcorkwts.com",
  "vanilvapo@gmal.com",
  "j.barbosa1603@gmailcom",
  "paolamariaoliveirabarbosa@gmail",
  "marcellaramos20@gmail",
  "isouzamarques@glail",
  "ferreirajanaina103@gmaim",
  "caribeelooh@gmail.vom",
  "awdnawuidnaw@gmial.com",
  "cliente.teste@gmail.con",
  "contato@hotmial.com",
  "suporte@outlok.com.br",
  "maria@uol.com",
  "ana.clara@moova.app",
  "paolamariaoliveirabarbosa@gmail.com",
  "email-quebrado-sem-arroba",
].join("\n");
