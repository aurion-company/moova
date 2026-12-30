import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  CheckCircle2,
  CloudOff,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  Sparkles,
  Wifi,
  XCircle,
} from 'lucide-react-native';
import { useMobileLang } from '@/i18n/MobileLangContext';

type CheckinStatus = 'ALLOWED' | 'ALREADY_USED' | 'INVALID' | 'VIP_OR_HALF_PRICE';

interface CachedTicket {
  code: string;
  holderName: string;
  holderCpf: string;
  tierName: string;
  isVipOrHalf: boolean;
  checkedIn: boolean;
  checkedInAt?: string;
}

interface OfflineSyncItem {
  id: string;
  code: string;
  holderName: string;
  result: CheckinStatus;
  wasOffline: boolean;
  scannedAt: string;
  synced: boolean;
}

const INITIAL_OFFLINE_CACHE: CachedTicket[] = [
  {
    code: 'MVA-849201',
    holderName: 'Ana Clara Silva',
    holderCpf: '111.222.333-01',
    tierName: 'Pista — 1º Lote',
    isVipOrHalf: false,
    checkedIn: false,
  },
  {
    code: 'MVA-774310',
    holderName: 'Bruno Costa',
    holderCpf: '222.333.444-02',
    tierName: 'VIP Open Bar — Backstage',
    isVipOrHalf: true,
    checkedIn: false,
  },
  {
    code: 'MVA-552109',
    holderName: 'Carla Ribeiro',
    holderCpf: '333.444.555-03',
    tierName: 'Meia-Entrada Estudante',
    isVipOrHalf: true,
    checkedIn: false,
  },
  {
    code: 'MVA-110294',
    holderName: 'Diego Nunes',
    holderCpf: '444.555.666-04',
    tierName: 'Pista — 2º Lote',
    isVipOrHalf: false,
    checkedIn: true,
    checkedInAt: '22:14',
  },
];

