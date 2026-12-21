export type ThermalPaperWidth = "58mm" | "80mm";

export interface ThermalTicketItem {
  name: string;
  quantity: number;
  unitPriceCents: number;
  station?: "COZINHA" | "BAR";
  notes?: string;
}

export interface ThermalTicketPayload {
  code: string;
  eventName: string;
  venueName?: string;
  stationLabel?: string;
  originLabel?: string;
  createdAt?: string;
  items: ThermalTicketItem[];
  totalCents: number;
  paymentMethod: string;
  nsu?: string;
  authCode?: string;
  nfceNumber?: string;
  nfceAccessKey?: string;
  footerNote?: string;
  isKitchenDocket?: boolean;
}

export interface HardwarePrintersSupport {
  webUsb: boolean;
  webBluetooth: boolean;
  nativePrint: boolean;
  recommendedMode:
    | "WEBUSB_ESC_POS"
    | "WEBBLUETOOTH_ESC_POS"
    | "BROWSER_THERMAL_PRINT";
  summary: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCurrencyBrl(cents: number): string {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDateTimePtBr(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleString("pt-BR");
  }
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Detecta as capacidades do navegador atual para impressão térmica
 * (WebUSB ESC/POS, WebBluetooth ESC/POS e Impressão Nativa via driver).
 */
export function checkHardwarePrintersSupport(): HardwarePrintersSupport {
  const isBrowser = typeof window !== "undefined";
  const hasNavigator = typeof navigator !== "undefined";

  const webUsb = hasNavigator && "usb" in navigator;
  const webBluetooth = hasNavigator && "bluetooth" in navigator;
  const nativePrint = isBrowser && typeof window.print === "function";

  if (webUsb) {
    return {
      webUsb,
      webBluetooth,
      nativePrint,
      recommendedMode: "WEBUSB_ESC_POS",
      summary: "WebUSB + Impressão Térmica Nativa disponíveis",
    };
  }

  if (webBluetooth) {
    return {
      webUsb,
      webBluetooth,
      nativePrint,
      recommendedMode: "WEBBLUETOOTH_ESC_POS",
      summary: "WebBluetooth + Impressão Térmica Nativa disponíveis",
    };
  }

  return {
    webUsb,
    webBluetooth,
    nativePrint,
    recommendedMode: "BROWSER_THERMAL_PRINT",
    summary: nativePrint
      ? "Impressão Nativa do Sistema (Driver 58mm/80mm)"
      : "Impressão indisponível neste ambiente",
  };
}

/**
 * Abre uma janela limpa formatada especificamente para bobina térmica 58mm ou 80mm
 * e aciona a fila de impressão do dispositivo.
 */
export function printThermalTicket(
  ticket: ThermalTicketPayload,
  width: ThermalPaperWidth = "80mm"
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const isNarrow = width === "58mm";
  const paperWidthMm = isNarrow ? 58 : 80;
  const contentWidthMm = isNarrow ? 52 : 72;
  const baseFontSizePx = isNarrow ? 11 : 12;
  const codeFontSizePx = isNarrow ? 24 : 30;
  const popupWidthPx = isNarrow ? 340 : 420;

  const formattedDate = formatDateTimePtBr(ticket.createdAt);
  const safeCode = escapeHtml(ticket.code);
  const safeEvent = escapeHtml(ticket.eventName);
  const safeVenue = ticket.venueName ? escapeHtml(ticket.venueName) : "";
  const safeStation = ticket.stationLabel ? escapeHtml(ticket.stationLabel) : "";
  const safeOrigin = ticket.originLabel ? escapeHtml(ticket.originLabel) : "";
  const safePayment = escapeHtml(ticket.paymentMethod);

  const itemsRowsHtml = ticket.items
    .map((item) => {
      const subtotal = item.quantity * item.unitPriceCents;
      const stationTag = item.station ? `[${escapeHtml(item.station)}] ` : "";
      const notesHtml = item.notes
        ? `<div class="item-note">OBS: ${escapeHtml(item.notes)}</div>`
        : "";

      if (ticket.isKitchenDocket) {
        return `
          <div class="item-row docket-item">
            <div class="docket-qty">${item.quantity}x</div>
            <div class="docket-name">
              <strong>${escapeHtml(item.name)}</strong>
              ${notesHtml}
            </div>
          </div>
        `;
      }

      return `
        <div class="item-block">
          <div class="item-name">${item.quantity}x ${stationTag}${escapeHtml(item.name)}</div>
          <div class="item-meta">
            <span>${formatCurrencyBrl(item.unitPriceCents)} un.</span>
            <strong>${formatCurrencyBrl(subtotal)}</strong>
          </div>
          ${notesHtml}
        </div>
      `;
    })
    .join("");

  const fiscalBlockHtml =
    ticket.nsu || ticket.authCode || ticket.nfceNumber || ticket.nfceAccessKey
      ? `
        <div class="divider"></div>
        <div class="section-title">DADOS TRANSACIONAIS / FISCAL</div>
        ${ticket.nsu ? `<div class="kv"><span>NSU:</span><strong>${escapeHtml(ticket.nsu)}</strong></div>` : ""}
        ${ticket.authCode ? `<div class="kv"><span>AUTORIZAÇÃO:</span><strong>${escapeHtml(ticket.authCode)}</strong></div>` : ""}
        ${ticket.nfceNumber ? `<div class="kv"><span>NFC-e Nº:</span><strong>${escapeHtml(ticket.nfceNumber)}</strong></div>` : ""}
        ${
          ticket.nfceAccessKey
            ? `<div class="access-key">CHAVE NFC-e:<br/>${escapeHtml(ticket.nfceAccessKey)}</div>`
            : ""
        }
      `
      : "";

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MOOVA Impressão Térmica ${width} - ${safeCode}</title>
  <style>
    @page {
      size: ${paperWidthMm}mm auto;
      margin: 0;
    }
    * {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: "Courier New", Courier, "Lucida Console", monospace;
      font-size: ${baseFontSizePx}px;
      line-height: 1.35;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .receipt {
      width: ${paperWidthMm}mm;
      max-width: ${paperWidthMm}mm;
      margin: 0 auto;
      padding: 3mm ${(paperWidthMm - contentWidthMm) / 2}mm 6mm;
    }
    .center {
      text-align: center;
    }
    .brand {
      font-size: ${isNarrow ? 18 : 22}px;
      font-weight: 900;
      letter-spacing: 3px;
      margin-bottom: 2px;
    }
    .subtitle {
      font-size: ${isNarrow ? 9 : 10}px;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .event-name {
      font-weight: 700;
      margin-top: 4px;
      font-size: ${isNarrow ? 11 : 12}px;
    }
    .venue-name {
      font-size: ${isNarrow ? 9 : 10}px;
    }
    .divider {
      border-top: 1px dashed #000000;
      margin: 7px 0;
    }
    .divider-solid {
      border-top: 2px solid #000000;
      margin: 7px 0;
    }
    .code-box {
      border: 2px solid #000000;
      padding: 6px 4px;
      margin: 6px 0;
      text-align: center;
    }
    .code-label {
      font-size: ${isNarrow ? 9 : 10}px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .code-value {
      font-size: ${codeFontSizePx}px;
      font-weight: 900;
      letter-spacing: 1.5px;
      line-height: 1.1;
      margin-top: 2px;
    }
    .station-pill {
      display: inline-block;
      margin-top: 4px;
      padding: 2px 6px;
      background: #000000;
      color: #ffffff;
      font-size: ${isNarrow ? 10 : 11}px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .kv {
      display: flex;
      justify-content: space-between;
      gap: 6px;
      margin: 2px 0;
    }
    .section-title {
      font-weight: 700;
      font-size: ${isNarrow ? 10 : 11}px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .item-block {
      margin-bottom: 6px;
    }
    .item-name {
      font-weight: 700;
      word-break: break-word;
    }
    .item-meta {
      display: flex;
      justify-content: space-between;
      font-size: ${isNarrow ? 10 : 11}px;
    }
    .item-note {
      font-size: ${isNarrow ? 9 : 10}px;
      margin-top: 2px;
      padding-left: 6px;
      border-left: 2px solid #000000;
    }
    .docket-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 5px 0;
      border-bottom: 1px dotted #000000;
      font-size: ${isNarrow ? 13 : 15}px;
    }
    .docket-qty {
      font-weight: 900;
      min-width: 28px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: ${isNarrow ? 14 : 16}px;
      font-weight: 900;
      margin: 4px 0;
    }
    .access-key {
      font-size: ${isNarrow ? 8 : 9}px;
      word-break: break-all;
      margin-top: 4px;
    }
    .footer-note {
      font-size: ${isNarrow ? 9 : 10}px;
      text-align: center;
      margin-top: 6px;
    }
    .cut-line {
      margin-top: 12px;
      padding-top: 6px;
      border-top: 1px dashed #000000;
      text-align: center;
      font-size: ${isNarrow ? 9 : 10}px;
      letter-spacing: 1px;
    }
    .no-print {
      margin-top: 14px;
      text-align: center;
    }
    .no-print button {
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      padding: 8px 14px;
      border: 1px solid #000000;
      background: #000000;
      color: #ffffff;
      cursor: pointer;
    }
    @media print {
      .no-print {
        display: none !important;
      }
      body {
        width: ${paperWidthMm}mm;
      }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="center">
      <div class="brand">MOOVA</div>
      <div class="subtitle">${ticket.isKitchenDocket ? "COMANDA DE PRODUÇÃO KDS" : "FICHA DE RETIRADA • " + width}</div>
      <div class="event-name">${safeEvent}</div>
      ${safeVenue ? `<div class="venue-name">${safeVenue}</div>` : ""}
    </div>

    <div class="code-box">
      <div class="code-label">${ticket.isKitchenDocket ? "PEDIDO KDS" : "SENHA / FICHA"}</div>
      <div class="code-value">${safeCode}</div>
      ${safeStation ? `<div class="station-pill">${safeStation}</div>` : ""}
    </div>

    <div class="kv"><span>DATA/HORA:</span><span>${escapeHtml(formattedDate)}</span></div>
    ${safeOrigin ? `<div class="kv"><span>ORIGEM:</span><strong>${safeOrigin}</strong></div>` : ""}
    <div class="kv"><span>BOBINA:</span><span>${width} TÉRMICA</span></div>

    <div class="divider-solid"></div>
    <div class="section-title">${ticket.isKitchenDocket ? "ITENS PARA PREPARO" : "ITENS DO PEDIDO"}</div>
    ${itemsRowsHtml}

    ${
      ticket.isKitchenDocket
        ? ""
        : `
      <div class="divider-solid"></div>
      <div class="total-row">
        <span>TOTAL</span>
        <span>${formatCurrencyBrl(ticket.totalCents)}</span>
      </div>
      <div class="kv">
        <span>PAGAMENTO:</span>
        <strong>${safePayment}</strong>
      </div>
    `
    }

    ${fiscalBlockHtml}

    <div class="footer-note">
      ${escapeHtml(
        ticket.footerNote ??
          (ticket.isKitchenDocket
            ? "Conferir itens antes de liberar para o balcão de retirada."
            : "Apresente esta ficha no balcão indicado quando sua senha for chamada.")
      )}
    </div>

    <div class="cut-line">✂ - - - - CORTE TÉRMICO (${width}) - - - - ✂</div>

    <div class="no-print">
      <button type="button" onclick="window.print()">Imprimir Novamente (${width})</button>
    </div>
  </div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () {
        window.focus();
        window.print();
      }, 120);
    });
    window.addEventListener("afterprint", function () {
      setTimeout(function () {
        window.close();
      }, 250);
    });
  </script>
</body>
</html>`;

  const printWindow = window.open(
    "",
    "_blank",
    `width=${popupWidthPx},height=680,menubar=no,toolbar=no,location=no,status=no`
  );

  if (!printWindow) {
    return false;
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  return true;
}
