export type EventCategory =
  | 'Todos'
  | 'Festivais'
  | 'Eletrônica'
  | 'Sertanejo'
  | 'Gastronomia'
  | 'Pagode';

export interface TicketTier {
  id: string;
  name: string;
  lot: string;
  price: number;
  fee: number;
  cashbackMoovs: number;
}

export interface MobileEvent {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<EventCategory, 'Todos'>;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  region: string;
  priceFrom: number;
  cashbackPercent: number;
  badge?: string;
  accentColor: string;
  attendingCount: number;
  tiers: TicketTier[];
}

export interface LineupSlot {
  id: string;
  eventId: string;
  eventShort: string;
  stage: string;
  artist: string;
  genre: string;
  startTime: string;
  endTime: string;
  status: 'Ao Vivo' | 'A Seguir' | 'Confirmado';
}

export interface WalletTicket {
  id: string;
  eventId: string;
  eventTitle: string;
  dateLabel: string;
  venue: string;
  sector: string;
  lot: string;
  holderName: string;
  ticketCode: string;
  totpSecret: string;
  offlineSyncedAt: string;
  resalePrice: number;
  inResaleQueue?: boolean;
  transferredTo?: string;
}

export interface GaleraPollOption {
  id: string;
  label: string;
  votes: number;
}

export interface GaleraGroup {
  id: string;
  name: string;
  vibe: string;
  membersCount: number;
  onlineCount: number;
  nextEvent: string;
  splitEstimate: string;
  pollQuestion: string;
  pollOptions: GaleraPollOption[];
  votedOptionId?: string;
}

export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  neighborhood: string;
  eventId: string;
  eventTitle: string;
  musicTags: string[];
  bio: string;
  compatibility: number;
  verified: boolean;
  initials: string;
  avatarBg: string;
  availableGeneral: boolean;
}

export interface MoovsTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: 'earn' | 'redeem';
}

export interface RaffleItem {
  id: string;
  title: string;
  drawDate: string;
  costMoovs: number;
  entries: number;
}

export const EVENT_CATEGORIES: EventCategory[] = [
  'Todos',
  'Festivais',
  'Eletrônica',
  'Sertanejo',
  'Pagode',
  'Gastronomia',
];

export const INITIAL_CASHLESS_BALANCE = 145.0;
export const INITIAL_MOOVS_BALANCE = 1280;

export const MOOVA_USER = {
  name: 'Felipe Azevedo',
  firstName: 'Felipe',
  handle: '@felipe.bsb',
  city: 'Brasília, DF',
  memberSince: '2024',
  passTier: 'Black' as 'Club' | 'Black',
  passCode: 'MV-BLK-9482-DF',
  passValidThru: '12/2026',
  eventsAttended: 18,
  savedFeesTotal: 294.5,
};

