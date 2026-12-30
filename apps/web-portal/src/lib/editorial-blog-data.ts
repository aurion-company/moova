import { translateDynamicText, type LangCode } from "@moova/i18n";

export interface EditorialCtaCard {
  type: "EVENTO" | "RESTAURANTE";
  title: string;
  subtitle: string;
  badge: string;
  href: string;
}

export interface EditorialArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  tag: string;
  city: string;
  readTime: string;
  publishedAt: string;
  author: string;
  coverUrl: string;
  keywords: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  linkedCtas: EditorialCtaCard[];
}

type ArticleTranslationOverride = {
  title: string;
  summary: string;
  tag: string;
  readTime: string;
  author: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  linkedCtas: {
    title: string;
    subtitle: string;
    badge: string;
  }[];
};

export const EDITORIAL_ARTICLES: EditorialArticle[] = [
  {
    id: "guide-fim-de-semana-plano-piloto",
    slug: "onde-ir-fim-de-semana-plano-piloto",
    title: "Onde ir neste fim de semana no Plano Piloto",
    summary:
      "Do techno no Setor de Clubes ao brunch artesanal no Sudoeste: o roteiro curado pela equipe Moova.",
    tag: "Roteiro da Semana",
    city: "Brasília - DF",
    readTime: "4 min de leitura",
    publishedAt: "2026-12-18",
    author: "Redação MOOVA Brasília",
    coverUrl:
      "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=1200&q=80&auto=format",
    keywords: [
      "o que fazer em brasília fim de semana",
      "roteiro plano piloto",
      "festas em brasília",
      "ingressos brasília",
    ],
    sections: [
      {
        heading: "Sexta-feira: Esquenta na Asa Sul + Pista Open Air",
        paragraphs: [
          "Se a ideia é começar o fim de semana no ritmo certo, a dobradinha entre a 405/409 Sul e o Setor de Clubes Sul segue imbatível. Comece por um jantar contemporâneo ou drinks autorais com reserva antecipada e siga para o festival sem enfrentar fila.",
          "Com a Carteira Digital MOOVA, seu ingresso usa QR Code Dinâmico (TOTP 15s) que funciona até sem sinal na portaria, além de gerar até 5% de volta em Moovs para abater na conta do restaurante.",
        ],
        bullets: [
          "20h00: Jantar e drinks no Casa Cerrado (Asa Sul) — use até R$ 20 off em Moovs.",
          "23h00: ECLIPSE // Open Air Techno no Orla Club (Setor de Clubes Sul).",
        ],
      },
      {
        heading: "Sábado: Stand-up Comedy & Pôr do Sol no Lago Paranoá",
        paragraphs: [
          "O sábado pede sol à beira do lago no Pontão e boas risadas à noite. A agenda de Stand-up Comedy em Brasília está lotada com turnês nacionais de Afonso Padilha, Renato Albani, Whindersson Nunes e Rodrigo Marques.",
        ],
        bullets: [
          "16h00: Sunset do Lago — Pagode & Sertanejo no Pontão do Lago Sul.",
          "21h00: Afonso Padilha — Como Nossos Pais no Teatro Royal Tulip.",
        ],
      },
      {
        heading: "Domingo: Cultura à Luz de Velas e Brunch no Sudoeste",
        paragraphs: [
          "Para fechar o fim de semana sem pressa, aposte no brunch artesanal do Sudoeste pela manhã e encerre com o Starlight Concert à luz de velas na Asa Norte.",
        ],
      },
    ],
    linkedCtas: [
      {
        type: "EVENTO",
        title: "ECLIPSE // Open Air Techno",
        subtitle: "Orla Club • Setor de Clubes Sul",
        badge: "A partir de R$ 100 • +5% Moovs",
        href: "/eventos/eclipse-techno-setor-de-clubes",
      },
      {
        type: "RESTAURANTE",
        title: "Casa Cerrado Cozinha Contemporânea",
        subtitle: "Asa Sul • Avaliação 4.9 ★ Verificada",
        badge: "Até R$ 20 off com Moovs",
        href: "/lugares/casa-cerrado-contemporaneo-asa-sul",
      },
    ],
  },
  {
    id: "guide-melhores-rooftops-bsb",
    slug: "melhores-rooftops-por-do-sol-brasilia",
    title: "Os 7 melhores rooftops para ver o pôr do sol em Brasília",
    summary:
      "Drinks autorais, vista panorâmica do Lago Paranoá e benefícios exclusivos para assinantes Moova Pass.",
    tag: "Gastronomia & Drinks",
    city: "Brasília - DF",
    readTime: "5 min de leitura",
    publishedAt: "2026-12-17",
    author: "Curadoria Gastronômica MOOVA",
    coverUrl:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1200&q=80&auto=format",
    keywords: [
      "melhores rooftops brasília",
      "pôr do sol brasília bares",
      "drinks autorais shn",
      "onde comer lago sul",
    ],
    sections: [
      {
        heading: "Por que o pôr do sol de Brasília é um espetáculo à parte",
        paragraphs: [
          "O horizonte aberto do Plano Piloto e o reflexo no Lago Paranoá transformam o fim de tarde em Brasília em um dos cenários mais disputados do país. Para garantir mesa na beira do terraço sem fila, a dica de ouro é reservar com sinal antecipado convertido 100% em consumação.",
        ],
      },
      {
        heading: "Os destaques da nossa curadoria verificada",
        paragraphs: [
          "Todas as notas exibidas na MOOVA vêm exclusivamente de quem realmente fez check-in ou concluiu reserva no local — garantindo recomendações reais sem avaliações falsas.",
        ],
        bullets: [
          "Skyline Rooftop & Cocktails (SHN): DJ sunset e Welcome Drink para assinantes Moova Pass.",
          "Pontão do Lago Sul: brisa do lago, decks abertos e programação musical nos fins de semana.",
          "Orla Club Terrace (Setor de Clubes Sul): vista panorâmica do lago com carta de gins autorais.",
        ],
      },
    ],
    linkedCtas: [
      {
        type: "RESTAURANTE",
        title: "Skyline Rooftop & Cocktails",
        subtitle: "Setor Hoteleiro Norte • DJ Sunset",
        badge: "Welcome Drink Moova Pass",
        href: "/lugares/skyline-rooftop-shn",
      },
      {
        type: "EVENTO",
        title: "Sunset do Lago — Pagode & Sertanejo",
        subtitle: "Pontão do Lago Sul",
        badge: "Frente Palco • 2º Lote",
        href: "/eventos/sunset-pagode-sertanejo-pontao",
      },
    ],
  },
  {
    id: "guide-esquenta-asa-sul",
    slug: "esquenta-oficial-asa-sul",
    title: "Esquenta Oficial na Asa Sul: 5 paradas antes da festa",
    summary:
      "Restaurantes e bares na 405 e 409 Sul onde você usa seu saldo de Moovs direto na conta.",
    tag: "Guia Moova",
    city: "Brasília - DF",
    readTime: "3 min de leitura",
    publishedAt: "2026-12-16",
    author: "Redação MOOVA Brasília",
    coverUrl:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80&auto=format",
    keywords: [
      "bares asa sul brasília",
      "esquenta 405 sul",
      "onde comer asa sul",
      "cashback restaurantes brasília",
    ],
    sections: [
      {
        heading: "Como transformar seu cashback de ingresso em drinks na Asa Sul",
        paragraphs: [
          "Cada ingresso comprado na MOOVA devolve de 2% a 5% em Moovs direto na sua carteira. Em vez de deixar o saldo parado, você pode resgatar vouchers de desconto nos bares e restaurantes parceiros da Asa Sul antes de ir para o show.",
        ],
        bullets: [
          "409 Sul: gastronomia contemporânea e vinhos para abrir a noite.",
          "405 Sul: bares de rua, stand-up no Beco Comedy Club e petiscos artesanais.",
          "404/406 Sul: izakayas, ramen e coquetelaria rápida antes da balada.",
        ],
      },
    ],
    linkedCtas: [
      {
        type: "EVENTO",
        title: "Noite de Stand-up — Clube da 405 Sul",
        subtitle: "Beco Comedy Club • Asa Sul",
        badge: "Lote Promocional • R$ 75",
        href: "/eventos/comedia-na-405-sul-standup",
      },
      {
        type: "RESTAURANTE",
        title: "Casa Cerrado Cozinha Contemporânea",
        subtitle: "Asa Sul • Carta de Vinhos",
        badge: "Aceita Moovs na conta",
        href: "/lugares/casa-cerrado-contemporaneo-asa-sul",
      },
    ],
  },
  {
    id: "guide-standup-brasilia-2026",
    slug: "melhores-shows-stand-up-comedy-brasilia",
    title: "Agenda de Stand-up Comedy em Brasília: os maiores shows do mês",
    summary:
      "Afonso Padilha, Renato Albani, Whindersson Nunes, Rodrigo Marques e Ivangélica desembarcam na capital.",
    tag: "Stand-up & Cultura",
    city: "Brasília - DF",
    readTime: "4 min de leitura",
    publishedAt: "2026-12-18",
    author: "Redação MOOVA Cultura",
    coverUrl: "/events/afonso-padilha-como-nossos-pais.jpg",
    keywords: [
      "stand up comedy brasília",
      "ingressos afonso padilha brasília",
      "renato albani brasília",
      "whindersson nunes brasília",
    ],
    sections: [
      {
        heading: "Temporada histórica de humor em Brasília",
        paragraphs: [
          "Brasília consolidou-se como uma das principais praças de stand-up comedy do Brasil, recebendo grandes solos no Centro de Convenções Ulysses Guimarães, Teatro Royal Tulip, Arena BRB Nilson Nelson e Beco Comedy Club.",
        ],
        bullets: [
          "Afonso Padilha — Como Nossos Pais (Teatro Royal Tulip).",
          "Renato Albani — Salve-se Quem Puder (Centro de Convenções Ulysses Guimarães).",
          "Whindersson Nunes — Isso Definitivamente Não É Um Culto (Arena BRB Nilson Nelson).",
          "Rodrigo Marques e Ivangélica em sessões especiais na Asa Sul.",
        ],
      },
    ],
    linkedCtas: [
      {
        type: "EVENTO",
        title: "Afonso Padilha — Como Nossos Pais",
        subtitle: "Teatro Royal Tulip Brasília Alvorada",
        badge: "A partir de R$ 60 • +5% Moovs",
        href: "/eventos/afonso-padilha-como-nossos-pais",
      },
      {
        type: "EVENTO",
        title: "Renato Albani — Salve-se Quem Puder",
        subtitle: "Centro de Convenções Ulysses Guimarães",
        badge: "Plateia A • 2º Lote",
        href: "/eventos/renato-albani-salve-se-quem-puder",
      },
    ],
  },
  {
    id: "guide-concertos-luz-de-velas",
    slug: "concertos-a-luz-de-velas-teatro-brasilia",
    title: "Concertos à luz de velas e teatro: programas imperdíveis em Brasília",
    summary:
      "Do Starlight Concert no Brasília Shopping às temporadas premiadas no CCBB: escolha seu assento numerado.",
    tag: "Teatro & Música",
    city: "Brasília - DF",
    readTime: "3 min de leitura",
    publishedAt: "2026-12-15",
    author: "Redação MOOVA Cultura",
    coverUrl: "/events/starlight-concert.jpg",
    keywords: [
      "starlight concert brasília",
      "concerto à luz de velas brasília",
      "teatro ccbb brasília ingressos",
    ],
    sections: [
      {
        heading: "Escolha sua poltrona exata no Mapa Interativo",
        paragraphs: [
          "Nos eventos teatrais e concertos da MOOVA, você visualiza o palco e escolhe sua poltrona numerada direto no mapa vetorial SVG — garantindo a melhor acústica e visão antes de fechar o Pix.",
        ],
      },
    ],
    linkedCtas: [
      {
        type: "EVENTO",
        title: "Starlight Concert — Clássicos à Luz de Velas",
        subtitle: "Teatro Brasília Shopping • Asa Norte",
        badge: "Exclusivo MOOVA • R$ 49",
        href: "/eventos/starlight-concert-brasilia",
      },
      {
        type: "EVENTO",
        title: "O Auto da Compadecida — Temporada CCBB",
        subtitle: "CCBB Brasília — Teatro I",
        badge: "Meia-Entrada • R$ 45",
        href: "/eventos/o-auto-da-compadecida-ccbb-bsb",
      },
    ],
  },
  {
    id: "guide-moova-pass-moovs-economia",
    slug: "como-economizar-em-shows-e-restaurantes-com-moova-pass",
    title: "Como economizar até R$ 200/mês em shows e restaurantes com Moovs",
    summary:
      "Entenda como combinar taxa zero do Moova Pass, cashback Moovs, sorteios exclusivos e fotos oficiais com desconto.",
    tag: "Guia Moova",
    city: "Brasil",
    readTime: "4 min de leitura",
    publishedAt: "2026-12-14",
    author: "Equipe MOOVA Club",
    coverUrl:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&q=80&auto=format",
    keywords: [
      "moova pass vale a pena",
      "ingressos sem taxa de conveniência",
      "cashback eventos brasil",
    ],
    sections: [
      {
        heading: "Clube pensado para quem sai pelo menos 2 vezes no mês",
        paragraphs: [
          "Com o Moova Club (R$ 19,90/mês) ou Moova Black (R$ 49,90/mês), apenas um ou dois ingressos já pagam a assinatura inteira com a isenção/desconto de taxa de conveniência — e você ainda ganha acesso antecipado, sorteios VIP e descontos no MOOVA Fotos.",
        ],
      },
    ],
    linkedCtas: [
      {
        type: "EVENTO",
        title: "Conhecer Planos Moova Pass",
        subtitle: "Club R$ 19,90/mês • Black R$ 49,90/mês",
        badge: "Taxa Zero + Sorteios",
        href: "/moova-pass",
      },
    ],
  },
];

