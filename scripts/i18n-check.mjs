#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const DICT_FILES = [
  "packages/i18n/src/b2c-dictionaries.ts",
  "packages/i18n/src/b2b-dictionaries.ts",
  "packages/i18n/src/mobile-dictionaries.ts",
];

const REQUIRED_I18N_COMPONENTS = [
  "apps/web-portal/src/components/Navbar.tsx",
  "apps/web-portal/src/components/Footer.tsx",
  "apps/web-portal/src/components/HomeClient.tsx",
  "apps/web-portal/src/components/GenreThemePageClient.tsx",
  "apps/web-portal/src/components/EventDetailClient.tsx",
  "apps/web-portal/src/components/EventMerchAndGallery.tsx",
  "apps/web-portal/src/components/AdminDashboardClient.tsx",
  "apps/web-portal/src/components/PartnerDashboardClient.tsx",
  "apps/mobile-app/app/(tabs)/_layout.tsx",
  "apps/mobile-app/app/(tabs)/index.tsx",
  "apps/mobile-app/app/(tabs)/wallet.tsx",
  "apps/mobile-app/app/(tabs)/galera.tsx",
  "apps/mobile-app/app/(tabs)/portaria.tsx",
  "apps/mobile-app/app/(tabs)/perfil.tsx",
];

let errors = 0;

console.log("🔎 [moova i18n:check] Validating @moova/i18n dictionaries & screen wiring...\n");

for (const rel of DICT_FILES) {
  const full = path.join(rootDir, rel);
  if (!fs.existsSync(full)) {
    console.error(`❌ Missing dictionary file: ${rel}`);
    errors++;
    continue;
  }
  const src = fs.readFileSync(full, "utf8");
  for (const langKey of ['"pt-BR":', "en:", "es:"]) {
    if (!src.includes(langKey)) {
      console.error(`❌ ${rel} is missing locale block ${langKey}`);
      errors++;
    }
  }
  console.log(`✅ Dictionary verified: ${rel}`);
}

for (const rel of REQUIRED_I18N_COMPONENTS) {
  const full = path.join(rootDir, rel);
  if (!fs.existsSync(full)) {
    console.error(`❌ Missing component file: ${rel}`);
    errors++;
    continue;
  }
  const src = fs.readFileSync(full, "utf8");
  const usesI18n =
    src.includes("useMoovaLang") ||
    src.includes("useMobileLang") ||
    src.includes("@moova/i18n") ||
    src.includes("@/lib/i18n");

  if (!usesI18n) {
    console.error(`❌ Screen not wired to @moova/i18n: ${rel}`);
    errors++;
  } else {
    console.log(`✅ Screen wired to i18n: ${rel}`);
  }
}

if (errors > 0) {
  console.error(`\n❌ i18n check failed with ${errors} issue(s).`);
  process.exit(1);
}

console.log("\n🎉 All dictionaries and core Web/Admin/Partner/Mobile screens are wired to @moova/i18n!");