export const MOBILE_EVENTS: MobileEvent[] = [
  {
    id: 'evt-na-praia-bsb',
    title: 'Na Praia Festival — Noite Tropical',
    subtitle: 'Vintage Culture, Menos é Mais & Bhaskar',
    category: 'Festivais',
    dateLabel: 'Sáb, 18 Out',
    timeLabel: '16h00',
    venue: 'Orla do Lago Paranoá (SHTN)',
    region: 'Asa Norte • DF',
    priceFrom: 160,
    cashbackPercent: 5,
    badge: 'Últimos do 2º Lote',
    accentColor: '#7C3AED',
    attendingCount: 4820,
    tiers: [
      {
        id: 'tier-pista',
        name: 'Pista Orla',
        lot: '2º Lote',
        price: 160,
        fee: 16,
        cashbackMoovs: 160,
      },
      {
        id: 'tier-front',
        name: 'Frontstage Paranoá',
        lot: '2º Lote',
        price: 260,
        fee: 26,
        cashbackMoovs: 260,
      },
      {
        id: 'tier-camarote',
        name: 'Camarote Open Bar',
        lot: '1º Lote',
        price: 420,
        fee: 0,
        cashbackMoovs: 420,
      },
    ],
  },
  {
    id: 'evt-sunset-pontao',
    title: 'Sunset Eletrônico no Pontão',
    subtitle: 'Mochakk + Maz (Long Set 4h)',
    category: 'Eletrônica',
    dateLabel: 'Dom, 19 Out',
    timeLabel: '15h30',
    venue: 'Pontão do Lago Sul',
    region: 'Lago Sul • DF',
    priceFrom: 110,
    cashbackPercent: 4,
    badge: 'Line-up Confirmado',
    accentColor: '#F59E0B',
    attendingCount: 1940,
    tiers: [
      {
        id: 'tier-deck',
        name: 'Deck Sunset',
        lot: '1º Lote',
        price: 110,
        fee: 11,
        cashbackMoovs: 90,
      },
      {
        id: 'tier-backstage',
        name: 'Backstage DJ Booth',
        lot: 'Lote Único',
        price: 240,
        fee: 24,
        cashbackMoovs: 200,
      },
    ],
  },
  {
    id: 'evt-funn-parque',
    title: 'Funn Festival — Edição Parque',
    subtitle: 'Jorge & Mateus, Matheus & Kauan',
    category: 'Sertanejo',
    dateLabel: 'Sex, 24 Out',
    timeLabel: '18h00',
    venue: 'Parque da Cidade — Estacionamento 9',
    region: 'Asa Sul • DF',
    priceFrom: 135,
    cashbackPercent: 5,
    badge: 'Moova Pass: Taxa Zero',
    accentColor: '#10B981',
    attendingCount: 6150,
    tiers: [
      {
        id: 'tier-arena',
        name: 'Arena Parque',
        lot: '3º Lote',
        price: 135,
        fee: 0,
        cashbackMoovs: 135,
      },
      {
        id: 'tier-lounge',
        name: 'Lounge VIP Moova',
        lot: '2º Lote',
        price: 290,
        fee: 0,
        cashbackMoovs: 290,
      },
    ],
  },
  {
    id: 'evt-pagode-eixo',
    title: 'Tardezinha do Eixo',
    subtitle: 'Ferrugem, Turma do Pagode & DJs BSB',
    category: 'Pagode',
    dateLabel: 'Sáb, 25 Out',
    timeLabel: '14h00',
    venue: 'Arena BRB Mané Garrincha (Gramado)',
    region: 'Eixo Monumental • DF',
    priceFrom: 95,
    cashbackPercent: 3,
    accentColor: '#EC4899',
    attendingCount: 3410,
    tiers: [
      {
        id: 'tier-gramado',
        name: 'Gramado Sul',
        lot: '1º Lote',
        price: 95,
        fee: 9.5,
        cashbackMoovs: 60,
      },
      {
        id: 'tier-vip',
        name: 'Área VIP Palco 360',
        lot: '2º Lote',
        price: 195,
        fee: 19.5,
        cashbackMoovs: 120,
      },
    ],
  },
  {
    id: 'evt-gastro-noroeste',
    title: 'Brasília Wine & Brasa',
    subtitle: '14 chefs da capital + Jazz ao vivo',
    category: 'Gastronomia',
    dateLabel: 'Dom, 26 Out',
    timeLabel: '12h00',
    venue: 'Parque Burle Marx — Noroeste',
    region: 'Noroeste • DF',
    priceFrom: 75,
    cashbackPercent: 4,
    badge: 'Menu Degustação',
    accentColor: '#F59E0B',
    attendingCount: 1120,
    tiers: [
      {
        id: 'tier-passaporte',
        name: 'Passaporte + Taça Oficial',
        lot: 'Lote Único',
        price: 75,
        fee: 7.5,
        cashbackMoovs: 60,
      },
    ],
  },
];

