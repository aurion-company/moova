import { NextResponse } from "next/server";

export async function GET() {
  const spec = {
    openapi: "3.1.0",
    info: {
      title: "MOOVA Tickets & Cashless Public API",
      version: "1.0.0",
      description:
        "API REST oficial do ecossistema MOOVA para integração de bilheteria, check-in offline, pré-carga cashless, Wallet NFC (Apple VAS / Google Smart Tap) e webhooks em tempo real.",
      contact: {
        name: "MOOVA Developers",
        url: "https://moovatickets.com.br/developers",
      },
    },
    servers: [
      { url: "https://moovatickets.com.br", description: "Produção" },
      { url: "http://localhost:3010", description: "Ambiente Local" },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "x-api-key",
        },
      },
    },
    paths: {
      "/api/v1/events": {
        get: {
          summary: "Listar eventos publicados",
          tags: ["Eventos"],
          security: [{ ApiKeyAuth: [] }],
          parameters: [
            { name: "category", in: "query", schema: { type: "string" } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
          ],
          responses: {
            "200": { description: "Lista paginada de eventos com preço mínimo e URL de checkout" },
          },
        },
      },
      "/api/wallet-pass": {
        post: {
          summary: "Gerar passe Apple Wallet (NFC VAS) ou Google Wallet (Smart Tap)",
          tags: ["Wallet & NFC"],
          responses: {
            "200": { description: "Manifesto pass.json ou JWT Google Wallet com UID NFC" },
          },
        },
      },
      "/api/whatsapp/send-ticket": {
        post: {
          summary: "Disparar ingresso digital via WhatsApp (Evolution API / Meta Cloud)",
          tags: ["Mensageria"],
          responses: {
            "200": { description: "Status do disparo ou link direto wa.me" },
          },
        },
      },
      "/api/ai/event-builder": {
        post: {
          summary: "Gerar estrutura de evento e lotes a partir de texto livre (IA)",
          tags: ["Produtor IA"],
          responses: {
            "200": { description: "Rascunho estruturado com setores, lotes, preços e estacionamento" },
          },
        },
      },
      "/api/webhooks/pix": {
        post: {
          summary: "Webhook de confirmação de pagamento Pix / Split",
          tags: ["Pagamentos & Webhooks"],
          responses: {
            "200": { description: "Evento processado e ingressos emitidos" },
          },
        },
      },
    },
  };

  return NextResponse.json(spec, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