const ARTICLE_TRANSLATIONS: Record<
  Exclude<LangCode, "pt-BR">,
  Record<string, ArticleTranslationOverride>
> = {
  en: {
    "onde-ir-fim-de-semana-plano-piloto": {
      title: "Where to Go This Weekend in Plano Piloto",
      summary:
        "From open-air techno at Setor de Clubes to artisanal brunch in Sudoeste: the weekend itinerary curated by the Moova team.",
      tag: "Weekly Guide",
      readTime: "4 min read",
      author: "MOOVA Brasília Editorial Desk",
      sections: [
        {
          heading: "Friday: Pre-Party Drinks in Asa Sul + Open-Air Dancefloor",
          paragraphs: [
            "If your goal is kicking off the weekend at the right pace, pairing 405/409 Sul with Setor de Clubes Sul remains unbeatable. Start with contemporary dining or signature cocktails on an early reservation, then head straight to the festival with zero lines.",
            "With the MOOVA Digital Wallet, your ticket uses a Dynamic QR Code (15s TOTP) that works even offline at the gate, while earning up to 5% back in Moovs to spend on your restaurant check.",
          ],
          bullets: [
            "8:00 PM: Dinner & cocktails at Casa Cerrado (Asa Sul) — redeem up to R$ 20 off in Moovs.",
            "11:00 PM: ECLIPSE // Open Air Techno at Orla Club (Setor de Clubes Sul).",
          ],
        },
        {
          heading: "Saturday: Stand-up Comedy & Sunset by Paranoá Lake",
          paragraphs: [
            "Saturday calls for lakeside sunshine at Pontão followed by great laughs at night. Brasília's Stand-up Comedy calendar is packed with national tours by Afonso Padilha, Renato Albani, Whindersson Nunes, and Rodrigo Marques.",
          ],
          bullets: [
            "4:00 PM: Lakeside Sunset — Pagode & Sertanejo at Pontão do Lago Sul.",
            "9:00 PM: Afonso Padilha — Como Nossos Pais at Royal Tulip Theater.",
          ],
        },
        {
          heading: "Sunday: Candlelight Concerts & Artisanal Brunch in Sudoeste",
          paragraphs: [
            "To wrap up the weekend unhurried, enjoy an artisanal morning brunch in Sudoeste and close out the night with a candlelight Starlight Concert in Asa Norte.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "ECLIPSE // Open Air Techno",
          subtitle: "Orla Club • Setor de Clubes Sul",
          badge: "From R$ 100 • +5% Moovs",
        },
        {
          title: "Casa Cerrado Contemporary Kitchen",
          subtitle: "Asa Sul • 4.9 ★ Verified Rating",
          badge: "Up to R$ 20 off with Moovs",
        },
      ],
    },
    "melhores-rooftops-por-do-sol-brasilia": {
      title: "The 7 Best Rooftops to Watch the Sunset in Brasília",
      summary:
        "Signature cocktails, panoramic views of Paranoá Lake, and exclusive perks for Moova Pass members.",
      tag: "Dining & Cocktails",
      readTime: "5 min read",
      author: "MOOVA Dining Curation",
      sections: [
        {
          heading: "Why Brasília's sunset is a show of its own",
          paragraphs: [
            "Plano Piloto's wide horizon and the reflection across Paranoá Lake turn late afternoons in Brasília into one of Brazil's most sought-after views. To secure a terrace-edge table without waiting, book ahead with a deposit converted 100% into dining credit.",
          ],
        },
        {
          heading: "Highlights from our verified curation",
          paragraphs: [
            "Every rating displayed on MOOVA comes exclusively from guests who completed check-in or a verified reservation at the venue — ensuring authentic reviews with zero fake ratings.",
          ],
          bullets: [
            "Skyline Rooftop & Cocktails (SHN): Sunset DJ sets and a complimentary Welcome Drink for Moova Pass members.",
            "Pontão do Lago Sul: Lake breeze, open-air decks, and live weekend music lineups.",
            "Orla Club Terrace (Setor de Clubes Sul): Panoramic waterfront views with craft gin cocktails.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Skyline Rooftop & Cocktails",
          subtitle: "North Hotel Sector • Sunset DJ",
          badge: "Moova Pass Welcome Drink",
        },
        {
          title: "Lakeside Sunset — Pagode & Sertanejo",
          subtitle: "Pontão do Lago Sul",
          badge: "Frontstage • Tier 2",
        },
      ],
    },
    "esquenta-oficial-asa-sul": {
      title: "Official Asa Sul Pre-Game: 5 Stops Before the Party",
      summary:
        "Restaurants and cocktail bars on 405 and 409 Sul where you can spend your Moovs balance directly on the bill.",
      tag: "Moova Guide",
      readTime: "3 min read",
      author: "MOOVA Brasília Editorial Desk",
      sections: [
        {
          heading: "How to turn ticket cashback into cocktails in Asa Sul",
          paragraphs: [
            "Every ticket purchased on MOOVA gives you 2% to 5% back in Moovs straight into your wallet. Instead of letting your balance sit idle, redeem instant discount vouchers at partner bars and restaurants in Asa Sul before heading to the show.",
          ],
          bullets: [
            "409 Sul: Contemporary dining and curated wine lists to start the evening.",
            "405 Sul: Street bars, stand-up comedy at Beco Comedy Club, and craft tapas.",
            "404/406 Sul: Izakayas, ramen spots, and fast mixology before the club.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Stand-up Night — 405 Sul Comedy Club",
          subtitle: "Beco Comedy Club • Asa Sul",
          badge: "Promo Batch • R$ 75",
        },
        {
          title: "Casa Cerrado Contemporary Kitchen",
          subtitle: "Asa Sul • Curated Wine List",
          badge: "Accepts Moovs on the bill",
        },
      ],
    },
    "melhores-shows-stand-up-comedy-brasilia": {
      title: "Stand-up Comedy Lineup in Brasília: Biggest Shows of the Month",
      summary:
        "Afonso Padilha, Renato Albani, Whindersson Nunes, Rodrigo Marques, and Ivangélica take the stage in the capital.",
      tag: "Stand-up & Culture",
      readTime: "4 min read",
      author: "MOOVA Culture Desk",
      sections: [
        {
          heading: "A historic comedy season in Brasília",
          paragraphs: [
            "Brasília has cemented its place as one of Brazil's top stand-up comedy hubs, hosting sold-out specials at Ulysses Guimarães Convention Center, Royal Tulip Theater, Arena BRB Nilson Nelson, and Beco Comedy Club.",
          ],
          bullets: [
            "Afonso Padilha — Como Nossos Pais (Royal Tulip Theater).",
            "Renato Albani — Salve-se Quem Puder (Ulysses Guimarães Convention Center).",
            "Whindersson Nunes — Special Tour (Arena BRB Nilson Nelson).",
            "Rodrigo Marques and Ivangélica in special intimate sessions in Asa Sul.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Afonso Padilha — Como Nossos Pais",
          subtitle: "Royal Tulip Brasília Alvorada Theater",
          badge: "From R$ 60 • +5% Moovs",
        },
        {
          title: "Renato Albani — Salve-se Quem Puder",
          subtitle: "Ulysses Guimarães Convention Center",
          badge: "Orchestra A • Tier 2",
        },
      ],
    },
    "concertos-a-luz-de-velas-teatro-brasilia": {
      title: "Candlelight Concerts & Theater: Must-See Nights in Brasília",
      summary:
        "From Starlight Concerts at Brasília Shopping to award-winning runs at CCBB: pick your exact numbered seat.",
      tag: "Theater & Music",
      readTime: "3 min read",
      author: "MOOVA Culture Desk",
      sections: [
        {
          heading: "Pick your exact seat on the Interactive Vector Map",
          paragraphs: [
            "For theater runs and concerts on MOOVA, you can preview the stage angle and choose your exact assigned seat right on the interactive SVG map — locking in the best acoustics and sightlines before paying via Pix.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Starlight Concert — Classics by Candlelight",
          subtitle: "Brasília Shopping Theater • Asa Norte",
          badge: "MOOVA Exclusive • R$ 49",
        },
        {
          title: "O Auto da Compadecida — CCBB Season",
          subtitle: "CCBB Brasília — Theater I",
          badge: "Half-Price • R$ 45",
        },
      ],
    },
    "como-economizar-em-shows-e-restaurantes-com-moova-pass": {
      title: "How to Save Up to R$ 200/Month on Shows & Dining with Moovs",
      summary:
        "Learn how to combine Moova Pass zero service fees, Moovs cashback, VIP giveaways, and official photo discounts.",
      tag: "Moova Guide",
      readTime: "4 min read",
      author: "MOOVA Club Team",
      sections: [
        {
          heading: "Built for anyone who goes out at least twice a month",
          paragraphs: [
            "With Moova Club (R$ 19.90/mo) or Moova Black (R$ 49.90/mo), just one or two tickets pay for your entire membership through waived/discounted service fees — plus early-bird access, VIP giveaways, and discounts on MOOVA Photos.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Explore Moova Pass Plans",
          subtitle: "Club R$ 19.90/mo • Black R$ 49.90/mo",
          badge: "Zero Fee + VIP Giveaways",
        },
      ],
    },
  },
  es: {
    "onde-ir-fim-de-semana-plano-piloto": {
      title: "Dónde ir este fin de semana en Plano Piloto",
      summary:
        "Del techno open air en el Setor de Clubes al brunch artesanal en Sudoeste: la ruta curada por el equipo Moova.",
      tag: "Ruta de la Semana",
      readTime: "4 min de lectura",
      author: "Redacción MOOVA Brasilia",
      sections: [
        {
          heading: "Viernes: Previa en Asa Sul + Pista Open Air",
          paragraphs: [
            "Si la idea es empezar el fin de semana al ritmo ideal, combinar la 405/409 Sul con el Setor de Clubes Sul sigue siendo imbatible. Empieza con una cena contemporánea o cócteles de autor con reserva anticipada y sigue al festival sin filas.",
            "Con la Billetera Digital MOOVA, tu entrada usa Código QR Dinámico (TOTP 15s) que funciona incluso sin señal en puerta, además de devolver hasta 5% en Moovs para descontar en el restaurante.",
          ],
          bullets: [
            "20:00: Cena y cócteles en Casa Cerrado (Asa Sul) — usa hasta R$ 20 off en Moovs.",
            "23:00: ECLIPSE // Open Air Techno en Orla Club (Setor de Clubes Sul).",
          ],
        },
        {
          heading: "Sábado: Stand-up Comedy y Atardecer en el Lago Paranoá",
          paragraphs: [
            "El sábado pide sol frente al lago en Pontão y buenas risas por la noche. La cartelera de Stand-up Comedy en Brasilia llega repleta con giras nacionales de Afonso Padilha, Renato Albani, Whindersson Nunes y Rodrigo Marques.",
          ],
          bullets: [
            "16:00: Sunset del Lago — Pagode & Sertanejo en Pontão do Lago Sul.",
            "21:00: Afonso Padilha — Como Nossos Pais en el Teatro Royal Tulip.",
          ],
        },
        {
          heading: "Domingo: Conciertos a la Luz de las Velas y Brunch en Sudoeste",
          paragraphs: [
            "Para cerrar el fin de semana sin prisa, disfruta un brunch artesanal por la mañana en Sudoeste y termina con el Starlight Concert a la luz de las velas en Asa Norte.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "ECLIPSE // Open Air Techno",
          subtitle: "Orla Club • Setor de Clubes Sul",
          badge: "Desde R$ 100 • +5% Moovs",
        },
        {
          title: "Casa Cerrado Cocina Contemporánea",
          subtitle: "Asa Sul • Calificación 4.9 ★ Verificada",
          badge: "Hasta R$ 20 off con Moovs",
        },
      ],
    },
    "melhores-rooftops-por-do-sol-brasilia": {
      title: "Los 7 mejores rooftops para ver el atardecer en Brasilia",
      summary:
        "Cócteles de autor, vista panorámica del Lago Paranoá y beneficios exclusivos para miembros Moova Pass.",
      tag: "Gastronomía y Cócteles",
      readTime: "5 min de lectura",
      author: "Curaduría Gastronómica MOOVA",
      sections: [
        {
          heading: "Por qué el atardecer de Brasilia es un espectáculo único",
          paragraphs: [
            "El horizonte abierto del Plano Piloto y el reflejo sobre el Lago Paranoá convierten la tarde en Brasilia en uno de los escenarios más buscados del país. Para asegurar mesa en la terraza sin filas, reserva con anticipo convertido 100% en consumo.",
          ],
        },
        {
          heading: "Los destacados de nuestra curaduría verificada",
          paragraphs: [
            "Todas las calificaciones en MOOVA provienen exclusivamente de clientes con check-in o reserva confirmada en el local — garantizando reseñas reales sin opiniones falsas.",
          ],
          bullets: [
            "Skyline Rooftop & Cocktails (SHN): DJ sunset y Welcome Drink para suscriptores Moova Pass.",
            "Pontão do Lago Sul: brisa del lago, terrazas abiertas y música en vivo los fines de semana.",
            "Orla Club Terrace (Setor de Clubes Sul): vista panorámica del lago con carta de gins de autor.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Skyline Rooftop & Cocktails",
          subtitle: "Sector Hotelero Norte • DJ Sunset",
          badge: "Welcome Drink Moova Pass",
        },
        {
          title: "Sunset del Lago — Pagode & Sertanejo",
          subtitle: "Pontão do Lago Sul",
          badge: "Frente al Escenario • 2.º Lote",
        },
      ],
    },
    "esquenta-oficial-asa-sul": {
      title: "Previa Oficial en Asa Sul: 5 paradas antes de la fiesta",
      summary:
        "Restaurantes y bares en la 405 y 409 Sul donde usas tu saldo de Moovs directo en la cuenta.",
      tag: "Guía Moova",
      readTime: "3 min de lectura",
      author: "Redacción MOOVA Brasilia",
      sections: [
        {
          heading: "Cómo convertir tu cashback de entradas en cócteles en Asa Sul",
          paragraphs: [
            "Cada entrada comprada en MOOVA devuelve entre 2% y 5% en Moovs directo a tu billetera. En lugar de dejar el saldo quieto, canjea cupones de descuento en bares y restaurantes asociados de Asa Sul antes de ir al show.",
          ],
          bullets: [
            "409 Sul: gastronomía contemporánea y vinos para abrir la noche.",
            "405 Sul: bares, stand-up en Beco Comedy Club y tapas artesanales.",
            "404/406 Sul: izakayas, ramen y coctelería rápida antes de la fiesta.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Noche de Stand-up — Club de la 405 Sul",
          subtitle: "Beco Comedy Club • Asa Sul",
          badge: "Lote Promocional • R$ 75",
        },
        {
          title: "Casa Cerrado Cocina Contemporánea",
          subtitle: "Asa Sul • Carta de Vinos",
          badge: "Acepta Moovs en la cuenta",
        },
      ],
    },
    "melhores-shows-stand-up-comedy-brasilia": {
      title: "Cartelera de Stand-up Comedy en Brasilia: los grandes shows del mes",
      summary:
        "Afonso Padilha, Renato Albani, Whindersson Nunes, Rodrigo Marques e Ivangélica llegan a la capital.",
      tag: "Stand-up y Cultura",
      readTime: "4 min de lectura",
      author: "Redacción MOOVA Cultura",
      sections: [
        {
          heading: "Temporada histórica de comedia en Brasilia",
          paragraphs: [
            "Brasilia se consolidó como una de las principales plazas de stand-up comedy de Brasil, recibiendo grandes especiales en el Centro de Convenciones Ulysses Guimarães, Teatro Royal Tulip, Arena BRB Nilson Nelson y Beco Comedy Club.",
          ],
          bullets: [
            "Afonso Padilha — Como Nossos Pais (Teatro Royal Tulip).",
            "Renato Albani — Salve-se Quem Puder (Centro de Convenciones Ulysses Guimarães).",
            "Whindersson Nunes — Gira Especial (Arena BRB Nilson Nelson).",
            "Rodrigo Marques e Ivangélica en funciones especiales en Asa Sul.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Afonso Padilha — Como Nossos Pais",
          subtitle: "Teatro Royal Tulip Brasília Alvorada",
          badge: "Desde R$ 60 • +5% Moovs",
        },
        {
          title: "Renato Albani — Salve-se Quem Puder",
          subtitle: "Centro de Convenciones Ulysses Guimarães",
          badge: "Platea A • 2.º Lote",
        },
      ],
    },
    "concertos-a-luz-de-velas-teatro-brasilia": {
      title: "Conciertos a la luz de las velas y teatro: imperdibles en Brasilia",
      summary:
        "Del Starlight Concert en Brasília Shopping a las temporadas premiadas en el CCBB: elige tu butaca numerada.",
      tag: "Teatro y Música",
      readTime: "3 min de lectura",
      author: "Redacción MOOVA Cultura",
      sections: [
        {
          heading: "Elige tu butaca exacta en el Mapa Interactivo",
          paragraphs: [
            "En los eventos de teatro y conciertos de MOOVA, visualizas el escenario y eliges tu asiento numerado directamente en el mapa vectorial SVG — asegurando la mejor acústica y vista antes de pagar con Pix.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Starlight Concert — Clásicos a la Luz de las Velas",
          subtitle: "Teatro Brasília Shopping • Asa Norte",
          badge: "Exclusivo MOOVA • R$ 49",
        },
        {
          title: "O Auto da Compadecida — Temporada CCBB",
          subtitle: "CCBB Brasilia — Teatro I",
          badge: "Media Entrada • R$ 45",
        },
      ],
    },
    "como-economizar-em-shows-e-restaurantes-com-moova-pass": {
      title: "Cómo ahorrar hasta R$ 200/mes en shows y restaurantes con Moovs",
      summary:
        "Descubre cómo combinar comisión cero de Moova Pass, cashback Moovs, sorteos exclusivos y fotos oficiales con descuento.",
      tag: "Guía Moova",
      readTime: "4 min de lectura",
      author: "Equipo MOOVA Club",
      sections: [
        {
          heading: "Un club pensado para quienes salen al menos 2 veces al mes",
          paragraphs: [
            "Con Moova Club (R$ 19,90/mes) o Moova Black (R$ 49,90/mes), solo una o dos entradas ya pagan toda la suscripción gracias a la exención de cargos por servicio — además de preventas, sorteos VIP y descuentos en MOOVA Fotos.",
          ],
        },
      ],
      linkedCtas: [
        {
          title: "Conocer Planes Moova Pass",
          subtitle: "Club R$ 19,90/mes • Black R$ 49,90/mes",
          badge: "Tasa Cero + Sorteos",
        },
      ],
    },
  },
};

export function localizeEditorialArticle(
  article: EditorialArticle,
  lang: LangCode
): EditorialArticle {
  if (lang === "pt-BR") return article;
  const ov = ARTICLE_TRANSLATIONS[lang][article.slug];
  if (!ov) {
    return {
      ...article,
      title: translateDynamicText(article.title, lang),
      summary: translateDynamicText(article.summary, lang),
      tag: translateDynamicText(article.tag, lang),
      readTime: translateDynamicText(article.readTime, lang),
    };
  }
  return {
    ...article,
    title: ov.title,
    summary: ov.summary,
    tag: ov.tag,
    readTime: ov.readTime,
    author: ov.author,
    sections: ov.sections,
    linkedCtas: article.linkedCtas.map((cta, idx) => ({
      ...cta,
      ...(ov.linkedCtas[idx] ?? {}),
    })),
  };
}

export function getLocalizedEditorialArticles(
  lang: LangCode
): EditorialArticle[] {
  return EDITORIAL_ARTICLES.map((a) => localizeEditorialArticle(a, lang));
}

export function getEditorialArticleBySlug(
  slug: string,
  lang: LangCode = "pt-BR"
): EditorialArticle | undefined {
  const found = EDITORIAL_ARTICLES.find((a) => a.slug === slug);
  return found ? localizeEditorialArticle(found, lang) : undefined;
}

export function localizeHomeGuideCard<
  T extends {
    slug: string;
    title: string;
    summary: string;
    tag: string;
    readTime: string;
  },
>(guide: T, lang: LangCode): T {
  if (lang === "pt-BR") return guide;
  const ov = ARTICLE_TRANSLATIONS[lang][guide.slug];
  if (ov) {
    return {
      ...guide,
      title: ov.title,
      summary: ov.summary,
      tag: ov.tag,
      readTime: ov.readTime,
    };
  }
  return {
    ...guide,
    title: translateDynamicText(guide.title, lang),
    summary: translateDynamicText(guide.summary, lang),
    tag: translateDynamicText(guide.tag, lang),
    readTime: translateDynamicText(guide.readTime, lang),
  };
}
