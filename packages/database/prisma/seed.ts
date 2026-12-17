import {
  PrismaClient,
  PassTier,
  WalletEntryType,
  WalletEntrySource,
  OrganizationType,
  OrganizationStatus,
  EventStatus,
  BatchTurnRule,
  TicketStatus,
  ReservationStatus,
  SquadRole,
  PaymentMethod,
  OrderStatus,
  SplitRecipientType,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do ecossistema Moova (Brasília-DF)...');

  // ==========================================================================
  // 1. USUÁRIOS & CLUBE (1 Super Admin, 2 Parceiros, 4 Usuários Comuns)
  // ==========================================================================
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@moovatickets.com.br' },
    update: {},
    create: {
      name: 'Felipe Azevedo (Admin)',
      email: 'admin@moovatickets.com.br',
      phone: '+5561999990000',
      cpf: '00000000001',
      isSuperAdmin: true,
      passTier: PassTier.VIP,
      interestsJson: ['Eletrônica', 'Gastronomia Contemporânea', 'Rooftops'],
    },
  });

  const producerNightlife = await prisma.user.upsert({
    where: { email: 'produtor@bsbnight.com.br' },
    update: {},
    create: {
      name: 'Lucas Mendes',
      email: 'produtor@bsbnight.com.br',
      phone: '+5561999990001',
      cpf: '00000000002',
      passTier: PassTier.FREE,
      interestsJson: ['Eletrônica', 'Sertanejo', 'Festivais'],
    },
  });

  const ownerGastro = await prisma.user.upsert({
    where: { email: 'chef@gastrobsb.com.br' },
    update: {},
    create: {
      name: 'Marina Duarte',
      email: 'chef@gastrobsb.com.br',
      phone: '+5561999990002',
      cpf: '00000000003',
      passTier: PassTier.PASS_ANNUAL,
      interestsJson: ['Gastronomia Japonesa', 'Brunch', 'Vinhos'],
    },
  });

  const userAna = await prisma.user.upsert({
    where: { email: 'ana.clara@moova.app' },
    update: {},
    create: {
      name: 'Ana Clara Silva',
      email: 'ana.clara@moova.app',
      phone: '+5561988881001',
      cpf: '11122233301',
      passTier: PassTier.PASS_MONTHLY,
      interestsJson: ['Eletrônica', 'Rooftops', 'Gastronomia Japonesa'],
    },
  });

  const userBruno = await prisma.user.upsert({
    where: { email: 'bruno.costa@moova.app' },
    update: {},
    create: {
      name: 'Bruno Costa',
      email: 'bruno.costa@moova.app',
      phone: '+5561988881002',
      cpf: '11122233302',
      passTier: PassTier.PASS_ANNUAL,
      interestsJson: ['Sertanejo', 'Hambúrguer Artesanal', 'Stand-up'],
    },
  });

  const userCarla = await prisma.user.upsert({
    where: { email: 'carla.ribeiro@moova.app' },
    update: {},
    create: {
      name: 'Carla Ribeiro',
      email: 'carla.ribeiro@moova.app',
      phone: '+5561988881003',
      cpf: '11122233303',
      passTier: PassTier.FREE,
      interestsJson: ['Teatro', 'Brunch', 'Trilhas'],
    },
  });

  const userDiego = await prisma.user.upsert({
    where: { email: 'diego.nunes@moova.app' },
    update: {},
    create: {
      name: 'Diego Nunes',
      email: 'diego.nunes@moova.app',
      phone: '+5561988881004',
      cpf: '11122233304',
      passTier: PassTier.FREE,
      interestsJson: ['Eletrônica', 'Stand-up', 'Pagode'],
    },
  });

  // Saldo inicial de Moovs para os assinantes Moova Pass (idempotente por ID fixo)
  const expiresIn30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await prisma.walletLedger.upsert({
    where: { id: 'seed-moovs-ana-001' },
    update: {},
    create: {
      id: 'seed-moovs-ana-001',
      userId: userAna.id,
      type: WalletEntryType.CREDIT,
      source: WalletEntrySource.CAMPAIGN,
      amountMoovs: 2500, // R$ 25,00 em Moovs
      expiresAt: expiresIn30Days,
    },
  });

  await prisma.walletLedger.upsert({
    where: { id: 'seed-moovs-bruno-001' },
    update: {},
    create: {
      id: 'seed-moovs-bruno-001',
      userId: userBruno.id,
      type: WalletEntryType.CREDIT,
      source: WalletEntrySource.TICKET_CASHBACK,
      amountMoovs: 4200, // R$ 42,00 em Moovs
      expiresAt: expiresIn30Days,
    },
  });

  // ==========================================================================
  // 2. ORGANIZAÇÕES (PARCEIROS B2B)
  // ==========================================================================
  const orgNightlife = await prisma.organization.upsert({
    where: { cnpj: '12.345.678/0001-90' },
    update: {},
    create: {
      ownerId: producerNightlife.id,
      type: OrganizationType.PRODUCER,
      tradeName: 'BSB Pulse Entretenimento',
      cnpj: '12.345.678/0001-90',
      gatewayRecipientId: 're_prod_bsbpulse_001',
      customFeePercent: 10.0,
      payoutDelayDays: 2,
      allowAnticipation: true,
      status: OrganizationStatus.ACTIVE,
    },
  });

  const orgGastro = await prisma.organization.upsert({
    where: { cnpj: '98.765.432/0001-10' },
    update: {},
    create: {
      ownerId: ownerGastro.id,
      type: OrganizationType.BOTH,
      tradeName: 'Grupo Capital Gastronomia & Cultura',
      cnpj: '98.765.432/0001-10',
      gatewayRecipientId: 're_rest_capitalgastro_001',
      customFeePercent: 8.5,
      payoutDelayDays: 3,
      allowAnticipation: false,
      status: OrganizationStatus.ACTIVE,
    },
  });

  // ==========================================================================
  // 3. EVENTOS & BILHETERIA EM BRASÍLIA-DF
  // ==========================================================================
  const nextFriday = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  const nextSaturday = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000);
  const nextSunday = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const inTenDays = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

  const eventTechno = await prisma.event.upsert({
    where: { slug: 'eclipse-techno-setor-de-clubes' },
    update: {},
    create: {
      orgId: orgNightlife.id,
      title: 'ECLIPSE // Open Air Techno',
      slug: 'eclipse-techno-setor-de-clubes',
      description: '12 horas de techno melódico e industrial às margens do Lago Paranoá com sistema Funktion-One.',
      category: 'Eletrônica',
      venueName: 'Orla Club — Setor de Clubes Sul',
      neighborhood: 'Setor de Clubes Sul',
      address: 'SCES Trecho 2, Lote 18 — Brasília, DF',
      geoLat: -15.8167,
      geoLng: -47.8492,
      startAt: nextFriday,
      endAt: new Date(nextFriday.getTime() + 12 * 60 * 60 * 1000),
      coverImageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200',
      lineupJson: [
        { artist: 'ANNA (Extended Set)', stage: 'Main Stage', time: '02:00' },
        { artist: 'Victor Ruiz', stage: 'Main Stage', time: '00:00' },
        { artist: 'Mila Journée', stage: 'Lake Stage', time: '22:00' },
      ],
      status: EventStatus.PUBLISHED,
    },
  });

  const eventPontao = await prisma.event.upsert({
    where: { slug: 'sunset-pagode-sertanejo-pontao' },
    update: {},
    create: {
      orgId: orgNightlife.id,
      title: 'Sunset do Lago — Pagode & Sertanejo',
      slug: 'sunset-pagode-sertanejo-pontao',
      description: 'O pôr do sol mais famoso de Brasília com roda de pagode 360º e modão sertanejo.',
      category: 'Sertanejo',
      venueName: 'Pontão do Lago Sul',
      neighborhood: 'Lago Sul',
      address: 'SHIS Ql 10, Lote 1/30 — Lago Sul, Brasília, DF',
      geoLat: -15.8266,
      geoLng: -47.8719,
      startAt: nextSaturday,
      endAt: new Date(nextSaturday.getTime() + 8 * 60 * 60 * 1000),
      coverImageUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200',
      lineupJson: [
        { artist: 'Menos é Mais (Participação)', stage: 'Palco Lago', time: '18:30' },
        { artist: 'Zé Neto & Convidados', stage: 'Palco Lago', time: '20:30' },
      ],
      status: EventStatus.PUBLISHED,
    },
  });

  const eventTeatro = await prisma.event.upsert({
    where: { slug: 'o-auto-da-compadecida-ccbb-bsb' },
    update: {},
    create: {
      orgId: orgGastro.id,
      title: 'O Auto da Compadecida — Temporada CCBB',
      slug: 'o-auto-da-compadecida-ccbb-bsb',
      description: 'Montagem premiada com trilha ao vivo no teatro do Centro Cultural Banco do Brasil.',
      category: 'Teatro',
      venueName: 'CCBB Brasília — Teatro I',
      neighborhood: 'Setor de Clubes Sul',
      address: 'SCES Trecho 2 — Brasília, DF',
      geoLat: -15.8185,
      geoLng: -47.8344,
      startAt: nextSunday,
      endAt: new Date(nextSunday.getTime() + 2 * 60 * 60 * 1000),
      coverImageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200',
      lineupJson: [{ artist: 'Cia Brasileira de Teatro', stage: 'Teatro I', time: '19:00' }],
      status: EventStatus.PUBLISHED,
    },
  });

  const eventStandup = await prisma.event.upsert({
    where: { slug: 'comedia-na-405-sul-standup' },
    update: {},
    create: {
      orgId: orgGastro.id,
      title: 'Noite de Stand-up — Clube da 405 Sul',
      slug: 'comedia-na-405-sul-standup',
      description: 'Elenco rotativo com os maiores nomes do stand-up nacional e carta de drinks autorais.',
      category: 'Stand-up',
      venueName: 'Beco Comedy Club',
      neighborhood: 'Asa Sul',
      address: 'CLS 405, Bloco B, Loja 12 — Asa Sul, Brasília, DF',
      geoLat: -15.8142,
      geoLng: -47.8935,
      startAt: inTenDays,
      endAt: new Date(inTenDays.getTime() + 3 * 60 * 60 * 1000),
      coverImageUrl: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=1200',
      lineupJson: [
        { artist: 'Thiago Ventura (Convidado)', stage: 'Palco Principal', time: '21:00' },
        { artist: 'Bruna Louise', stage: 'Palco Principal', time: '22:00' },
      ],
      status: EventStatus.PUBLISHED,
    },
  });

  // Lotes (TicketTiers)
  const tierTechnoPista = await prisma.ticketTier.upsert({
    where: { id: 'seed-tier-techno-pista-1' },
    update: {},
    create: {
      id: 'seed-tier-techno-pista-1',
      eventId: eventTechno.id,
      name: 'Pista — 1º Lote',
      priceCents: 10000, // R$ 100,00
      quantityTotal: 300,
      quantitySold: 245,
      batchTurnRule: BatchTurnRule.STOCK,
      isVip: false,
      isHalfPrice: false,
      sortOrder: 1,
    },
  });

  await prisma.ticketTier.upsert({
    where: { id: 'seed-tier-techno-vip' },
    update: {},
    create: {
      id: 'seed-tier-techno-vip',
      eventId: eventTechno.id,
      name: 'Backstage VIP — Open Bar',
      priceCents: 26000, // R$ 260,00
      quantityTotal: 80,
      quantitySold: 42,
      batchTurnRule: BatchTurnRule.DATE,
      validUntil: nextFriday,
      isVip: true,
      isHalfPrice: false,
      sortOrder: 2,
    },
  });

  await prisma.ticketTier.upsert({
    where: { id: 'seed-tier-pontao-frente' },
    update: {},
    create: {
      id: 'seed-tier-pontao-frente',
      eventId: eventPontao.id,
      name: 'Frente Palco — 2º Lote',
      priceCents: 12000,
      quantityTotal: 400,
      quantitySold: 180,
      batchTurnRule: BatchTurnRule.STOCK,
      sortOrder: 1,
    },
  });

  await prisma.ticketTier.upsert({
    where: { id: 'seed-tier-teatro-meia' },
    update: {},
    create: {
      id: 'seed-tier-teatro-meia',
      eventId: eventTeatro.id,
      name: 'Plateia — Meia-Entrada',
      priceCents: 4500,
      quantityTotal: 150,
      quantitySold: 98,
      batchTurnRule: BatchTurnRule.STOCK,
      isHalfPrice: true,
      sortOrder: 1,
    },
  });

  await prisma.ticketTier.upsert({
    where: { id: 'seed-tier-standup-mesa' },
    update: {},
    create: {
      id: 'seed-tier-standup-mesa',
      eventId: eventStandup.id,
      name: 'Ingresso Individual — Plateia',
      priceCents: 7500,
      quantityTotal: 120,
      quantitySold: 64,
      batchTurnRule: BatchTurnRule.DATE,
      validUntil: inTenDays,
      sortOrder: 1,
    },
  });

  // Pedido + Ingresso emitido para Ana Clara (para testar Wallet TOTP)
  const sampleOrder = await prisma.order.upsert({
    where: { id: 'seed-order-ana-001' },
    update: {},
    create: {
      id: 'seed-order-ana-001',
      userId: userAna.id,
      subtotalCents: 10000,
      platformFee: 0, // Ana é Moova Pass (isenção de taxa)
      cashbackUsed: 0,
      discountCents: 0,
      totalGross: 10000,
      gatewayTxId: 'tx_seed_pix_ana_001',
      paymentMethod: PaymentMethod.PIX,
      status: OrderStatus.PAID,
      paidAt: new Date(),
    },
  });

  await prisma.orderSplit.upsert({
    where: { id: 'seed-split-ana-prod' },
    update: {},
    create: {
      id: 'seed-split-ana-prod',
      orderId: sampleOrder.id,
      recipientType: SplitRecipientType.PRODUCER,
      gatewayRecipientId: orgNightlife.gatewayRecipientId!,
      amountCents: 10000,
      liableForChargeback: true,
    },
  });

  await prisma.ticket.upsert({
    where: { id: 'seed-ticket-ana-techno-001' },
    update: {},
    create: {
      id: 'seed-ticket-ana-techno-001',
      orderId: sampleOrder.id,
      tierId: tierTechnoPista.id,
      ownerUserId: userAna.id,
      holderName: userAna.name,
      holderCpf: userAna.cpf!,
      totpSecret: 'JBSWY3DPEHPK3PXP',
      status: TicketStatus.ACTIVE,
    },
  });

  // ==========================================================================
  // 4. GASTRONOMIA & AVALIAÇÕES VERIFICADAS EM BRASÍLIA-DF
  // ==========================================================================
  const venueAsaSul = await prisma.venue.upsert({
    where: { slug: 'casa-cerrado-contemporaneo-asa-sul' },
    update: {},
    create: {
      orgId: orgGastro.id,
      name: 'Casa Cerrado Cozinha Contemporânea',
      slug: 'casa-cerrado-contemporaneo-asa-sul',
      cuisineType: 'Contemporânea',
      priceRange: 4,
      neighborhood: 'Asa Sul',
      address: 'CLS 409, Bloco C, Loja 24 — Asa Sul, Brasília, DF',
      geoLat: -15.8211,
      geoLng: -47.8981,
      tagsJson: ['Jantar Romântico', 'Carta de Vinhos', 'Chef Premiado', 'Moova Pass'],
      galleryJson: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200'],
      acceptsMoovsDiscount: true,
      maxMoovsDiscountCents: 2000, // Até R$ 20,00 em Moovs
      avgRating: 4.9,
      verifiedReviewsCount: 1,
    },
  });

  const venueRooftop = await prisma.venue.upsert({
    where: { slug: 'skyline-rooftop-shn' },
    update: {},
    create: {
      orgId: orgNightlife.id,
      name: 'Skyline Rooftop & Cocktails',
      slug: 'skyline-rooftop-shn',
      cuisineType: 'Bar & Coquetelaria',
      priceRange: 3,
      neighborhood: 'Setor Hoteleiro Norte',
      address: 'SHN Quadra 2, Bloco F, Cobertura — Brasília, DF',
      geoLat: -15.7885,
      geoLng: -47.8871,
      tagsJson: ['Vista Panorâmica', 'DJ Sunset', 'Drinks Autorais'],
      galleryJson: ['https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1200'],
      acceptsMoovsDiscount: true,
      maxMoovsDiscountCents: 1500,
      avgRating: 4.8,
      verifiedReviewsCount: 1,
    },
  });

  const venueIzakaya = await prisma.venue.upsert({
    where: { slug: 'kuro-izakaya-asa-norte' },
    update: {},
    create: {
      orgId: orgGastro.id,
      name: 'Kuro Izakaya & Ramen',
      slug: 'kuro-izakaya-asa-norte',
      cuisineType: 'Japonesa',
      priceRange: 3,
      neighborhood: 'Asa Norte',
      address: 'CLN 206, Bloco A, Loja 10 — Asa Norte, Brasília, DF',
      geoLat: -15.7689,
      geoLng: -47.8825,
      tagsJson: ['Ramen Artesanal', 'Omakase', 'Saquês'],
      galleryJson: ['https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=1200'],
      acceptsMoovsDiscount: true,
      maxMoovsDiscountCents: 1500,
      avgRating: 4.7,
      verifiedReviewsCount: 0,
    },
  });

  await prisma.venue.upsert({
    where: { slug: 'sol-brunch-sudoeste' },
    update: {},
    create: {
      orgId: orgGastro.id,
      name: 'Sol & Grão Brunch House',
      slug: 'sol-brunch-sudoeste',
      cuisineType: 'Cafeteria & Brunch',
      priceRange: 2,
      neighborhood: 'Sudoeste',
      address: 'CLSW 302, Bloco B, Loja 08 — Sudoeste, Brasília, DF',
      geoLat: -15.7988,
      geoLng: -47.9219,
      tagsJson: ['Brunch', 'Pet Friendly', 'Café Especial'],
      galleryJson: ['https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=1200'],
      acceptsMoovsDiscount: false,
      maxMoovsDiscountCents: 0,
      avgRating: 4.8,
      verifiedReviewsCount: 0,
    },
  });

  // Reservas concluídas + Avaliações Verificadas
  const resAna = await prisma.venueReservation.upsert({
    where: { id: 'seed-res-ana-casacerrado' },
    update: {},
    create: {
      id: 'seed-res-ana-casacerrado',
      venueId: venueAsaSul.id,
      userId: userAna.id,
      partySize: 2,
      reservedFor: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      status: ReservationStatus.CHECKED_IN,
      checkedInAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.review.upsert({
    where: { reservationId: resAna.id },
    update: {},
    create: {
      venueId: venueAsaSul.id,
      userId: userAna.id,
      reservationId: resAna.id,
      ratingFood: 5,
      ratingService: 5,
      ratingVibe: 5,
      comment: 'Menu degustação impecável com ingredientes do cerrado. Usei meus Moovs no fechamento da conta!',
      isVerified: true,
    },
  });

  const resBruno = await prisma.venueReservation.upsert({
    where: { id: 'seed-res-bruno-rooftop' },
    update: {},
    create: {
      id: 'seed-res-bruno-rooftop',
      venueId: venueRooftop.id,
      userId: userBruno.id,
      partySize: 4,
      reservedFor: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      status: ReservationStatus.CHECKED_IN,
      checkedInAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.review.upsert({
    where: { reservationId: resBruno.id },
    update: {},
    create: {
      venueId: venueRooftop.id,
      userId: userBruno.id,
      reservationId: resBruno.id,
      ratingFood: 5,
      ratingService: 4,
      ratingVibe: 5,
      comment: 'Vista absurda da Torre de TV no pôr do sol. Drink de boas-vindas do Moova Pass valeu muito.',
      isVerified: true,
    },
  });

  // ==========================================================================
  // 5. MOOVA SQUAD (GRUPOS POR AFINIDADE & ENQUETES)
  // ==========================================================================
  const squadTechno = await prisma.squad.upsert({
    where: { inviteCode: 'TECHNO-BSB-2026' },
    update: {},
    create: {
      creatorId: userAna.id,
      name: 'Bonde do Techno BSB',
      affinityTagsJson: ['Eletrônica', 'After', 'Setor de Clubes'],
      inviteCode: 'TECHNO-BSB-2026',
    },
  });

  const squadGastro = await prisma.squad.upsert({
    where: { inviteCode: 'GASTRO-ASASUL-2026' },
    update: {},
    create: {
      creatorId: userCarla.id,
      name: 'Roteiro Gastronômico Asa Sul',
      affinityTagsJson: ['Gastronomia', 'Vinhos', 'Brunch'],
      inviteCode: 'GASTRO-ASASUL-2026',
    },
  });

  // Membros
  for (const member of [
    { squadId: squadTechno.id, userId: userAna.id, role: SquadRole.ADMIN },
    { squadId: squadTechno.id, userId: userDiego.id, role: SquadRole.MEMBER },
    { squadId: squadTechno.id, userId: userBruno.id, role: SquadRole.MEMBER },
    { squadId: squadGastro.id, userId: userCarla.id, role: SquadRole.ADMIN },
    { squadId: squadGastro.id, userId: userAna.id, role: SquadRole.MEMBER },
    { squadId: squadGastro.id, userId: ownerGastro.id, role: SquadRole.MEMBER },
  ]) {
    await prisma.squadMember.upsert({
      where: { squadId_userId: { squadId: member.squadId, userId: member.userId } },
      update: {},
      create: member,
    });
  }

  // Enquetes Ativas
  await prisma.squadPoll.upsert({
    where: { id: 'seed-poll-techno-001' },
    update: {},
    create: {
      id: 'seed-poll-techno-001',
      squadId: squadTechno.id,
      eventId: eventTechno.id,
      question: 'Bora rachar o Backstage VIP na ECLIPSE sexta?',
      expiresAt: nextFriday,
    },
  });

  await prisma.squadPoll.upsert({
    where: { id: 'seed-poll-gastro-001' },
    update: {},
    create: {
      id: 'seed-poll-gastro-001',
      squadId: squadGastro.id,
      venueId: venueIzakaya.id,
      question: 'Jantar de quinta no Kuro Izakaya ou Casa Cerrado?',
      expiresAt: nextSaturday,
    },
  });

  console.log(`✅ Seed concluído com sucesso! Admin: ${superAdmin.email}`);
}

main()
  .catch((err) => {
    console.error('❌ Erro ao executar seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
