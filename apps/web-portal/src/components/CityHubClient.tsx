"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Theater,
  Utensils,
  Bell,
  Globe,
  MapPin,
} from "lucide-react";

export type CityPillar = "CULTURA" | "GASTRONOMIA" | "HOSPEDAGEM" | "TURISMO";

export interface CityListingItem {
  id: string;
  title: string;
  subtitle: string;
  pillar: CityPillar;
  image: string;
  href: string;
}

export interface CityHubData {
  slug: string;
  name: string;
  state: string;
  heroImage: string;
  items: CityListingItem[];
}

const PILLARS: {
  id: CityPillar;
  label: string;
  bg: string;
  text: string;
  border: string;
  icon: typeof Theater;
}[] = [
  {
    id: "CULTURA",
    label: "Cultura, Lazer e Bem-estar",
    bg: "#FF0F5B",
    text: "#E11D48",
    border: "#FF0F5B",
    icon: Theater,
  },
  {
    id: "GASTRONOMIA",
    label: "Gastronomia",
    bg: "#9BB800",
    text: "#65A30D",
    border: "#9BB800",
    icon: Utensils,
  },
  {
    id: "HOSPEDAGEM",
    label: "Hospedagem",
    bg: "#0088CC",
    text: "#0284C7",
    border: "#0088CC",
    icon: Bell,
  },
  {
    id: "TURISMO",
    label: "Turismo",
    bg: "#EAB308",
    text: "#CA8A04",
    border: "#EAB308",
    icon: Globe,
  },
];

const ALL_CITIES = [
  { slug: "brasilia", label: "Brasília" },
  { slug: "sao-paulo", label: "São Paulo" },
  { slug: "rio-de-janeiro", label: "Rio de Janeiro" },
  { slug: "belo-horizonte", label: "Belo Horizonte" },
  { slug: "salvador", label: "Salvador" },
  { slug: "recife", label: "Recife" },
  { slug: "fortaleza", label: "Fortaleza" },
  { slug: "curitiba", label: "Curitiba" },
  { slug: "porto-alegre", label: "Porto Alegre" },
  { slug: "florianopolis", label: "Florianópolis" },
  { slug: "goiania", label: "Goiânia" },
  { slug: "manaus", label: "Manaus" },
];

export function CityHubClient({ city }: { city: CityHubData }) {
  const [activePillar, setActivePillar] = useState<CityPillar | "ALL">("ALL");

  const filtered = useMemo(() => {
    if (activePillar === "ALL") return city.items;
    return city.items.filter((i) => i.pillar === activePillar);
  }, [activePillar, city.items]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      {/* Topbar Editorial com botão "Cadastre seu negócio" */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
            >
              <ArrowLeft className="w-4 h-4" />
              <img
                src="/brand/Color.svg"
                alt="MOOVA"
                className="h-6 w-auto object-contain"
              />
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
              <MapPin className="w-3.5 h-3.5 text-[#FF0F5B]" />
              {city.name} - {city.state}
            </span>
          </div>

          <Link
            href="/para-produtores"
            className="px-5 py-2.5 rounded-full bg-[#FF0F5B] hover:bg-[#e00b4f] text-white text-xs font-bold shadow-md shadow-pink-500/25 transition-colors"
          >
            Cadastre seu negócio
          </Link>
        </div>
      </header>

      {/* HERO "{Cidade} em um único lugar" */}
      <section className="relative h-[240px] sm:h-[290px] flex items-center justify-center overflow-hidden bg-zinc-900">
        <img
          src={city.heroImage}
          alt={city.name}
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/30" />
        <div className="relative z-10 text-center px-4 space-y-2">
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-lg">
            {city.name} em um único lugar
          </h1>
          <p className="text-xs sm:text-sm text-zinc-200 font-medium">
            Eventos, gastronomia verificada, hospedagem e turismo com benefícios Moova Pass
          </p>
        </div>
      </section>

      {/* 4 PILARES COLORIDOS SOBREPOSTOS À BASE DO HERO */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-20 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isSelected = activePillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() =>
                  setActivePillar(isSelected ? "ALL" : pillar.id)
                }
                style={{ backgroundColor: pillar.bg }}
                className={`py-3 px-4 rounded-full text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shadow-lg transition-transform cursor-pointer ${
                  isSelected
                    ? "ring-4 ring-zinc-900/25 scale-[1.02]"
                    : "hover:scale-[1.02] opacity-95 hover:opacity-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{pillar.label}</span>
              </button>
            );
          })}
        </div>

        {/* GRID DE CARDS (BORDA COLORIDA ABAIXO DA FOTO + TÍTULO NA COR DO PILAR) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((item) => {
            const pillarMeta = PILLARS.find((p) => p.id === item.pillar)!;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="group rounded-2xl overflow-hidden bg-white shadow-md hover:shadow-xl border border-zinc-100 transition-all flex flex-col"
              >
                <div className="aspect-[16/11] overflow-hidden bg-zinc-200">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div
                  className="h-1 w-full"
                  style={{ backgroundColor: pillarMeta.bg }}
                />
                <div className="p-4 text-center space-y-1 flex-1 flex flex-col justify-center">
                  <h2
                    className="font-bold text-sm leading-snug"
                    style={{ color: pillarMeta.text }}
                  >
                    {item.title}
                  </h2>
                  <p className="text-[11px] text-zinc-500">{item.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* SELETOR RÁPIDO DE OUTRAS CIDADES DO BRASIL */}
        <section className="pt-8 border-t border-zinc-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-black text-zinc-800">
              Explore outras cidades do Brasil
            </h3>
            <Link
              href="/para-produtores"
              className="text-xs font-bold text-[#FF0F5B] hover:underline"
            >
              Tem um negócio em outra cidade? Cadastre aqui →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_CITIES.map((c) => (
              <Link
                key={c.slug}
                href={`/cidades/${c.slug}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  c.slug === city.slug
                    ? "bg-zinc-900 text-white border-zinc-900"
                    : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                }`}
              >
                {c.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
