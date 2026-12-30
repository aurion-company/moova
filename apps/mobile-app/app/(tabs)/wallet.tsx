import React, { useEffect, useMemo, useState } from 'react';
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
  ArrowLeftRight,
  RefreshCw,
  Send,
  ShieldCheck,
  Wallet as WalletIcon,
  WifiOff,
  X,
} from 'lucide-react-native';
import {
  INITIAL_CASHLESS_BALANCE,
  INITIAL_WALLET_TICKETS,
  WalletTicket,
  formatBRL,
} from '@/data/moova-mobile-data';
import { useMobileLang } from '@/i18n/MobileLangContext';

const TOPUP_AMOUNTS = [20, 50, 100, 200];
const TOTP_WINDOW_SECONDS = 15;

function computeTotpCode(secret: string, step: number): string {
  let hash = 2166136261;
  const input = `${secret}:${step}`;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const numeric = Math.abs(hash) % 1000000;
  return numeric.toString().padStart(6, '0');
}

function buildQrMatrix(seed: string, size = 15): boolean[][] {
  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (startRow: number, startCol: number) => {
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4;
        const isCenter = r === 2 && c === 2;
        matrix[startRow + r][startCol + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let hash = 5381;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 33) ^ seed.charCodeAt(i);
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash = Math.imul(hash ^ (r * 31 + c * 17), 1103515245) + 12345;
      matrix[r][c] = (hash >>> 16) % 2 === 0;
    }
  }

  return matrix;
}

