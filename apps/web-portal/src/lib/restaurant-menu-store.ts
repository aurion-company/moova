const STORAGE_KEY = "moova-restaurant-html-menus-v1";

const DEFAULT_HTML_MENUS: Record<string, string> = {
  "casa-cerrado-contemporaneo-asa-sul": `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #faf9f6; color: #18181b; }
  h2 { margin: 0 0 4px; font-size: 20px; color: #4c1d95; }
  p.sub { margin: 0 0 18px; font-size: 12px; color: #71717a; }
  .sec { margin-bottom: 18px; }
  .sec h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #a21caf; border-bottom: 1px solid #e4e4e7; padding-bottom: 6px; }
  .item { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px dashed #e4e4e7; }
  .name { font-weight: 700; font-size: 14px; }
  .desc { font-size: 12px; color: #52525b; margin-top: 2px; }
  .price { font-weight: 800; color: #18181b; white-space: nowrap; }
</style>
</head>
<body>
  <h2>Casa Cerrado — Cardápio Degustação</h2>
  <p class="sub">Ingredientes sazonais do Cerrado • Aceita abatimento em Moovs</p>
  <div class="sec">
    <h3>Entradas</h3>
    <div class="item"><div><div class="name">Burrata com Mel de Pequi &amp; Tomate Confit</div><div class="desc">Pão de fermentação natural na brasa</div></div><div class="price">R$ 58</div></div>
    <div class="item"><div><div class="name">Crudo de Peixe Branco &amp; Caju</div><div class="desc">Leite de tigre cítrico e coentro fresco</div></div><div class="price">R$ 64</div></div>
  </div>
  <div class="sec">
    <h3>Principais</h3>
    <div class="item"><div><div class="name">Ancho na Parrilla com Purê de Baru</div><div class="desc">Molho demi-glace e legumes tostados</div></div><div class="price">R$ 128</div></div>
    <div class="item"><div><div class="name">Risoto de Cogumelos Silvestres</div><div class="desc">Parmesão 24 meses e azeite trufado</div></div><div class="price">R$ 94</div></div>
  </div>
</body>
</html>`,
  "skyline-rooftop-shn": `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #0f0f14; color: #f4f4f5; }
  h2 { margin: 0 0 4px; font-size: 20px; color: #e879f9; }
  p.sub { margin: 0 0 18px; font-size: 12px; color: #a1a1aa; }
  .item { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid #27272a; }
  .name { font-weight: 700; font-size: 14px; }
  .desc { font-size: 12px; color: #a1a1aa; margin-top: 2px; }
  .price { font-weight: 800; color: #a3e635; white-space: nowrap; }
</style>
</head>
<body>
  <h2>Skyline Rooftop — Carta Autoral</h2>
  <p class="sub">Welcome Drink cortesia para assinantes Moova Pass</p>
  <div class="item"><div><div class="name">Cerrado Spritz</div><div class="desc">Gin artesanal, licor de jabuticaba, espumante brut e alecrim</div></div><div class="price">R$ 44</div></div>
  <div class="item"><div><div class="name">Smoked Negroni BSB</div><div class="desc">Defumado em madeira de carvalho com casca de laranja</div></div><div class="price">R$ 49</div></div>
  <div class="item"><div><div class="name">Trio de Mini Burgers Wagyu</div><div class="desc">Brioche selado, cheddar inglês e maionese trufada</div></div><div class="price">R$ 72</div></div>
</body>
</html>`,
  "kuro-izakaya-asa-norte": `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #faf9f6; color: #18181b; }
  h2 { margin: 0 0 4px; font-size: 20px; color: #be123c; }
  p.sub { margin: 0 0 18px; font-size: 12px; color: #71717a; }
  .item { display: flex; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px dashed #e4e4e7; }
  .name { font-weight: 700; font-size: 14px; }
  .desc { font-size: 12px; color: #52525b; margin-top: 2px; }
  .price { font-weight: 800; white-space: nowrap; }
</style>
</head>
<body>
  <h2>Kuro Izakaya — Ramen &amp; Omakase</h2>
  <p class="sub">Caldo cozido por 18 horas • Saquês importados</p>
  <div class="item"><div><div class="name">Tonkotsu Ramen Clássico</div><div class="desc">Chashu braseado, ovo ajitama, nori e cebolinha</div></div><div class="price">R$ 68</div></div>
  <div class="item"><div><div class="name">Combo Omakase 16 Peças</div><div class="desc">Seleção do chef com peixes frescos do dia</div></div><div class="price">R$ 149</div></div>
</body>
</html>`,
};

export function getRestaurantHtmlMenu(slug: string): string | null {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string>;
        if (parsed[slug]) return parsed[slug];
      }
    } catch {
      // ignora
    }
  }
  return DEFAULT_HTML_MENUS[slug] ?? null;
}

export function saveRestaurantHtmlMenu(slug: string, html: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    parsed[slug] = html;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    window.dispatchEvent(new CustomEvent("moova-html-menu-change"));
  } catch {
    // WebView restrito
  }
}
