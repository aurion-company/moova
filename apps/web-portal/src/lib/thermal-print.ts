/**
 * Módulo de Impressão Térmica 58mm / 80mm (Print CSS universal + payload ESC/POS)
 * Compatível com impressoras térmicas Bluetooth/USB (Elgin, Bematech, Epson, Maquininhas)
 * para fichas de bar/consumo e ingressos físicos de bilheteria.
 */

export interface ThermalBarTokenItem {
  name: string;
  qty: number;
  unitPriceCents: number;
}

export interface ThermalBarPayload {
  eventTitle: string;
  pickupCode: string;
  paymentMethod: string;
  totalCents: number;
  items: ThermalBarTokenItem[];
  paperWidth?: "58mm" | "80mm";
}

export interface ThermalTicketPayload {
  eventTitle: string;
  tierName: string;
  holderName: string;
  holderCpf?: string;
  ticketCode: string;
  dateLabel: string;
  venueName: string;
  paperWidth?: "58mm" | "80mm";
}

function fmtBRL(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/**
 * Gera payload binário ESC/POS pronto para envio a impressoras Bluetooth/USB
 * (Web Bluetooth / WebUSB / Bridge nativa).
 */
export function buildEscPosReceiptBytes(lines: string[]): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [
    new Uint8Array([0x1b, 0x40]), // ESC @ (Initialize)
    new Uint8Array([0x1b, 0x61, 0x01]), // ESC a 1 (Center align)
  ];
  for (const line of lines) {
    chunks.push(encoder.encode(`${line}\n`));
  }
  chunks.push(new Uint8Array([0x0a, 0x0a, 0x0a])); // Feed 3 lines
  chunks.push(new Uint8Array([0x1d, 0x56, 0x42, 0x00])); // GS V 66 0 (Partial cut)

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

/**
 * Abre janela de impressão formatada especificamente para bobina térmica 58mm ou 80mm,
 * imprimindo 1 ficha destacável por unidade de produto (padrão bar/food truck).
 */
export function printThermalBarTokens58mm(payload: ThermalBarPayload): void {
  const width = payload.paperWidth ?? "58mm";
  const now = new Date().toLocaleString("pt-BR");

  const tokensHtml = payload.items
    .flatMap((item) =>
      Array.from({ length: Math.max(1, item.qty) }, (_, idx) => ({
        name: item.name,
        unitPriceCents: item.unitPriceCents,
        seq: idx + 1,
        totalOfItem: item.qty,
      }))
    )
    .map(
      (tok) => `
      <div class="ticket">
        <div class="brand">MOOVA BAR • FICHA</div>
        <div class="event">${payload.eventTitle}</div>
        <div class="divider">--------------------------------</div>
        <div class="item">${tok.name}</div>
        <div class="meta">Ficha ${tok.seq}/${tok.totalOfItem} • ${fmtBRL(tok.unitPriceCents)}</div>
        <div class="code">${payload.pickupCode}</div>
        <div class="meta">Pgto: ${payload.paymentMethod} • ${now}</div>
        <div class="cut">✂ - - - - - - - - - - - - - - -</div>
      </div>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Fichas ${payload.pickupCode} (${width})</title>
  <style>
    @page { size: ${width} auto; margin: 0; }
    body {
      width: ${width};
      margin: 0;
      padding: 4mm 3mm;
      font-family: "Courier New", Courier, monospace;
      color: #000;
      background: #fff;
      box-sizing: border-box;
    }
    .ticket {
      text-align: center;
      padding-bottom: 5mm;
      margin-bottom: 4mm;
      page-break-after: always;
    }
    .brand { font-size: 11px; font-weight: 900; letter-spacing: 0.08em; }
    .event { font-size: 10px; margin-top: 2px; }
    .divider { font-size: 10px; margin: 4px 0; overflow: hidden; white-space: nowrap; }
    .item { font-size: 15px; font-weight: 900; text-transform: uppercase; margin: 6px 0; }
    .code { font-size: 18px; font-weight: 900; letter-spacing: 0.06em; border: 1.5px solid #000; padding: 3px 6px; margin: 6px 0; display: inline-block; }
    .meta { font-size: 9px; margin-top: 2px; }
    .cut { font-size: 9px; margin-top: 8px; color: #333; }
  </style>
</head>
<body>
  ${tokensHtml}
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=340,height=600");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}

/**
 * Imprime ingresso físico de bilheteria em bobina térmica 58mm ou 80mm.
 */
export function printThermalTicket58mm(payload: ThermalTicketPayload): void {
  const width = payload.paperWidth ?? "58mm";
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Ingresso ${payload.ticketCode} (${width})</title>
  <style>
    @page { size: ${width} auto; margin: 0; }
    body {
      width: ${width};
      margin: 0;
      padding: 4mm 3mm;
      font-family: "Courier New", Courier, monospace;
      color: #000;
      background: #fff;
      text-align: center;
      box-sizing: border-box;
    }
    .brand { font-size: 12px; font-weight: 900; letter-spacing: 0.1em; }
    .title { font-size: 14px; font-weight: 900; margin: 6px 0 3px; }
    .tier { font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .meta { font-size: 9.5px; margin: 3px 0; }
    .code { font-size: 16px; font-weight: 900; border: 2px solid #000; padding: 4px 8px; margin: 8px 0; display: inline-block; letter-spacing: 0.08em; }
    .divider { font-size: 10px; margin: 4px 0; overflow: hidden; white-space: nowrap; }
  </style>
</head>
<body>
  <div class="brand">MOOVA TICKETS</div>
  <div class="divider">--------------------------------</div>
  <div class="title">${payload.eventTitle}</div>
  <div class="tier">${payload.tierName}</div>
  <div class="meta">${payload.dateLabel}</div>
  <div class="meta">${payload.venueName}</div>
  <div class="divider">--------------------------------</div>
  <div class="meta"><strong>Titular:</strong> ${payload.holderName}</div>
  ${payload.holderCpf ? `<div class="meta">CPF: ${payload.holderCpf}</div>` : ""}
  <div class="code">${payload.ticketCode}</div>
  <div class="meta">Apresente na portaria • Válido 1 entrada</div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=340,height=600");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}
