import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Heart,
  MapPin,
  RotateCcw,
  Sparkles,
  Star,
  Users,
  Vote,
  X,
} from 'lucide-react-native';
import {
  GaleraGroup,
  INITIAL_GALERA_GROUPS,
  MATCH_PROFILES,
} from '@/data/moova-mobile-data';
import { useMobileLang } from '@/i18n/MobileLangContext';

type MainTab = 'galera' | 'match';
type MatchScope = 'evento' | 'geral';

export default function GaleraScreen() {
  const { t, lang } = useMobileLang();
  const [activeTab, setActiveTab] = useState<MainTab>('galera');
  const [groups, setGroups] = useState<GaleraGroup[]>(INITIAL_GALERA_GROUPS);

  // Match no Rolê state
  const [matchScope, setMatchScope] = useState<MatchScope>('evento');
  const [decisions, setDecisions] = useState<
    Record<string, 'Passo' | 'Like' | 'SuperLike'>
  >({});
  const [lastActionBanner, setLastActionBanner] = useState<string | null>(null);

  const handleVote = (groupId: string, optionId: string) => {
    setGroups((prev) =>
      prev.map((grp) => {
        if (grp.id !== groupId) return grp;
        const previousVote = grp.votedOptionId;
        if (previousVote === optionId) return grp;

        return {
          ...grp,
          votedOptionId: optionId,
          pollOptions: grp.pollOptions.map((opt) => {
            let votes = opt.votes;
            if (opt.id === previousVote) votes = Math.max(0, votes - 1);
            if (opt.id === optionId) votes += 1;
            return { ...opt, votes };
          }),
        };
      })
    );
  };

  const scopedProfiles = useMemo(() => {
    const base =
      matchScope === 'evento'
        ? MATCH_PROFILES.filter((p) => p.eventId === 'evt-na-praia-bsb')
        : MATCH_PROFILES.filter((p) => p.availableGeneral);
    return base.filter((p) => !decisions[p.id]);
  }, [matchScope, decisions]);

  const currentProfile = scopedProfiles[0] ?? null;

  const handleMatchAction = (action: 'Passo' | 'Like' | 'SuperLike') => {
    if (!currentProfile) return;
    setDecisions((prev) => ({ ...prev, [currentProfile.id]: action }));
    if (action === 'SuperLike') {
      setLastActionBanner(
        `SuperLike enviado para ${currentProfile.name}! Destaque no topo da fila.`
      );
    } else if (action === 'Like') {
      setLastActionBanner(
        `Like enviado para ${currentProfile.name} (${currentProfile.eventTitle.split('—')[0].trim()}).`
      );
    } else {
      setLastActionBanner(null);
    }
  };

  const handleResetQueue = () => {
    setDecisions({});
    setLastActionBanner(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>{t.squad.title}</Text>

        {/* Switcher Principal */}
        <View style={styles.segmentedControl}>
          <Pressable
            onPress={() => setActiveTab('galera')}
            style={[
              styles.segmentBtn,
              activeTab === 'galera' && styles.segmentBtnActive,
            ]}
          >
            <Users
              color={activeTab === 'galera' ? '#FFFFFF' : '#A1A1AA'}
              size={16}
            />
            <Text
              style={[
                styles.segmentText,
                activeTab === 'galera' && styles.segmentTextActive,
              ]}
            >
              {t.squad.title}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('match')}
            style={[
              styles.segmentBtn,
              activeTab === 'match' && styles.segmentBtnActive,
            ]}
          >
            <Sparkles
              color={activeTab === 'match' ? '#FFFFFF' : '#A1A1AA'}
              size={16}
            />
            <Text
              style={[
                styles.segmentText,
                activeTab === 'match' && styles.segmentTextActive,
              ]}
            >
              {lang === 'en'
                ? 'Event Match'
                : lang === 'es'
                  ? 'Match de Salida'
                  : 'Match no Rolê'}
            </Text>
          </Pressable>
        </View>

        {activeTab === 'galera' ? (
          <View>
            {groups.map((grp) => {
              const totalVotes = grp.pollOptions.reduce(
                (acc, o) => acc + o.votes,
                0
              );

              return (
                <View key={grp.id} style={styles.groupCard}>
                  <View style={styles.groupHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.groupName}>{grp.name}</Text>
                      <Text style={styles.groupVibe}>{grp.vibe}</Text>
                    </View>
                    <View style={styles.onlinePill}>
                      <View style={styles.onlineDot} />
                      <Text style={styles.onlineText}>
                        {grp.onlineCount}/{grp.membersCount} online
                      </Text>
                    </View>
                  </View>

                  <View style={styles.groupMetaBox}>
                    <Text style={styles.groupMetaLine}>
                      Próximo rolê:{' '}
                      <Text style={styles.groupMetaStrong}>{grp.nextEvent}</Text>
                    </Text>
                    <Text style={styles.groupMetaLine}>
                      Rateio estimado:{' '}
                      <Text style={styles.groupMetaGold}>
                        {grp.splitEstimate}
                      </Text>
                    </Text>
                  </View>

                  <View style={styles.pollHeader}>
                    <Vote color="#A78BFA" size={15} />
                    <Text style={styles.pollQuestion}>{grp.pollQuestion}</Text>
                  </View>

                  {grp.pollOptions.map((opt) => {
                    const isSelected = grp.votedOptionId === opt.id;
                    const pct =
                      totalVotes > 0
                        ? Math.round((opt.votes / totalVotes) * 100)
                        : 0;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => handleVote(grp.id, opt.id)}
                        style={[
                          styles.pollOption,
                          isSelected && styles.pollOptionSelected,
                        ]}
                      >
                        <View style={styles.pollOptionTop}>
                          <Text
                            style={[
                              styles.pollOptionLabel,
                              isSelected && { color: '#FFFFFF' },
                            ]}
                          >
                            {opt.label}
                          </Text>
                          <Text style={styles.pollPct}>{pct}%</Text>
                        </View>
                        <View style={styles.pollBarTrack}>
                          <View
                            style={[
                              styles.pollBarFill,
                              {
                                width: `${pct}%`,
                                backgroundColor: isSelected
                                  ? '#7C3AED'
                                  : '#3F3F52',
                              },
                            ]}
                          />
                        </View>
                      </Pressable>
                    );
                  })}

                  <Text style={styles.totalVotesText}>
                    {totalVotes} votos na enquete • Toque para votar
                  </Text>
                </View>
              );
            })}
          </View>
        ) : (
          <View>
            {/* Sub-aba Por Evento | Geral */}
            <View style={styles.scopeRow}>
              <Pressable
                onPress={() => setMatchScope('evento')}
                style={[
                  styles.scopePill,
                  matchScope === 'evento' && styles.scopePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.scopeText,
                    matchScope === 'evento' && styles.scopeTextActive,
                  ]}
                >
                  Por Evento
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMatchScope('geral')}
                style={[
                  styles.scopePill,
                  matchScope === 'geral' && styles.scopePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.scopeText,
                    matchScope === 'geral' && styles.scopeTextActive,
                  ]}
                >
                  Geral
                </Text>
              </Pressable>
            </View>

            {lastActionBanner && (
              <View style={styles.feedbackBanner}>
                <Text style={styles.feedbackBannerText}>{lastActionBanner}</Text>
              </View>
            )}

            {currentProfile ? (
              <View style={styles.matchCard}>
                <View style={styles.matchTopArea}>
                  <View
                    style={[
                      styles.avatarCircle,
                      { backgroundColor: currentProfile.avatarBg },
                    ]}
                  >
                    <Text style={styles.avatarInitials}>
                      {currentProfile.initials}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text style={styles.profileName}>
                        {currentProfile.name}, {currentProfile.age}
                      </Text>
                      {currentProfile.verified && (
                        <CheckCircle2 color="#34D399" size={16} />
                      )}
                    </View>
                    <View style={styles.locationRow}>
                      <MapPin color="#A1A1AA" size={12} />
                      <Text style={styles.locationText}>
                        {currentProfile.neighborhood}
                      </Text>
                    </View>
                    <View style={styles.compatBadge}>
                      <Text style={styles.compatText}>
                        {currentProfile.compatibility}% afinidade musical
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.eventContextPill}>
                  <Text style={styles.eventContextText}>
                    Vai em: {currentProfile.eventTitle}
                  </Text>
                </View>

                <Text style={styles.profileBio}>{currentProfile.bio}</Text>

                <View style={styles.tagsWrap}>
                  {currentProfile.musicTags.map((tag) => (
                    <View key={tag} style={styles.musicTag}>
                      <Text style={styles.musicTagText}>{tag}</Text>
                    </View>
                  ))}
                </View>

                {/* Botões: Passo, Like e SuperLike */}
                <View style={styles.matchActionsRow}>
                  <Pressable
                    onPress={() => handleMatchAction('Passo')}
                    style={styles.btnPass}
                  >
                    <X color="#F87171" size={20} />
                    <Text style={styles.btnPassText}>Passo</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleMatchAction('Like')}
                    style={styles.btnLike}
                  >
                    <Heart color="#FFFFFF" size={20} />
                    <Text style={styles.btnLikeText}>Like</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => handleMatchAction('SuperLike')}
                    style={styles.btnSuperLike}
                  >
                    <Star color="#0A0A0C" size={19} />
                    <Text style={styles.btnSuperLikeText}>SuperLike</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.emptyMatchCard}>
                <Sparkles color="#F59E0B" size={34} />
                <Text style={styles.emptyMatchTitle}>
                  Você viu todos os perfis por aqui
                </Text>
                <Text style={styles.emptyMatchSub}>
                  Alterne para &ldquo;Geral&rdquo; ou recarregue a fila para
                  descobrir mais pessoas indo aos próximos rolês de Brasília.
                </Text>
                <Pressable
                  onPress={handleResetQueue}
                  style={styles.resetQueueBtn}
                >
                  <RotateCcw color="#FFFFFF" size={15} />
                  <Text style={styles.resetQueueText}>Ver perfis novamente</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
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
    paddingBottom: 32,
  },
  pageTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 14,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#14141A',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
  },
  segmentBtnActive: {
    backgroundColor: '#7C3AED',
  },
  segmentText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  groupCard: {
    backgroundColor: '#14141A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 16,
    marginBottom: 14,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  groupName: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  groupVibe: {
    color: '#A1A1AA',
    fontSize: 12,
    marginTop: 2,
  },
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  onlineText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
  },
  groupMetaBox: {
    backgroundColor: '#101015',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    marginBottom: 14,
    gap: 4,
  },
  groupMetaLine: {
    color: '#A1A1AA',
    fontSize: 12,
  },
  groupMetaStrong: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  groupMetaGold: {
    color: '#FBBF24',
    fontWeight: '700',
  },
  pollHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  pollQuestion: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  pollOption: {
    backgroundColor: '#1B1B24',
    borderRadius: 12,
    padding: 11,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  pollOptionSelected: {
    borderColor: '#7C3AED',
    backgroundColor: 'rgba(124, 58, 237, 0.14)',
  },
  pollOptionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  pollOptionLabel: {
    color: '#D4D4D8',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  pollPct: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 8,
  },
  pollBarTrack: {
    height: 5,
    backgroundColor: '#272734',
    borderRadius: 999,
    overflow: 'hidden',
  },
  pollBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  totalVotesText: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 4,
  },
  scopeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  scopePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#14141A',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  scopePillActive: {
    borderColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
  },
  scopeText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '700',
  },
  scopeTextActive: {
    color: '#FBBF24',
  },
  feedbackBanner: {
    backgroundColor: 'rgba(124, 58, 237, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.45)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  feedbackBannerText: {
    color: '#DDD6FE',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  matchCard: {
    backgroundColor: '#14141A',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    padding: 18,
  },
  matchTopArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  locationText: {
    color: '#A1A1AA',
    fontSize: 12,
  },
  compatBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 6,
  },
  compatText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
  },
  eventContextPill: {
    marginTop: 14,
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  eventContextText: {
    color: '#C4B5FD',
    fontSize: 12,
    fontWeight: '700',
  },
  profileBio: {
    color: '#E4E4E7',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 14,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
    marginBottom: 20,
  },
  musicTag: {
    backgroundColor: '#1E1E28',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  musicTagText: {
    color: '#D4D4D8',
    fontSize: 12,
    fontWeight: '600',
  },
  matchActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  btnPass: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.35)',
    paddingVertical: 13,
    borderRadius: 14,
  },
  btnPassText: {
    color: '#FCA5A5',
    fontSize: 13,
    fontWeight: '800',
  },
  btnLike: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#7C3AED',
    paddingVertical: 13,
    borderRadius: 14,
  },
  btnLikeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  btnSuperLike: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#F59E0B',
    paddingVertical: 13,
    borderRadius: 14,
  },
  btnSuperLikeText: {
    color: '#0A0A0C',
    fontSize: 13,
    fontWeight: '900',
  },
  emptyMatchCard: {
    backgroundColor: '#14141A',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 10,
  },
  emptyMatchTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyMatchSub: {
    color: '#A1A1AA',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  resetQueueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 6,
  },
  resetQueueText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
