import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Search,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react-native';
import {
  EVENT_CATEGORIES,
  EventCategory,
  INITIAL_MOOVS_BALANCE,
  LINEUP_SLOTS,
  MOBILE_EVENTS,
  MOOVA_USER,
  MobileEvent,
  TicketTier,
  formatBRL,
} from '@/data/moova-mobile-data';
import { MobileLangSwitcher, useMobileLang } from '@/i18n/MobileLangContext';

type CheckoutStep = 1 | 2 | 3;

export default function ExplorarScreen() {
  const { t, tr } = useMobileLang();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EventCategory>('Todos');

  // 3-tap checkout modal state
  const [selectedEvent, setSelectedEvent] = useState<MobileEvent | null>(null);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'Pix' | 'Cartão'>('Pix');
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>(1);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOBILE_EVENTS.filter((evt) => {
      const matchesCategory =
        selectedCategory === 'Todos' || evt.category === selectedCategory;
      const matchesSearch =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.subtitle.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.region.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const openCheckout = (evt: MobileEvent) => {
    setSelectedEvent(evt);
    setSelectedTier(evt.tiers[0] ?? null);
    setQuantity(1);
    setPaymentMethod('Pix');
    setCheckoutStep(1);
  };

  const closeCheckout = () => {
    setSelectedEvent(null);
    setSelectedTier(null);
    setCheckoutStep(1);
  };

  const totalPrice = selectedTier
    ? (selectedTier.price + selectedTier.fee) * quantity
    : 0;
  const totalMoovsEarned = selectedTier
    ? selectedTier.cashbackMoovs * quantity
    : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header / Saudação */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {t.explore.greeting(MOOVA_USER.firstName)}
            </Text>
            <View style={styles.locationRow}>
              <MapPin color="#A78BFA" size={14} />
              <Text style={styles.locationText}>{MOOVA_USER.city}</Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <MobileLangSwitcher />
            <View style={styles.moovsPill}>
              <Sparkles color="#F59E0B" size={14} />
              <Text style={styles.moovsPillText}>
                {INITIAL_MOOVS_BALANCE} Moovs
              </Text>
            </View>
          </View>
        </View>

        {/* Barra de Busca */}
        <View style={styles.searchBar}>
          <Search color="#71717A" size={18} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t.explore.searchPlaceholder}
            placeholderTextColor="#71717A"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <X color="#A1A1AA" size={16} />
            </Pressable>
          )}
        </View>

        {/* Pills de Categoria */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {EVENT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.categoryPill, active && styles.categoryPillActive]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {cat === 'Todos' ? t.explore.categoriesAll : tr(cat)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Seção Eventos em Destaque */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Flame color="#F59E0B" size={18} />
            <Text style={styles.sectionTitle}>{t.explore.featuredTitle}</Text>
          </View>
          <Text style={styles.sectionCount}>{filteredEvents.length}</Text>
        </View>

        {filteredEvents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{t.explore.noEventsFound}</Text>
          </View>
        ) : (
          filteredEvents.map((evt) => (
            <View key={evt.id} style={styles.eventCard}>
              <View
                style={[
                  styles.eventBanner,
                  { borderLeftColor: evt.accentColor },
                ]}
              >
                <View style={styles.eventBannerTop}>
                  <View style={styles.categoryTag}>
                    <Text style={styles.categoryTagText}>{tr(evt.category)}</Text>
                  </View>
                  {evt.badge && (
                    <View style={styles.hotBadge}>
                      <Text style={styles.hotBadgeText}>{tr(evt.badge)}</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.eventTitle}>{tr(evt.title)}</Text>
                <Text style={styles.eventSubtitle}>{tr(evt.subtitle)}</Text>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Calendar color="#A1A1AA" size={13} />
                    <Text style={styles.metaText}>
                      {evt.dateLabel} • {evt.timeLabel}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <MapPin color="#A1A1AA" size={13} />
                    <Text style={styles.metaText}>{evt.region}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.eventFooter}>
                <View>
                  <Text style={styles.priceLabel}>
                    A partir de • +{evt.cashbackPercent}% Moovs
                  </Text>
                  <Text style={styles.priceValue}>
                    {formatBRL(evt.priceFrom)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => openCheckout(evt)}
                  style={styles.buyButton}
                >
                  <Ticket color="#FFFFFF" size={15} />
                  <Text style={styles.buyButtonText}>Comprar em 3 toques</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}

        {/* Line-up no Bolso */}
        <View style={[styles.sectionHeader, { marginTop: 24 }]}>
          <View style={styles.sectionTitleRow}>
            <Clock color="#7C3AED" size={18} />
            <Text style={styles.sectionTitle}>Line-up no Bolso</Text>
          </View>
          <Text style={styles.sectionCount}>Horários dos Palcos</Text>
        </View>

        <View style={styles.lineupContainer}>
          {LINEUP_SLOTS.map((slot, index) => {
            const isLive = slot.status === 'Ao Vivo';
            const isNext = slot.status === 'A Seguir';
            return (
              <View
                key={slot.id}
                style={[
                  styles.lineupRow,
                  index < LINEUP_SLOTS.length - 1 && styles.lineupRowBorder,
                ]}
              >
                <View style={styles.lineupTimeCol}>
                  <Text style={styles.lineupStart}>{slot.startTime}</Text>
                  <Text style={styles.lineupEnd}>{slot.endTime}</Text>
                </View>

                <View style={styles.lineupInfoCol}>
                  <Text style={styles.lineupArtist}>{slot.artist}</Text>
                  <Text style={styles.lineupStage}>
                    {slot.stage} • {slot.eventShort}
                  </Text>
                  <Text style={styles.lineupGenre}>{slot.genre}</Text>
                </View>

                <View
                  style={[
                    styles.statusPill,
                    isLive && styles.statusPillLive,
                    isNext && styles.statusPillNext,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusPillText,
                      isLive && styles.statusPillTextLive,
                      isNext && styles.statusPillTextNext,
                    ]}
                  >
                    {slot.status}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Modal de Compra em 3 Toques */}
      <Modal
        visible={selectedEvent !== null}
        transparent
        animationType="slide"
        onRequestClose={closeCheckout}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalStepBadge}>
                  TOQUE {checkoutStep} DE 3 • COMPRA RÁPIDA
                </Text>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {selectedEvent?.title}
                </Text>
              </View>
              <Pressable onPress={closeCheckout} style={styles.modalCloseBtn}>
                <X color="#E4E4E7" size={20} />
              </Pressable>
            </View>

            {checkoutStep === 1 && selectedEvent && (
              <View>
                <Text style={styles.modalSectionLabel}>
                  1. Escolha o setor e lote
                </Text>
                {selectedEvent.tiers.map((tier) => {
                  const isSelected = selectedTier?.id === tier.id;
                  return (
                    <Pressable
                      key={tier.id}
                      onPress={() => setSelectedTier(tier)}
                      style={[
                        styles.tierOption,
                        isSelected && styles.tierOptionActive,
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.tierName}>{tier.name}</Text>
                        <Text style={styles.tierMeta}>
                          {tier.lot} • +{tier.cashbackMoovs} Moovs
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.tierPrice}>
                          {formatBRL(tier.price)}
                        </Text>
                        <Text style={styles.tierFee}>
                          {tier.fee === 0
                            ? 'Taxa Zero (Pass)'
                            : `+ ${formatBRL(tier.fee)} taxa`}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}

                <View style={styles.qtyRow}>
                  <Text style={styles.qtyLabel}>Quantidade de ingressos</Text>
                  <View style={styles.qtyControls}>
                    <Pressable
                      onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                      style={styles.qtyBtn}
                    >
                      <Text style={styles.qtyBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.qtyValue}>{quantity}</Text>
                    <Pressable
                      onPress={() => setQuantity((q) => Math.min(6, q + 1))}
                      style={styles.qtyBtn}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  onPress={() => setCheckoutStep(2)}
                  style={styles.primaryCta}
                >
                  <Text style={styles.primaryCtaText}>
                    Continuar • {formatBRL(totalPrice)}
                  </Text>
                </Pressable>
              </View>
            )}

            {checkoutStep === 2 && selectedTier && (
              <View>
                <Text style={styles.modalSectionLabel}>
                  2. Forma de pagamento instantâneo
                </Text>
                <View style={styles.paymentRow}>
                  {(['Pix', 'Cartão'] as const).map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <Pressable
                        key={method}
                        onPress={() => setPaymentMethod(method)}
                        style={[
                          styles.paymentOption,
                          active && styles.paymentOptionActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.paymentOptionText,
                            active && styles.paymentOptionTextActive,
                          ]}
                        >
                          {method === 'Pix'
                            ? 'Pix Instantâneo'
                            : 'Cartão final •• 4821'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.summaryBox}>
                  <View style={styles.summaryLine}>
                    <Text style={styles.summaryMuted}>
                      {quantity}x {selectedTier.name}
                    </Text>
                    <Text style={styles.summaryText}>
                      {formatBRL(selectedTier.price * quantity)}
                    </Text>
                  </View>
                  <View style={styles.summaryLine}>
                    <Text style={styles.summaryMuted}>Taxa de serviço</Text>
                    <Text style={styles.summaryText}>
                      {selectedTier.fee === 0
                        ? 'Isenta (Moova Pass)'
                        : formatBRL(selectedTier.fee * quantity)}
                    </Text>
                  </View>
                  <View style={styles.summaryLine}>
                    <Text style={styles.summaryGold}>Cashback imediato</Text>
                    <Text style={styles.summaryGold}>
                      +{totalMoovsEarned} Moovs
                    </Text>
                  </View>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryLine}>
                    <Text style={styles.summaryTotalLabel}>Total a pagar</Text>
                    <Text style={styles.summaryTotalValue}>
                      {formatBRL(totalPrice)}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalActionsRow}>
                  <Pressable
                    onPress={() => setCheckoutStep(1)}
                    style={styles.secondaryCta}
                  >
                    <Text style={styles.secondaryCtaText}>Voltar</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setCheckoutStep(3)}
                    style={[styles.primaryCta, { flex: 1 }]}
                  >
                    <Text style={styles.primaryCtaText}>
                      Confirmar {paymentMethod}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {checkoutStep === 3 && (
              <View style={styles.successBox}>
                <CheckCircle2 color="#10B981" size={52} />
                <Text style={styles.successTitle}>Ingresso na Carteira!</Text>
                <Text style={styles.successSubtitle}>
                  Seu QR Code dinâmico TOTP já está sincronizado para acesso
                  offline e você ganhou +{totalMoovsEarned} Moovs.
                </Text>
                <Pressable onPress={closeCheckout} style={styles.primaryCta}>
                  <Text style={styles.primaryCtaText}>Fechar e Continuar</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0C',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  locationText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '500',
  },
  moovsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  moovsPillText: {
    color: '#FBBF24',
    fontSize: 12,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14141A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
  },
  categoriesRow: {
    gap: 8,
    paddingBottom: 16,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#14141A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  categoryPillActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
  },
  categoryText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  sectionCount: {
    color: '#71717A',
    fontSize: 12,
    fontWeight: '600',
  },
  eventCard: {
    backgroundColor: '#14141A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 14,
    overflow: 'hidden',
  },
  eventBanner: {
    padding: 16,
    borderLeftWidth: 4,
    backgroundColor: '#181822',
  },
  eventBannerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryTag: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryTagText: {
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '700',
  },
  hotBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  hotBadgeText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '700',
  },
  eventTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 4,
  },
  eventSubtitle: {
    color: '#D4D4D8',
    fontSize: 13,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: '#A1A1AA',
    fontSize: 12,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#111116',
  },
  priceLabel: {
    color: '#A1A1AA',
    fontSize: 11,
  },
  priceValue: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#14141A',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#A1A1AA',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
  lineupContainer: {
    backgroundColor: '#14141A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 14,
  },
  lineupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  lineupRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  lineupTimeCol: {
    width: 52,
    alignItems: 'center',
    backgroundColor: '#1C1C24',
    paddingVertical: 8,
    borderRadius: 10,
  },
  lineupStart: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  lineupEnd: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  lineupInfoCol: {
    flex: 1,
  },
  lineupArtist: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  lineupStage: {
    color: '#A1A1AA',
    fontSize: 12,
    marginTop: 2,
  },
  lineupGenre: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  statusPillLive: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
  },
  statusPillNext: {
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
  },
  statusPillText: {
    color: '#D4D4D8',
    fontSize: 11,
    fontWeight: '700',
  },
  statusPillTextLive: {
    color: '#34D399',
  },
  statusPillTextNext: {
    color: '#FBBF24',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#14141A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalStepBadge: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 2,
    maxWidth: 270,
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1E1E28',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSectionLabel: {
    color: '#D4D4D8',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  tierOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1B1B24',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  tierOptionActive: {
    borderColor: '#7C3AED',
    backgroundColor: 'rgba(124, 58, 237, 0.14)',
  },
  tierName: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  tierMeta: {
    color: '#A1A1AA',
    fontSize: 12,
    marginTop: 2,
  },
  tierPrice: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  tierFee: {
    color: '#FBBF24',
    fontSize: 11,
    marginTop: 2,
  },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  qtyLabel: {
    color: '#E4E4E7',
    fontSize: 14,
    fontWeight: '600',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#23232F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  qtyValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    minWidth: 20,
    textAlign: 'center',
  },
  paymentRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  paymentOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#1B1B24',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  paymentOptionActive: {
    borderColor: '#7C3AED',
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
  },
  paymentOptionText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '700',
  },
  paymentOptionTextActive: {
    color: '#FFFFFF',
  },
  summaryBox: {
    backgroundColor: '#101015',
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    gap: 8,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryMuted: {
    color: '#A1A1AA',
    fontSize: 13,
  },
  summaryText: {
    color: '#E4E4E7',
    fontSize: 13,
    fontWeight: '600',
  },
  summaryGold: {
    color: '#FBBF24',
    fontSize: 13,
    fontWeight: '700',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 4,
  },
  summaryTotalLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  summaryTotalValue: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryCta: {
    backgroundColor: '#7C3AED',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryCta: {
    backgroundColor: '#23232F',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCtaText: {
    color: '#E4E4E7',
    fontSize: 14,
    fontWeight: '700',
  },
  successBox: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  successTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  successSubtitle: {
    color: '#A1A1AA',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 8,
  },
});
