import { Suspense } from "react";
import type { Metadata } from "next";
import { CityHubClient, type CityHubData } from "@/components/CityHubClient";
import { absoluteUrl } from "@/lib/seo";

const CITY_METADATA: Record<string, { name: string; state: string; hero: string }> = {
  "rio-branco": { name: "Rio Branco", state: "AC", hero: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1600" },
  maceio: { name: "Maceió", state: "AL", hero: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600" },
  macapa: { name: "Macapá", state: "AP", hero: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1600" },
  manaus: { name: "Manaus", state: "AM", hero: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1600" },
  salvador: { name: "Salvador", state: "BA", hero: "https://images.unsplash.com/photo-1518639192441-8fce0a366e2e?w=1600" },
  fortaleza: { name: "Fortaleza", state: "CE", hero: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1600" },
  brasilia: { name: "Brasília", state: "DF", hero: "https://images.unsplash.com/photo-1595433707802-6b2626ef1c91?w=1600" },
  vitoria: { name: "Vitória", state: "ES", hero: "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600" },
  goiania: { name: "Goiânia", state: "GO", hero: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1600" },
  "sao-luis": { name: "São Luís", state: "MA", hero: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1600" },
  cuiaba: { name: "Cuiabá", state: "MT", hero: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600" },
  "campo-grande": { name: "Campo Grande", state: "MS", hero: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1600" },
  "belo-horizonte": { name: "Belo Horizonte", state: "MG", hero: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1600" },
  belem: { name: "Belém", state: "PA", hero: "https://images.unsplash.com/photo-1425913397330-cf8af2ff40a1?w=1600" },
  "joao-pessoa": { name: "João Pessoa", state: "PB", hero: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=1600" },
  curitiba: { name: "Curitiba", state: "PR", hero: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1600" },
  recife: { name: "Recife", state: "PE", hero: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1600" },
  teresina: { name: "Teresina", state: "PI", hero: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600" },
  "rio-de-janeiro": { name: "Rio de Janeiro", state: "RJ", hero: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=1600" },
  natal: { name: "Natal", state: "RN", hero: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80" },
  "porto-alegre": { name: "Porto Alegre", state: "RS", hero: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1600" },
  "porto-velho": { name: "Porto Velho", state: "RO", hero: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1600" },
  "boa-vista": { name: "Boa Vista", state: "RR", hero: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600" },
  florianopolis: { name: "Florianópolis", state: "SC", hero: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1600" },
  "sao-paulo": { name: "São Paulo", state: "SP", hero: "https://images.unsplash.com/photo-1543059080-f9b1272213d5?w=1600" },
  aracaju: { name: "Aracaju", state: "SE", hero: "https://images.unsplash.com/photo-1468413253725-0d5181091126?w=1600" },
  palmas: { name: "Palmas", state: "TO", hero: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1600" },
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
          "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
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
          "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800",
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const city = buildCityData(slug);
  const title = `Eventos, Shows e Gastronomia em ${city.name} (${city.state})`;
  const description = `Agenda completa em ${city.name}: ingressos oficiais com cashback Moovs, bar antecipado com desconto, estacionamento reservado e restaurantes verificados.`;
  return {
    title,
    description,
    alternates: { canonical: `/cidades/${city.slug}` },
    openGraph: {
      url: absoluteUrl(`/cidades/${city.slug}`),
      title,
      description,
      images: [{ url: city.heroImage }],
    },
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