export const LINEUP_SLOTS: LineupSlot[] = [
  {
    id: 'slot-1',
    eventId: 'evt-na-praia-bsb',
    eventShort: 'Na Praia Festival',
    stage: 'Palco Orla',
    artist: 'Bhaskar',
    genre: 'Electronic / Bass',
    startTime: '18:30',
    endTime: '20:00',
    status: 'Ao Vivo',
  },
  {
    id: 'slot-2',
    eventId: 'evt-na-praia-bsb',
    eventShort: 'Na Praia Festival',
    stage: 'Palco Principal',
    artist: 'Menos é Mais',
    genre: 'Pagode de BSB',
    startTime: '20:15',
    endTime: '22:00',
    status: 'A Seguir',
  },
  {
    id: 'slot-3',
    eventId: 'evt-na-praia-bsb',
    eventShort: 'Na Praia Festival',
    stage: 'Palco Principal',
    artist: 'Vintage Culture',
    genre: 'House / Melodic',
    startTime: '22:30',
    endTime: '01:00',
    status: 'Confirmado',
  },
  {
    id: 'slot-4',
    eventId: 'evt-sunset-pontao',
    eventShort: 'Sunset Pontão',
    stage: 'Deck Lago Sul',
    artist: 'Mochakk',
    genre: 'Tech House',
    startTime: '17:30',
    endTime: '21:30',
    status: 'Confirmado',
  },
];

export const INITIAL_WALLET_TICKETS: WalletTicket[] = [
  {
    id: 'tkt-001',
    eventId: 'evt-na-praia-bsb',
    eventTitle: 'Na Praia Festival — Noite Tropical',
    dateLabel: 'Sáb, 18 Out • 16h00',
    venue: 'Orla do Lago Paranoá (SHTN)',
    sector: 'Frontstage Paranoá',
    lot: '2º Lote • Meia Solidária',
    holderName: 'Felipe Azevedo',
    ticketCode: 'MOOVA-BSB-8841-NP',
    totpSecret: 'JBSWY3DPEHPK3PXP-BSB2026',
    offlineSyncedAt: 'Hoje, 14:22',
    resalePrice: 260,
  },
  {
    id: 'tkt-002',
    eventId: 'evt-sunset-pontao',
    eventTitle: 'Sunset Eletrônico no Pontão',
    dateLabel: 'Dom, 19 Out • 15h30',
    venue: 'Pontão do Lago Sul',
    sector: 'Deck Sunset',
    lot: '1º Lote • Inteira',
    holderName: 'Felipe Azevedo',
    ticketCode: 'MOOVA-BSB-3109-SP',
    totpSecret: 'KZXW6YTBOI52233-PONTAO',
    offlineSyncedAt: 'Hoje, 14:22',
    resalePrice: 110,
  },
];

export const INITIAL_GALERA_GROUPS: GaleraGroup[] = [
  {
    id: 'grp-lago-norte',
    name: 'Squad Eletrônica BSB',
    vibe: 'House • Techno • After no Lago',
    membersCount: 14,
    onlineCount: 6,
    nextEvent: 'Na Praia Festival (Sáb)',
    splitEstimate: 'R$ 85/pessoa (Van + Gelo)',
    pollQuestion: 'Qual esquenta antes do Vintage Culture?',
    pollOptions: [
      { id: 'opt-1', label: 'Pontão do Lago Sul às 14h', votes: 7 },
      { id: 'opt-2', label: 'Barzinho da 408 Norte', votes: 4 },
      { id: 'opt-3', label: 'Direto para a Orla (SHTN)', votes: 3 },
    ],
  },
  {
    id: 'grp-pagode-eixo',
    name: 'Pagodeiros da Asa Sul',
    vibe: 'Pagode • Samba • Cerveja trincando',
    membersCount: 9,
    onlineCount: 4,
    nextEvent: 'Tardezinha do Eixo (25/10)',
    splitEstimate: 'R$ 62/pessoa (Mesa reservada)',
    pollQuestion: 'Qual setor vamos fechar no Mané?',
    pollOptions: [
      { id: 'opt-a', label: 'Gramado Sul (custo-benefício)', votes: 5 },
      { id: 'opt-b', label: 'Área VIP Palco 360', votes: 4 },
    ],
  },
];

