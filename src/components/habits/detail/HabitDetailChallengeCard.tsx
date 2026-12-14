import React from 'react';
import { View, StyleSheet, Pressable, Share, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../../common/ThemedText';
import { HabitChallengeItem } from '../../../features/settings/stores/settingsStore';

interface ChallengeCardProps {
  habitIcon: string;
  challengeCard: {
    challenge: HabitChallengeItem;
    dayOfTotal: string;
    daysLeftLabel: string;
    progressRatio: number;
    dayStreak: number;
    daysDoneLabel: string;
    onTrackPct: number;
    cells: {
      dayNum: number;
      dateStr: string;
      weekdayLetter: string;
      status: 'done' | 'missed' | 'today' | 'future';
    }[];
  };
  accentPrimary: string;
  accentDeep: string;
  accentTint: string;
  onOpenChallenge: (id: string) => void;
}

/**
 * Linked Challenge Summary & 21-Day Progress Grid Card (Screenshots 1-2).
 */
export const HabitDetailChallengeCard: React.FC<ChallengeCardProps> = React.memo(
  ({ habitIcon, challengeCard, accentPrimary, accentDeep, accentTint, onOpenChallenge }) => {
    const { width: windowWidth } = useWindowDimensions();
    const cellSize = Math.max(34, Math.floor((windowWidth - 64 - 36) / 7));
    const { challenge } = challengeCard;

    const handleShare = async () => {
      try {
        await Share.share({
          message: `Join my habit challenge "${challenge.title}"! Invite code: ${challenge.inviteCode}`,
        });
      } catch {
        // cancelled
      }
    };

    return (
      <View style={styles.card}>
        {/* Top Accent Gradient Block */}
        <LinearGradient
          colors={[accentPrimary, accentDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          <View style={styles.bannerTopRow}>
            <View style={styles.bannerIconSq}>
              <Ionicons name={(habitIcon || 'trophy-outline') as any} size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle} numberOfLines={1}>
                {challenge.title}
              </Text>
              <Text style={styles.bannerSub}>
                {`${challenge.who === 'Just me' ? 'Solo' : 'Group'} challenge · ${Math.max(1, challenge.habitIds.length)} ${challenge.habitIds.length === 1 ? 'habit' : 'habits'}`}
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(8, Math.round(challengeCard.progressRatio * 100))}%` },
              ]}
            />
          </View>

          <View style={styles.daysMetaRow}>
            <Text style={styles.daysMetaTxt}>{challengeCard.dayOfTotal}</Text>
            <Text style={styles.daysMetaTxt}>{challengeCard.daysLeftLabel}</Text>
          </View>

          <View style={styles.bannerStatsStrip}>
            <View style={styles.bannerStatCol}>
              <Text style={styles.bannerStatVal}>{challengeCard.dayStreak}</Text>
              <Text style={styles.bannerStatLbl}>Day streak</Text>
            </View>
            <View style={styles.bannerDivider} />
            <View style={styles.bannerStatCol}>
              <Text style={styles.bannerStatVal}>{challengeCard.daysDoneLabel}</Text>
              <Text style={styles.bannerStatLbl}>Days done</Text>
            </View>
            <View style={styles.bannerDivider} />
            <View style={styles.bannerStatCol}>
              <Text style={styles.bannerStatVal}>{`${challengeCard.onTrackPct}%`}</Text>
              <Text style={styles.bannerStatLbl}>On track</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Bottom 21-Day Grid */}
        <View style={styles.gridWrap}>
          <View style={styles.weekdayRow}>
            {challengeCard.cells.slice(0, 7).map((c) => (
              <Text key={`w_${c.dayNum}`} style={[styles.wkLetter, { width: cellSize }]}>
                {c.weekdayLetter}
              </Text>
            ))}
          </View>

          <View style={styles.cellsGrid}>
            {challengeCard.cells.slice(0, 21).map((c) => {
              const isDone = c.status === 'done';
              const isMissed = c.status === 'missed';
              const isToday = c.status === 'today';
              return (
                <View
                  key={c.dayNum}
                  style={[
                    styles.dayCell,
                    { width: cellSize, height: cellSize },
                    isDone && { backgroundColor: accentPrimary },
                    isMissed && styles.dayCellMissed,
                    isToday && {
                      backgroundColor: '#FFFFFF',
                      borderWidth: 1.5,
                      borderColor: accentPrimary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.cellNum,
                      isDone && { color: '#FFFFFF' },
                      isMissed && { color: '#B91C1C' },
                    ]}
                  >
                    {c.dayNum}
                  </Text>
                  {isDone && <Ionicons name="checkmark" size={11} color="#FFFFFF" />}
                  {isMissed && <Ionicons name="close" size={11} color="#DC2626" />}
                  {isToday && <Text style={[styles.todayTag, { color: accentPrimary }]}>Today</Text>}
                </View>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: accentPrimary }]} />
              <Text style={styles.legendTxt}>Done</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDotRing, { borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' }]} />
              <Text style={styles.legendTxt}>Missed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDotRing, { borderColor: '#CBD5E1', backgroundColor: '#F8FAFC' }]} />
              <Text style={styles.legendTxt}>Day off</Text>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={handleShare}
              style={[styles.secondaryBtn, { backgroundColor: accentTint }]}
            >
              <Ionicons name="share-social-outline" size={16} color="#0F172A" />
              <Text style={styles.secondaryTxt}>Invite people</Text>
            </Pressable>
            <Pressable
              onPress={() => onOpenChallenge(challenge.id)}
              style={[styles.primaryBtn, { backgroundColor: accentPrimary }]}
            >
              <Ionicons name="ribbon-outline" size={16} color="#FFFFFF" />
              <Text style={styles.primaryTxt}>Open challenge</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAECEF',
  },
  heroBanner: { padding: 16 },
  bannerTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  bannerIconSq: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: { fontSize: 16.5, fontWeight: '800', color: '#FFFFFF' },
  bannerSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.88)', marginTop: 1 },
  progressTrack: {
    height: 11,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 6 },
  daysMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, marginBottom: 14 },
  daysMetaTxt: { fontSize: 12.5, fontWeight: '600', color: 'rgba(255,255,255,0.92)' },
  bannerStatsStrip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 16,
    paddingVertical: 11,
    alignItems: 'center',
  },
  bannerStatCol: { flex: 1, alignItems: 'center' },
  bannerStatVal: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  bannerStatLbl: { fontSize: 11.5, color: 'rgba(255,255,255,0.85)', marginTop: 1 },
  bannerDivider: { width: 1, height: 26, backgroundColor: 'rgba(255,255,255,0.25)' },
  gridWrap: { padding: 16 },
  weekdayRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  wkLetter: { textAlign: 'center', fontSize: 12, fontWeight: '500', color: '#64748B' },
  cellsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 7 },
  dayCell: {
    borderRadius: 12,
    backgroundColor: '#F3F4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellMissed: { backgroundColor: '#FCE8E8' },
  cellNum: { fontSize: 12.5, fontWeight: '700', color: '#0F172A' },
  todayTag: { fontSize: 9, fontWeight: '700' },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    marginTop: 14,
    marginBottom: 14,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendDotRing: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  legendTxt: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  actionsRow: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryTxt: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  primaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryTxt: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
