import { Suspense } from "react";
import { CityHubClient, type CityHubData } from "@/components/CityHubClient";

const CITY_METADATA: Record<string, { name: string; state: string; hero: string }> = {
  brasilia: {
    name: "Brasília",
    state: "DF",
    hero: "https://images.unsplash.com/photo-1597466599360-3b9775841aec?w=1600",
  },
  "sao-paulo": {
    name: "São Paulo",
    state: "SP",
    hero: "https://images.unsplash.com/photo-1543059080-f9b1272213d5?w=1600",
  },
  "rio-de-janeiro": {
    name: "Rio de Janeiro",
    state: "RJ",
    hero: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1600",
  },
  "belo-horizonte": {
    name: "Belo Horizonte",
    state: "MG",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  salvador: {
    name: "Salvador",
    state: "BA",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  recife: {
    name: "Recife",
    state: "PE",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  fortaleza: {
    name: "Fortaleza",
    state: "CE",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  curitiba: {
    name: "Curitiba",
    state: "PR",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  "porto-alegre": {
    name: "Porto Alegre",
    state: "RS",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  florianopolis: {
    name: "Florianópolis",
    state: "SC",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  goiania: {
    name: "Goiânia",
    state: "GO",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
  manaus: {
    name: "Manaus",
    state: "AM",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  },
};

function buildCityData(slug: string): CityHubData {
  const meta = CITY_METADATA[slug] ?? {
    name: slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    state: "BR",
    hero: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1600",
  };

  return {
    slug,
    name: meta.name,
    state: meta.state,
    heroImage: meta.hero,
    items: [
      {
        id: `${slug}-cultura-1`,
        title:
          slug === "brasilia"
            ? "CCBB Brasília — Teatro & Exposições"
            : `Centro Cultural ${meta.name}`,
        subtitle: "Ingressos com Cashback Moovs",
        pillar: "CULTURA",
        image:
          "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800",
        href: "/eventos/o-auto-da-compadecida-ccbb-bsb",
      },
      {
        id: `${slug}-gastro-1`,
        title:
          slug === "brasilia"
            ? "Casa Cerrado — Cozinha Contemporânea"
            : `Gastronomia Premiada ${meta.name}`,
        subtitle: "Avaliações Verificadas • Moova Pass",
        pillar: "GASTRONOMIA",
        image:
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
        href: "/lugares/casa-cerrado-contemporaneo-asa-sul",
      },
      {
        id: `${slug}-hosp-1`,
        title:
          slug === "brasilia"
            ? "B Hotel & Rooftop Brasília"
            : `Hotel Boutique ${meta.name}`,
        subtitle: "Tarifa especial para quem vai a eventos",
        pillar: "HOSPEDAGEM",
        image:
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
        href: "/para-produtores",
      },
      {
        id: `${slug}-turismo-1`,
        title:
          slug === "brasilia"
            ? "Tour Arquitetônico & Pôr do Sol no Lago"
            : `Roteiro Turístico Oficial ${meta.name}`,
        subtitle: "Guias credenciados • Reserva online",
        pillar: "TURISMO",
        image:
          "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800",
        href: "/eventos/sunset-pagode-sertanejo-pontao",
      },
      {
        id: `${slug}-cultura-2`,
        title:
          slug === "brasilia"
            ? "ECLIPSE // Open Air Techno"
            : `Festas & Shows em ${meta.name}`,
        subtitle: "QR Code Dinâmico TOTP 15s",
        pillar: "CULTURA",
        image:
          "https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=800",
        href: "/eventos/eclipse-techno-setor-de-clubes",
      },
      {
        id: `${slug}-gastro-2`,
        title:
          slug === "brasilia"
            ? "Kuro Izakaya & Ramen"
            : `Bares & Rooftops ${meta.name}`,
        subtitle: "Use seus Moovs direto na conta",
        pillar: "GASTRONOMIA",
        image:
          "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800",
        href: "/lugares/kuro-izakaya-asa-norte",
      },
      {
        id: `${slug}-hosp-2`,
        title:
          slug === "brasilia"
            ? "Royal Tulip Alvorada — Lago Paranoá"
            : `Resort & Bem-estar ${meta.name}`,
        subtitle: "Check-in integrado ao evento",
        pillar: "HOSPEDAGEM",
        image:
          "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800",
        href: "/para-produtores",
      },
      {
        id: `${slug}-turismo-2`,
        title:
          slug === "brasilia"
            ? "Torre de TV & Feira da Torre"
            : `Experiências Locais em ${meta.name}`,
        subtitle: "Curadoria Moova",
        pillar: "TURISMO",
        image:
          "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=800",
        href: "/lugares/sol-brunch-sudoeste",
      },
    ],
  };
}

async function CityContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const city = buildCityData(slug);
  return <CityHubClient city={city} />;
}

export default function CityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] text-zinc-900 flex items-center justify-center text-sm font-bold">
          Carregando guia da cidade...
        </div>
      }
    >
      <CityContent params={params} />
    </Suspense>
  );
}