export default function WalletScreen() {
  const { t } = useMobileLang();
  const [cashlessBalance, setCashlessBalance] = useState(
    INITIAL_CASHLESS_BALANCE
  );
  const [lastTopupMessage, setLastTopupMessage] = useState<string | null>(null);
  const [tickets, setTickets] = useState<WalletTicket[]>(INITIAL_WALLET_TICKETS);
  const [activeTicketIdx, setActiveTicketIdx] = useState(0);

  // TOTP real-time clock
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Transfer modal state
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [recipientInput, setRecipientInput] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => clearInterval(interval);
  }, []);

  const activeTicket = tickets[activeTicketIdx] ?? tickets[0];
  const totpStep = Math.floor(nowMs / (TOTP_WINDOW_SECONDS * 1000));
  const elapsedInWindow = (nowMs % (TOTP_WINDOW_SECONDS * 1000)) / 1000;
  const secondsLeft = Math.max(
    1,
    Math.ceil(TOTP_WINDOW_SECONDS - elapsedInWindow)
  );
  const progressPercent = Math.max(
    0,
    Math.min(100, ((TOTP_WINDOW_SECONDS - elapsedInWindow) / TOTP_WINDOW_SECONDS) * 100)
  );

  const totpCode = useMemo(
    () =>
      activeTicket
        ? computeTotpCode(activeTicket.totpSecret, totpStep)
        : '000000',
    [activeTicket, totpStep]
  );

  const qrMatrix = useMemo(
    () =>
      buildQrMatrix(
        `${activeTicket?.ticketCode ?? 'MOOVA'}-${totpCode}-${totpStep}`
      ),
    [activeTicket?.ticketCode, totpCode, totpStep]
  );

  const handleQuickTopup = (amount: number) => {
    setCashlessBalance((prev) => prev + amount);
    setLastTopupMessage(`+${formatBRL(amount)} creditado na pulseira Cashless`);
  };

  const handleToggleResale = () => {
    if (!activeTicket) return;
    setTickets((prev) =>
      prev.map((t, idx) =>
        idx === activeTicketIdx ? { ...t, inResaleQueue: !t.inResaleQueue } : t
      )
    );
  };

  const handleConfirmTransfer = () => {
    const target = recipientInput.trim();
    if (!target || !activeTicket) return;
    setTickets((prev) =>
      prev.map((t, idx) =>
        idx === activeTicketIdx ? { ...t, transferredTo: target } : t
      )
    );
    setRecipientInput('');
    setTransferModalOpen(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.pageTitle}>{t.wallet.title}</Text>

        {/* Banner Modo Offline Pronto */}
        <View style={styles.offlineBanner}>
          <View style={styles.offlineIconWrap}>
            <WifiOff color="#34D399" size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.offlineTitle}>
              {t.wallet.dynamicQrBadge}
            </Text>
            <Text style={styles.offlineSubtitle}>
              {t.wallet.subtitle} • {activeTicket?.offlineSyncedAt}
            </Text>
          </View>
        </View>

        {/* Card Saldo Cashless */}
        <View style={styles.cashlessCard}>
          <View style={styles.cashlessTop}>
            <View style={styles.cashlessLabelRow}>
              <WalletIcon color="#FBBF24" size={18} />
              <Text style={styles.cashlessLabel}>{t.wallet.cashlessBalance}</Text>
            </View>
            <View style={styles.nfcBadge}>
              <Text style={styles.nfcBadgeText}>Pulseira / QR Bar</Text>
            </View>
          </View>

          <Text style={styles.cashlessBalance}>{formatBRL(cashlessBalance)}</Text>

          {lastTopupMessage && (
            <Text style={styles.topupFeedback}>{lastTopupMessage}</Text>
          )}

          <Text style={styles.quickTopupLabel}>Recarga rápida via Pix</Text>
          <View style={styles.topupRow}>
            {TOPUP_AMOUNTS.map((amount) => (
              <Pressable
                key={amount}
                onPress={() => handleQuickTopup(amount)}
                style={styles.topupBtn}
              >
                <Text style={styles.topupBtnText}>+R$ {amount}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Seletor de Ingressos */}
        <View style={styles.ticketTabsRow}>
          {tickets.map((tkt, idx) => {
            const selected = idx === activeTicketIdx;
            return (
              <Pressable
                key={tkt.id}
                onPress={() => setActiveTicketIdx(idx)}
                style={[styles.ticketTab, selected && styles.ticketTabActive]}
              >
                <Text
                  style={[
                    styles.ticketTabText,
                    selected && styles.ticketTabTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {tkt.eventTitle.split('—')[0].trim()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Ingresso Digital + QR Code Dinâmico TOTP (15s) */}
        {activeTicket && (
          <View style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
              <Text style={styles.ticketEvent}>{activeTicket.eventTitle}</Text>
              <Text style={styles.ticketMeta}>
                {activeTicket.dateLabel} • {activeTicket.venue}
              </Text>
              <View style={styles.ticketPills}>
                <View style={styles.sectorPill}>
                  <Text style={styles.sectorPillText}>
                    {activeTicket.sector}
                  </Text>
                </View>
                <View style={styles.lotPill}>
                  <Text style={styles.lotPillText}>{activeTicket.lot}</Text>
                </View>
              </View>
            </View>

            {/* QR Code Container */}
            <View style={styles.qrSection}>
              <View style={styles.qrWhiteFrame}>
                <View style={styles.qrGrid}>
                  {qrMatrix.map((row, rIdx) => (
                    <View key={`r-${rIdx}`} style={styles.qrRow}>
                      {row.map((cell, cIdx) => (
                        <View
                          key={`c-${rIdx}-${cIdx}`}
                          style={[
                            styles.qrCell,
                            cell ? styles.qrCellDark : styles.qrCellLight,
                          ]}
                        />
                      ))}
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.totpInfoRow}>
                <ShieldCheck color="#A78BFA" size={16} />
                <Text style={styles.totpCodeText}>
                  TOTP {totpCode.slice(0, 3)} {totpCode.slice(3)}
                </Text>
                <Text style={styles.totpTimerText}>• {secondsLeft}s</Text>
              </View>

              {/* Barra de contagem regressiva 15s */}
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progressPercent}%`,
                      backgroundColor:
                        secondsLeft <= 4 ? '#F59E0B' : '#7C3AED',
                    },
                  ]}
                />
              </View>
              <Text style={styles.antiPrintHint}>
                QR Code dinâmico renovado a cada 15s (anti-print e anti-fraude)
              </Text>

              {activeTicket.transferredTo && (
                <View style={styles.statusNotice}>
                  <Text style={styles.statusNoticeText}>
                    Transferência pendente para {activeTicket.transferredTo}
                  </Text>
                </View>
              )}

              {activeTicket.inResaleQueue && (
                <View style={styles.resaleNotice}>
                  <Text style={styles.resaleNoticeText}>
                    Na Fila Oficial de Revenda por {formatBRL(activeTicket.resalePrice)}
                  </Text>
                </View>
              )}
            </View>

            {/* Ações do Ingresso */}
            <View style={styles.ticketActions}>
              <Pressable
                onPress={() => setTransferModalOpen(true)}
                style={styles.actionBtnPrimary}
              >
                <Send color="#FFFFFF" size={15} />
                <Text style={styles.actionBtnPrimaryText}>
                  Transferir Ingresso
                </Text>
              </Pressable>

              <Pressable
                onPress={handleToggleResale}
                style={[
                  styles.actionBtnSecondary,
                  activeTicket.inResaleQueue && styles.actionBtnResaleActive,
                ]}
              >
                <ArrowLeftRight
                  color={activeTicket.inResaleQueue ? '#FBBF24' : '#E4E4E7'}
                  size={15}
                />
                <Text
                  style={[
                    styles.actionBtnSecondaryText,
                    activeTicket.inResaleQueue && { color: '#FBBF24' },
                  ]}
                >
                  {activeTicket.inResaleQueue
                    ? 'Sair da Revenda'
                    : 'Fila de Revenda'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.ticketFooterMeta}>
              <Text style={styles.holderText}>
                Titular: {activeTicket.holderName}
              </Text>
              <View style={styles.codeRow}>
                <RefreshCw color="#71717A" size={11} />
                <Text style={styles.codeText}>{activeTicket.ticketCode}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Modal Transferir Ingresso */}
      <Modal
        visible={transferModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTransferModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalTitle}>Transferir Ingresso</Text>
              <Pressable onPress={() => setTransferModalOpen(false)}>
                <X color="#A1A1AA" size={20} />
              </Pressable>
            </View>
            <Text style={styles.modalDesc}>
              Informe o @usuário MOOVA ou e-mail de quem vai receber{' '}
              {activeTicket?.sector}. Um novo segredo TOTP será gerado na hora.
            </Text>
            <TextInput
              value={recipientInput}
              onChangeText={setRecipientInput}
              placeholder="@amigo.bsb ou email@exemplo.com"
              placeholderTextColor="#71717A"
              style={styles.modalInput}
              autoCapitalize="none"
            />
            <Pressable
              onPress={handleConfirmTransfer}
              style={styles.modalConfirmBtn}
            >
              <Text style={styles.modalConfirmText}>Confirmar Transferência</Text>
            </Pressable>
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
  pageTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 14,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    borderRadius: 16,
    padding: 13,
    marginBottom: 14,
  },
  offlineIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineTitle: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '800',
  },
  offlineSubtitle: {
    color: '#A7F3D0',
    fontSize: 11,
    marginTop: 2,
  },
  cashlessCard: {
    backgroundColor: '#14141A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.28)',
    padding: 16,
    marginBottom: 16,
  },
  cashlessTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cashlessLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cashlessLabel: {
    color: '#E4E4E7',
    fontSize: 13,
    fontWeight: '700',
  },
  nfcBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  nfcBadgeText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '700',
  },
  cashlessBalance: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    marginTop: 8,
    letterSpacing: -0.5,
  },
  topupFeedback: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  quickTopupLabel: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 14,
    marginBottom: 8,
  },
  topupRow: {
    flexDirection: 'row',
    gap: 8,
  },
  topupBtn: {
    flex: 1,
    backgroundColor: '#1E1E28',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 11,
    paddingVertical: 10,
    alignItems: 'center',
  },
  topupBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  ticketTabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  ticketTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#14141A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  ticketTabActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    borderColor: '#7C3AED',
  },
  ticketTabText: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '700',
  },
  ticketTabTextActive: {
    color: '#FFFFFF',
  },
  ticketCard: {
    backgroundColor: '#14141A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.35)',
    overflow: 'hidden',
  },
  ticketHeader: {
    padding: 16,
    backgroundColor: '#1A1826',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  ticketEvent: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  ticketMeta: {
    color: '#A1A1AA',
    fontSize: 12,
    marginTop: 4,
  },
  ticketPills: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  sectorPill: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  sectorPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  lotPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  lotPillText: {
    color: '#D4D4D8',
    fontSize: 11,
    fontWeight: '600',
  },
  qrSection: {
    padding: 18,
    alignItems: 'center',
  },
  qrWhiteFrame: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 16,
  },
  qrGrid: {
    width: 180,
    height: 180,
  },
  qrRow: {
    flex: 1,
    flexDirection: 'row',
  },
  qrCell: {
    flex: 1,
  },
  qrCellDark: {
    backgroundColor: '#0A0A0C',
  },
  qrCellLight: {
    backgroundColor: '#FFFFFF',
  },
  totpInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  totpCodeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  totpTimerText: {
    color: '#FBBF24',
    fontSize: 14,
    fontWeight: '800',
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#23232F',
    borderRadius: 999,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  antiPrintHint: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
  },
  statusNotice: {
    marginTop: 12,
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: '100%',
  },
  statusNoticeText: {
    color: '#C4B5FD',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  resaleNotice: {
    marginTop: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.16)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: '100%',
  },
  resaleNoticeText: {
    color: '#FBBF24',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  ticketActions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  actionBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#1E1E28',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionBtnResaleActive: {
    borderColor: 'rgba(245, 158, 11, 0.5)',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
  },
  actionBtnSecondaryText: {
    color: '#E4E4E7',
    fontSize: 13,
    fontWeight: '700',
  },
  ticketFooterMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#101015',
  },
  holderText: {
    color: '#A1A1AA',
    fontSize: 12,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  codeText: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#14141A',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  modalDesc: {
    color: '#A1A1AA',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#1D1D26',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 14,
  },
  modalConfirmBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