export const MATCH_PROFILES: MatchProfile[] = [
  {
    id: 'm-1',
    name: 'Camila Rocha',
    age: 26,
    neighborhood: 'Sudoeste • DF',
    eventId: 'evt-na-praia-bsb',
    eventTitle: 'Na Praia Festival — Noite Tropical',
    musicTags: ['Vintage Culture', 'Melodic House', 'Vinho'],
    bio: 'Chegando cedo pro pôr do sol no Paranoá. Quem topa frontstage no set do Vintage?',
    compatibility: 94,
    verified: true,
    initials: 'CR',
    avatarBg: '#7C3AED',
    availableGeneral: true,
  },
  {
    id: 'm-2',
    name: 'Lucas Mendes',
    age: 29,
    neighborhood: 'Asa Norte • DF',
    eventId: 'evt-na-praia-bsb',
    eventTitle: 'Na Praia Festival — Noite Tropical',
    musicTags: ['Pagode', 'Eletrônica', 'Gastronomia'],
    bio: 'Indo com uma galera animada da UnB. Bora juntar os squads no bar do deck!',
    compatibility: 89,
    verified: true,
    initials: 'LM',
    avatarBg: '#D97706',
    availableGeneral: true,
  },
  {
    id: 'm-3',
    name: 'Beatriz Nogueira',
    age: 24,
    neighborhood: 'Noroeste • DF',
    eventId: 'evt-sunset-pontao',
    eventTitle: 'Sunset Eletrônico no Pontão',
    musicTags: ['Mochakk', 'Tech House', 'Café Especial'],
    bio: 'Fã de long set na beira do lago. Moova Pass Black desde o primeiro dia.',
    compatibility: 92,
    verified: true,
    initials: 'BN',
    avatarBg: '#059669',
    availableGeneral: true,
  },
  {
    id: 'm-4',
    name: 'Rafael Costa',
    age: 28,
    neighborhood: 'Águas Claras • DF',
    eventId: 'evt-funn-parque',
    eventTitle: 'Funn Festival — Edição Parque',
    musicTags: ['Sertanejo', 'Churrasco', 'Corrida no Parque'],
    bio: 'Parque da Cidade de manhã e Funn Festival à noite. Energia 100%.',
    compatibility: 86,
    verified: false,
    initials: 'RC',
    avatarBg: '#DB2777',
    availableGeneral: true,
  },
];

export const MOOVS_STATEMENT: MoovsTransaction[] = [
  {
    id: 'mv-1',
    title: 'Cashback 5% • Na Praia Festival',
    date: '14 Out',
    amount: 260,
    type: 'earn',
  },
  {
    id: 'mv-2',
    title: 'Check-in verificado • Pontão Lounge',
    date: '10 Out',
    amount: 120,
    type: 'earn',
  },
  {
    id: 'mv-3',
    title: 'Resgate • Desconto Drink Bar Orla',
    date: '05 Out',
    amount: -150,
    type: 'redeem',
  },
  {
    id: 'mv-4',
    title: 'Bônus Mensal • Moova Pass Black',
    date: '01 Out',
    amount: 300,
    type: 'earn',
  },
];

export const ACTIVE_RAFFLES: RaffleItem[] = [
  {
    id: 'raf-1',
    title: 'Par de Backstage + Meet Vintage Culture',
    drawDate: 'Sorteio 17/10 às 20h',
    costMoovs: 100,
    entries: 2,
  },
  {
    id: 'raf-2',
    title: 'Jantar Harmonizado no Pontão (R$ 500)',
    drawDate: 'Sorteio 22/10 às 19h',
    costMoovs: 80,
    entries: 1,
  },
];

export function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}
