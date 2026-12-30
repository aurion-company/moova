import { ImageResponse } from "next/og";
import { getEventDetailBySlug } from "@/lib/detail-data";

export const alt = "MOOVA — Ingresso Oficial, Bar Antecipado e Estacionamento";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function EventOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventDetailBySlug(slug);

  const title = event?.title ?? "MOOVA Tickets";
  const venue = event?.venueName ?? "Brasília, DF";
  const category = event?.category ?? "Eventos & Experiências";
  const minPriceCents =
    event && event.tiers.length > 0
      ? Math.min(...event.tiers.map((t) => t.priceCents))
      : 0;
  const priceLabel =
    minPriceCents > 0
      ? `A partir de ${(minPriceCents / 100).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })}`
      : "Ingressos Oficiais";
  const dateLabel = event
    ? new Date(event.startAt).toLocaleDateString("pt-BR", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Confira datas";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          background:
            "linear-gradient(135deg, #0A0A0C 0%, #1C1030 55%, #3B0764 100%)",
          color: "#FAFAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "28px",
              fontWeight: 900,
              letterSpacing: "-0.03em",
            }}
          >
            <div
              style={{
                width: "18px",
                height: "18px",
                borderRadius: "999px",
                background: "#A3E635",
              }}
            />
            MOOVA TICKETS
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: "999px",
              background: "rgba(150,62,191, 0.35)",
              border: "1px solid rgba(199,132,235, 0.5)",
              color: "#EBD1FB",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {category}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              maxWidth: "1020px",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              gap: "24px",
              fontSize: "24px",
              color: "#D4D4D8",
            }}
          >
            <span>{dateLabel}</span>
            <span>•</span>
            <span>{venue}</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255,255,255,0.16)",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            <div
              style={{
                padding: "10px 18px",
                borderRadius: "999px",
                background: "#A3E635",
                color: "#0A0A0C",
                fontSize: "20px",
                fontWeight: 800,
              }}
            >
              {priceLabel}
            </div>
            <div
              style={{
                padding: "10px 18px",
                borderRadius: "999px",
                background: "rgba(255,255,255,0.1)",
                color: "#FAFAFC",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              Bar com Desconto • Estacionamento • Cashback Moovs
            </div>
          </div>
          <div style={{ fontSize: "20px", color: "#A1A1AA", fontWeight: 600 }}>
            moovatickets.com.br
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
