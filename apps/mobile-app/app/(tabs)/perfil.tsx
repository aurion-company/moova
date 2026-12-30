import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Crown,
  ExternalLink,
  Gift,
  Shield,
  Sparkles,
} from 'lucide-react-native';
import {
  ACTIVE_RAFFLES,
  INITIAL_MOOVS_BALANCE,
  MOOVA_USER,
  MOOVS_STATEMENT,
  formatBRL,
} from '@/data/moova-mobile-data';
import { MobileLangSwitcher, useMobileLang } from '@/i18n/MobileLangContext';

const PRO_PWA_URL = 'https://moovatickets.gestaocomercial360.com.br/portaria';

export default function PerfilScreen() {
  const { t, lang } = useMobileLang();
  const [passTier, setPassTier] = useState<'Club' | 'Black'>(
    MOOVA_USER.passTier
  );
  const [moovsBalance, setMoovsBalance] = useState(INITIAL_MOOVS_BALANCE);
  const [raffles, setRaffles] = useState(ACTIVE_RAFFLES);

  const handleJoinRaffle = (raffleId: string, cost: number) => {
    if (moovsBalance < cost) {
      Alert.alert(
        'Moovs insuficientes',
        'Compre ingressos ou faça check-in em parceiros para acumular mais Moovs.'
      );
      return;
    }
    setMoovsBalance((prev) => prev - cost);
    setRaffles((prev) =>
      prev.map((r) =>
        r.id === raffleId ? { ...r, entries: r.entries + 1 } : r
      )
    );
  };

  const handleOpenProPwa = async () => {
    try {
      const supported = await Linking.canOpenURL(PRO_PWA_URL);
      if (supported) {
        await Linking.openURL(PRO_PWA_URL);
      } else {
        Alert.alert('MOOVA Pro PWA', `Acesse no navegador: ${PRO_PWA_URL}`);
      }
    } catch {
      Alert.alert('MOOVA Pro PWA', `Acesse no navegador: ${PRO_PWA_URL}`);
    }
  };

  const isBlack = passTier === 'Black';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Perfil */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>FA</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{MOOVA_USER.name}</Text>
            <Text style={styles.userMeta}>
              {MOOVA_USER.handle} • {MOOVA_USER.city}
            </Text>
          </View>
          <View style={styles.statsPill}>
            <Text style={styles.statsNumber}>{MOOVA_USER.eventsAttended}</Text>
            <Text style={styles.statsLabel}>
              {lang === 'en' ? 'events' : lang === 'es' ? 'eventos' : 'rolês'}
            </Text>
          </View>
        </View>

        {/* Seletor de Idioma do App (@moova/i18n) */}
        <View
          style={{
            backgroundColor: '#14141A',
            borderRadius: 18,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.08)',
            padding: 14,
            marginBottom: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
              {t.profile.languageSectionTitle}
            </Text>
            <Text style={{ color: '#A1A1AA', fontSize: 11, marginTop: 2 }}>
              {t.profile.languageSectionSub}
            </Text>
          </View>
          <MobileLangSwitcher />
        </View>

        {/* Cartão Digital Moova Pass (Club / Black) */}
        <View
          style={[
            styles.passCard,
            isBlack ? styles.passCardBlack : styles.passCardClub,
          ]}
        >
          <View style={styles.passTopRow}>
            <View style={styles.passBrandRow}>
              <Crown color={isBlack ? '#F59E0B' : '#C4B5FD'} size={20} />
              <Text style={styles.passTitle}>MOOVA PASS {passTier.toUpperCase()}</Text>
            </View>

            <View style={styles.tierToggle}>
              {(['Club', 'Black'] as const).map((tier) => (
                <Pressable
                  key={tier}
                  onPress={() => setPassTier(tier)}
                  style={[
                    styles.tierToggleBtn,
                    passTier === tier && styles.tierToggleBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.tierToggleText,
                      passTier === tier && styles.tierToggleTextActive,
                    ]}
                  >
                    {tier}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Text style={styles.passPerks}>
            {isBlack
              ? 'Taxa zero em eventos selecionados • 5% cashback em Moovs • Fila VIP & Pré-venda 24h'
              : '50% off em taxas • 3% cashback em Moovs • Benefícios em restaurantes parceiros'}
          </Text>

          <View style={styles.passBottomRow}>
            <View>
              <Text style={styles.passLabel}>CÓDIGO DO MEMBRO</Text>
              <Text style={styles.passValue}>{MOOVA_USER.passCode}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.passLabel}>ECONOMIA EM TAXAS</Text>
              <Text style={styles.passSaved}>
                {formatBRL(MOOVA_USER.savedFeesTotal)}
              </Text>
            </View>
          </View>
        </View>

        {/* Extrato de Moovs */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTop}>
            <View style={styles.sectionTitleRow}>
              <Sparkles color="#F59E0B" size={18} />
              <Text style={styles.sectionTitle}>Extrato de Moovs</Text>
            </View>
            <View style={styles.moovsBalanceBadge}>
              <Text style={styles.moovsBalanceText}>{moovsBalance} Moovs</Text>
            </View>
          </View>

          {MOOVS_STATEMENT.map((tx, idx) => {
            const isEarn = tx.type === 'earn';
            return (
              <View
                key={tx.id}
                style={[
                  styles.txRow,
                  idx < MOOVS_STATEMENT.length - 1 && styles.txRowBorder,
                ]}
              >
                <View
                  style={[
                    styles.txIcon,
                    isEarn ? styles.txIconEarn : styles.txIconRedeem,
                  ]}
                >
                  {isEarn ? (
                    <ArrowDownLeft color="#34D399" size={15} />
                  ) : (
                    <ArrowUpRight color="#F87171" size={15} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txDate}>{tx.date}</Text>
                </View>
                <Text
                  style={[
                    styles.txAmount,
                    isEarn ? styles.txAmountEarn : styles.txAmountRedeem,
                  ]}
                >
                  {isEarn ? `+${tx.amount}` : tx.amount}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Atalho para Sorteios */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTop}>
            <View style={styles.sectionTitleRow}>
              <Gift color="#A78BFA" size={18} />
              <Text style={styles.sectionTitle}>Sorteios Exclusivos</Text>
            </View>
            <Text style={styles.raffleHint}>Use seus Moovs</Text>
          </View>

          {raffles.map((raffle) => (
            <View key={raffle.id} style={styles.raffleItem}>
              <View style={{ flex: 1 }}>
                <Text style={styles.raffleTitle}>{raffle.title}</Text>
                <Text style={styles.raffleMeta}>
                  {raffle.drawDate} • {raffle.entries} bilhete(s) seu(s)
                </Text>
              </View>
              <Pressable
                onPress={() => handleJoinRaffle(raffle.id, raffle.costMoovs)}
                style={styles.raffleBtn}
              >
                <Text style={styles.raffleBtnText}>
                  +{raffle.costMoovs} Moovs
                </Text>
              </Pressable>
            </View>
          ))}
        </View>

        {/* Botão Sou Produtor / Portaria (Abrir MOOVA Pro PWA) */}
        <Pressable onPress={handleOpenProPwa} style={styles.proPwaButton}>
          <View style={styles.proPwaIconWrap}>
            <Shield color="#FBBF24" size={20} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.proPwaTitle}>
              Sou Produtor / Portaria (Abrir MOOVA Pro PWA)
            </Text>
            <Text style={styles.proPwaUrl}>
              moovatickets.gestaocomercial360.com.br/portaria
            </Text>
          </View>
          <ExternalLink color="#A1A1AA" size={18} />
        </Pressable>
      </ScrollView>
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
    paddingBottom: 36,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    marginBottom: 18,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  userMeta: {
    color: '#A1A1AA',
    fontSize: 13,
    marginTop: 2,
  },
  statsPill: {
    backgroundColor: '#14141A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statsNumber: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  statsLabel: {
    color: '#71717A',
    fontSize: 10,
    fontWeight: '600',
  },
  passCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  passCardBlack: {
    backgroundColor: '#16141C',
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  passCardClub: {
    backgroundColor: '#181426',
    borderColor: 'rgba(124, 58, 237, 0.5)',
  },
  passTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  passBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  passTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  tierToggle: {
    flexDirection: 'row',
    backgroundColor: '#0A0A0C',
    borderRadius: 999,
    padding: 3,
  },
  tierToggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tierToggleBtnActive: {
    backgroundColor: '#7C3AED',
  },
  tierToggleText: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '700',
  },
  tierToggleTextActive: {
    color: '#FFFFFF',
  },
  passPerks: {
    color: '#D4D4D8',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
  passBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  passLabel: {
    color: '#71717A',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  passValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  passSaved: {
    color: '#34D399',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: '#14141A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 16,
    marginBottom: 16,
  },
  sectionTop: {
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
    fontSize: 16,
    fontWeight: '800',
  },
  moovsBalanceBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  moovsBalanceText: {
    color: '#FBBF24',
    fontSize: 12,
    fontWeight: '800',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  txRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  txIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconEarn: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
  },
  txIconRedeem: {
    backgroundColor: 'rgba(248, 113, 113, 0.14)',
  },
  txTitle: {
    color: '#E4E4E7',
    fontSize: 13,
    fontWeight: '600',
  },
  txDate: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '800',
  },
  txAmountEarn: {
    color: '#34D399',
  },
  txAmountRedeem: {
    color: '#F87171',
  },
  raffleHint: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '600',
  },
  raffleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#1B1B24',
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
  },
  raffleTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  raffleMeta: {
    color: '#A1A1AA',
    fontSize: 11,
    marginTop: 3,
  },
  raffleBtn: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  raffleBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  proPwaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#16161F',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 16,
    padding: 15,
  },
  proPwaIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proPwaTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  proPwaUrl: {
    color: '#FBBF24',
    fontSize: 11,
    marginTop: 2,
  },
});