export default function PortariaOfflineScreen() {
  const { t } = useMobileLang();
  const [offlineMode, setOfflineMode] = useState(true);
  const [operatorRole, setOperatorRole] = useState<'VALIDATOR' | 'POS'>('VALIDATOR');
  const [tickets, setTickets] = useState<CachedTicket[]>(INITIAL_OFFLINE_CACHE);
  const [scanInput, setScanInput] = useState('');
  const [lastFeedback, setLastFeedback] = useState<{
    status: CheckinStatus;
    title: string;
    subtitle: string;
  } | null>(null);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncItem[]>([]);

  const stats = useMemo(() => {
    const total = tickets.length;
    const checked = tickets.filter((t) => t.checkedIn).length;
    const pendingSync = syncQueue.filter((q) => !q.synced).length;
    return { total, checked, pendingSync };
  }, [tickets, syncQueue]);

  function validateCode(rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;

    const found = tickets.find((t) => t.code.toUpperCase() === code);
    const nowTime = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (!found) {
      const log: OfflineSyncItem = {
        id: `log-${Date.now()}`,
        code,
        holderName: 'Desconhecido',
        result: 'INVALID',
        wasOffline: offlineMode,
        scannedAt: nowTime,
        synced: !offlineMode,
      };
      setSyncQueue((prev) => [log, ...prev]);
      setLastFeedback({
        status: 'INVALID',
        title: 'INGRESSO INVÁLIDO',
        subtitle: `Código ${code} não encontrado no cache local do evento.`,
      });
      setScanInput('');
      return;
    }

    if (found.checkedIn) {
      const log: OfflineSyncItem = {
        id: `log-${Date.now()}`,
        code: found.code,
        holderName: found.holderName,
        result: 'ALREADY_USED',
        wasOffline: offlineMode,
        scannedAt: nowTime,
        synced: !offlineMode,
      };
      setSyncQueue((prev) => [log, ...prev]);
      setLastFeedback({
        status: 'ALREADY_USED',
        title: 'JÁ UTILIZADO',
        subtitle: `${found.holderName} já validou entrada às ${found.checkedInAt ?? 'agora'}.`,
      });
      setScanInput('');
      return;
    }

    const resultStatus: CheckinStatus = found.isVipOrHalf
      ? 'VIP_OR_HALF_PRICE'
      : 'ALLOWED';

    setTickets((prev) =>
      prev.map((t) =>
        t.code === found.code
          ? { ...t, checkedIn: true, checkedInAt: nowTime }
          : t
      )
    );

    const log: OfflineSyncItem = {
      id: `log-${Date.now()}`,
      code: found.code,
      holderName: found.holderName,
      result: resultStatus,
      wasOffline: offlineMode,
      scannedAt: nowTime,
      synced: !offlineMode,
    };
    setSyncQueue((prev) => [log, ...prev]);

    setLastFeedback({
      status: resultStatus,
      title:
        resultStatus === 'VIP_OR_HALF_PRICE'
          ? 'CONFERIR VIP / MEIA'
          : 'ENTRADA LIBERADA',
      subtitle: `${found.holderName} • ${found.tierName}`,
    });
    setScanInput('');
  }

  function handleSyncQueue() {
    setSyncQueue((prev) => prev.map((item) => ({ ...item, synced: true })));
    setOfflineMode(false);
  }

  const feedbackBg =
    lastFeedback?.status === 'ALLOWED'
      ? '#14532D'
      : lastFeedback?.status === 'VIP_OR_HALF_PRICE'
        ? '#78350F'
        : '#7F1D1D';

  const feedbackBorder =
    lastFeedback?.status === 'ALLOWED'
      ? '#4ADE80'
      : lastFeedback?.status === 'VIP_OR_HALF_PRICE'
        ? '#FBBF24'
        : '#F87171';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header B2B */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>{t.door.offlineReady.toUpperCase()}</Text>
            <Text style={styles.title}>{t.door.title}</Text>
          </View>
          <TouchableOpacity
            onPress={() => setOfflineMode((v) => !v)}
            style={[
              styles.modePill,
              offlineMode ? styles.modeOffline : styles.modeOnline,
            ]}
          >
            {offlineMode ? (
              <CloudOff color="#FBBF24" size={14} />
            ) : (
              <Wifi color="#A3E635" size={14} />
            )}
            <Text style={styles.modePillText}>
              {offlineMode ? 'Offline' : 'Online'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Seletor de Perfil Operacional (Nova Oito Super App) */}
        <View style={styles.roleRow}>
          {(['VALIDATOR', 'POS'] as const).map((r) => (
            <TouchableOpacity
              key={r}
              onPress={() => setOperatorRole(r)}
              style={[
                styles.roleBtn,
                operatorRole === r && styles.roleBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.roleBtnText,
                  operatorRole === r && styles.roleBtnTextActive,
                ]}
              >
                {r === 'VALIDATOR' ? 'Validador Portaria' : 'PDV / Bilheteria'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* KPIs de Portaria */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Check-ins</Text>
            <Text style={styles.kpiValue}>
              {stats.checked}/{stats.total}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Fila Offline</Text>
            <Text style={[styles.kpiValue, { color: '#FBBF24' }]}>
              {stats.pendingSync}
            </Text>
          </View>
          <TouchableOpacity
            onPress={handleSyncQueue}
            style={[styles.kpiCard, styles.syncCard]}
          >
            <RefreshCw color="#0A0A0C" size={16} />
            <Text style={styles.syncCardText}>Sincronizar</Text>
          </TouchableOpacity>
        </View>

        {/* Feedback visual instantâneo */}
        {lastFeedback && (
          <View
            style={[
              styles.feedbackBox,
              { backgroundColor: feedbackBg, borderColor: feedbackBorder },
            ]}
          >
            {lastFeedback.status === 'ALLOWED' ? (
              <CheckCircle2 color="#4ADE80" size={28} />
            ) : lastFeedback.status === 'VIP_OR_HALF_PRICE' ? (
              <ShieldAlert color="#FBBF24" size={28} />
            ) : (
              <XCircle color="#F87171" size={28} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.feedbackTitle}>{lastFeedback.title}</Text>
              <Text style={styles.feedbackSub}>{lastFeedback.subtitle}</Text>
            </View>
          </View>
        )}

        {/* Leitura QR / Código TOTP */}
        <View style={styles.scannerBox}>
          <View style={styles.scannerHeader}>
            <ScanLine color="#A78BFA" size={18} />
            <Text style={styles.scannerTitle}>
              Validar QR Code / Código TOTP
            </Text>
          </View>
          <View style={styles.inputRow}>
            <TextInput
              value={scanInput}
              onChangeText={setScanInput}
              placeholder="Ex: MVA-849201"
              placeholderTextColor="#71717A"
              autoCapitalize="characters"
              style={styles.input}
            />
            <TouchableOpacity
              onPress={() => validateCode(scanInput)}
              style={styles.validateBtn}
            >
              <Text style={styles.validateBtnText}>Validar</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.quickLabel}>Testar leitura rápida do cache local:</Text>
          <View style={styles.quickRow}>
            {tickets.map((t) => (
              <TouchableOpacity
                key={t.code}
                onPress={() => validateCode(t.code)}
                style={[
                  styles.quickChip,
                  t.checkedIn && styles.quickChipUsed,
                ]}
              >
                <Text style={styles.quickChipText}>
                  {t.code} {t.checkedIn ? '✓' : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Fila de Logs Recentes */}
        <View style={styles.queueBox}>
          <View style={styles.scannerHeader}>
            <Sparkles color="#A3E635" size={16} />
            <Text style={styles.scannerTitle}>
              Logs Recentes ({syncQueue.length})
            </Text>
          </View>
          {syncQueue.length === 0 ? (
            <Text style={styles.emptyText}>
              Nenhuma leitura realizada ainda. O cache local está pronto para operação sem sinal.
            </Text>
          ) : (
            syncQueue.slice(0, 8).map((item) => (
              <View key={item.id} style={styles.logRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.logTitle}>
                    {item.holderName} ({item.code})
                  </Text>
                  <Text style={styles.logMeta}>
                    {item.scannedAt} • {item.result} •{' '}
                    {item.synced ? 'Sincronizado' : 'Aguardando rede'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0C' },
  content: { padding: 18, gap: 14, paddingBottom: 40 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    color: '#A78BFA',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: { color: '#FAFAFC', fontSize: 22, fontWeight: '900', marginTop: 2 },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  modeOffline: {
    backgroundColor: 'rgba(251, 191, 36, 0.12)',
    borderColor: 'rgba(251, 191, 36, 0.4)',
  },
  modeOnline: {
    backgroundColor: 'rgba(163, 230, 53, 0.12)',
    borderColor: 'rgba(163, 230, 53, 0.4)',
  },
  modePillText: { color: '#FAFAFC', fontSize: 12, fontWeight: '700' },
  roleRow: { flexDirection: 'row', gap: 8 },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#141418',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
  },
  roleBtnActive: {
    backgroundColor: 'rgba(124, 58, 237, 0.22)',
    borderColor: '#7C3AED',
  },
  roleBtnText: { color: '#A1A1AA', fontSize: 12, fontWeight: '700' },
  roleBtnTextActive: { color: '#FFFFFF' },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#141418',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  kpiLabel: { color: '#A1A1AA', fontSize: 11, fontWeight: '600' },
  kpiValue: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 4 },
  syncCard: {
    backgroundColor: '#A3E635',
    borderColor: '#A3E635',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  syncCardText: { color: '#0A0A0C', fontSize: 12, fontWeight: '900' },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  feedbackTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  feedbackSub: { color: '#E4E4E7', fontSize: 12, marginTop: 2 },
  scannerBox: {
    backgroundColor: '#141418',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 10,
  },
  scannerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scannerTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: '#0A0A0C',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  validateBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  validateBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
  quickLabel: { color: '#A1A1AA', fontSize: 11, fontWeight: '600', marginTop: 2 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.35)',
  },
  quickChipUsed: {
    backgroundColor: 'rgba(113, 113, 122, 0.2)',
    borderColor: 'rgba(113, 113, 122, 0.35)',
  },
  quickChipText: { color: '#E4E4E7', fontSize: 11, fontWeight: '700' },
  queueBox: {
    backgroundColor: '#141418',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 10,
  },
  emptyText: { color: '#71717A', fontSize: 12, lineHeight: 18 },
  logRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  logTitle: { color: '#FAFAFC', fontSize: 13, fontWeight: '700' },
  logMeta: { color: '#A1A1AA', fontSize: 11, marginTop: 2 },
});
