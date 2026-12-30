/**
 * Utilitários de exportação CSV (UTF-8 com BOM para Excel) e PDF (Borderô imprimível)
 * para o painel do produtor (/parceiro).
 */

export interface BorderoRow {
  lote: string;
  vendidos: number;
  valorUnitarioCents: number;
  brutoCents: number;
  taxaMoovaCents: number;
  liquidoProdutorCents: number;
}

export interface BuyerExportRow {
  pedido: string;
  nome: string;
  email: string;
  lote: string;
  pagamento: string;
  reembolsavel: string;
  cashlessPreloadCents: number;
  statusCheckin: string;
}

export interface PromoterExportRow {
  promoter: string;
  codigo: string;
  cliques: number;
  vendas: number;
  comissaoPercent: number;
  comissaoTotalCents: number;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[;"\n\r,]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsvFile(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const sep = ";";
  const lines = [
    headers.map(escapeCsvCell).join(sep),
    ...rows.map((row) => row.map(escapeCsvCell).join(sep)),
  ];
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function fmtBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function exportBorderoCsv(eventTitle: string, rows: BorderoRow[]): void {
  const safeName = eventTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  downloadCsvFile(
    `bordero-${safeName || "moova"}.csv`,
    [
      "Lote / Setor",
      "Ingressos Vendidos",
      "Valor Unitario (R$)",
      "Receita Bruta (R$)",
      "Taxa Moova (R$)",
      "Repasse Liquido Produtor (R$)",
    ],
    rows.map((r) => [
      r.lote,
      r.vendidos,
      (r.valorUnitarioCents / 100).toFixed(2).replace(".", ","),
      (r.brutoCents / 100).toFixed(2).replace(".", ","),
      (r.taxaMoovaCents / 100).toFixed(2).replace(".", ","),
      (r.liquidoProdutorCents / 100).toFixed(2).replace(".", ","),
    ])
  );
}

export function exportBuyersCsv(
  eventTitle: string,
  rows: BuyerExportRow[]
): void {
  const safeName = eventTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  downloadCsvFile(
    `compradores-${safeName || "moova"}.csv`,
    [
      "Pedido",
      "Titular",
      "E-mail",
      "Lote",
      "Pagamento",
      "Ingresso Reembolsavel",
      "Pre-carga Cashless (R$)",
      "Check-in",
    ],
    rows.map((r) => [
      r.pedido,
      r.nome,
      r.email,
      r.lote,
      r.pagamento,
      r.reembolsavel,
      (r.cashlessPreloadCents / 100).toFixed(2).replace(".", ","),
      r.statusCheckin,
    ])
  );
}

export function exportPromotersCsv(
  eventTitle: string,
  rows: PromoterExportRow[]
): void {
  const safeName = eventTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  downloadCsvFile(
    `promoters-${safeName || "moova"}.csv`,
    [
      "Promoter",
      "Codigo",
      "Cliques",
      "Vendas",
      "Comissao (%)",
      "Comissao Total (R$)",
    ],
    rows.map((r) => [
      r.promoter,
      r.codigo,
      r.cliques,
      r.vendas,
      `${r.comissaoPercent}%`,
      (r.comissaoTotalCents / 100).toFixed(2).replace(".", ","),
    ])
  );
}

export function exportBorderoPdf(
  eventTitle: string,
  orgName: string,
  rows: BorderoRow[]
): void {
  const totalVendidos = rows.reduce((a, r) => a + r.vendidos, 0);
  const totalBruto = rows.reduce((a, r) => a + r.brutoCents, 0);
  const totalTaxa = rows.reduce((a, r) => a + r.taxaMoovaCents, 0);
  const totalLiquido = rows.reduce((a, r) => a + r.liquidoProdutorCents, 0);
  const issuedAt = new Date().toLocaleString("pt-BR");

  const tableRowsHtml = rows
    .map(
      (r) => `
      <tr>
        <td>${r.lote}</td>
        <td style="text-align:right">${r.vendidos}</td>
        <td style="text-align:right">${fmtBRL(r.valorUnitarioCents)}</td>
        <td style="text-align:right">${fmtBRL(r.brutoCents)}</td>
        <td style="text-align:right">${fmtBRL(r.taxaMoovaCents)}</td>
        <td style="text-align:right;font-weight:700">${fmtBRL(r.liquidoProdutorCents)}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Borderô Financeiro — ${eventTitle}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111; margin: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #7c3aed; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 20px; font-weight: 900; letter-spacing: -0.04em; color: #7c3aed; }
    .meta { font-size: 12px; color: #555; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 16px; }
    th, td { border-bottom: 1px solid #e5e7eb; padding: 10px 8px; text-align: left; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; }
    tfoot td { border-top: 2px solid #111; font-weight: 800; background: #f8fafc; }
    .footer { margin-top: 32px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">MOOVA TICKETS — BORDERÔ FINANCEIRO</div>
      <div class="meta"><strong>Evento:</strong> ${eventTitle} • <strong>Produtor:</strong> ${orgName}</div>
    </div>
    <div class="meta" style="text-align:right">Emitido em<br/><strong>${issuedAt}</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Lote / Setor</th>
        <th style="text-align:right">Vendidos</th>
        <th style="text-align:right">Unitário</th>
        <th style="text-align:right">Bruto</th>
        <th style="text-align:right">Taxa Moova</th>
        <th style="text-align:right">Líquido Produtor</th>
      </tr>
    </thead>
    <tbody>${tableRowsHtml}</tbody>
    <tfoot>
      <tr>
        <td>TOTAL GERAL</td>
        <td style="text-align:right">${totalVendidos}</td>
        <td></td>
        <td style="text-align:right">${fmtBRL(totalBruto)}</td>
        <td style="text-align:right">${fmtBRL(totalTaxa)}</td>
        <td style="text-align:right">${fmtBRL(totalLiquido)}</td>
      </tr>
    </tfoot>
  </table>
  <div class="footer">
    <span>Split nativo sem bitributação • moovatickets.com.br</span>
    <span>Documento gerencial para fechamento de caixa</span>
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=960,height=720");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
