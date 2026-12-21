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

export function getEditorialArticleBySlug(slug: string): EditorialArticle | undefined {
  return EDITORIAL_ARTICLES.find((a) => a.slug === slug);
}
