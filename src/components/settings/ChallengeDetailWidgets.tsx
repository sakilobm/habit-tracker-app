import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  HabitChallengeItem,
} from '../../features/settings/stores/settingsStore';
import { ChallengeCalendarCell } from '../../features/settings/hooks/useChallengeDetail';
import { formatChallengeLength } from '../../features/settings/constants/accountFeatureOptions';
import { HabitWithStatus } from '../../types/habit';
import { BeautifulHabitIcon } from '../home/BeautifulHabitIcon';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

/** Top Navigation Bar for Challenge Detail (< Challenge ... ⋮) */
export const ChallengeDetailHeader: React.FC<{
  onPressMenu: () => void;
}> = React.memo(({ onPressMenu }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const padTop = Math.max(insets.top, 20) + 6;

  return (
    <View style={[styles.headerContainer, { paddingTop: padTop }]}>
      <StatusBar style="dark" />
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={10}
            style={({ pressed }) => [styles.iconHit, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="chevron-back" size={22} color="#0F172A" />
          </Pressable>
          <Text style={styles.headerTitle}>Challenge</Text>
        </View>
        <Pressable
          onPress={onPressMenu}
          hitSlop={10}
          style={({ pressed }) => [styles.iconHit, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="ellipsis-vertical" size={20} color="#0F172A" />
        </Pressable>
      </View>
    </View>
  );
});

/** Top-right Floating Popover Menu (Invite people, End challenge, Delete challenge) */
export const ChallengeOverflowMenu: React.FC<{
  visible: boolean;
  onClose: () => void;
  onInvite: () => void;
  onEnd: () => void;
  onDelete: () => void;
}> = React.memo(({ visible, onClose, onInvite, onEnd, onDelete }) => {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.popoverOverlay} onPress={onClose}>
        <View style={[styles.popoverCard, { top: Math.max(insets.top, 20) + 46 }]}>
          <Pressable
            onPress={onInvite}
            style={({ pressed }) => [styles.popoverItem, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="person-add-outline" size={18} color="#0F172A" />
            <Text style={styles.popoverLabel}>Invite people</Text>
          </Pressable>
          <Pressable
            onPress={onEnd}
            style={({ pressed }) => [styles.popoverItem, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="flag-outline" size={18} color="#0F172A" />
            <Text style={styles.popoverLabel}>End challenge</Text>
          </Pressable>
          <Pressable
            onPress={onDelete}
            style={({ pressed }) => [styles.popoverItem, styles.popoverItemLast, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="trash-outline" size={18} color="#DC2626" />
            <Text style={[styles.popoverLabel, { color: '#DC2626' }]}>Delete challenge</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
});

/** Hero Summary Section matching Screenshot 3 */
export const ChallengeHeroBlock: React.FC<{
  challenge: HabitChallengeItem;
  linkedHabits: HabitWithStatus[];
  accentColor: AccentColorKey;
  dateRangeLabel: string;
}> = React.memo(({ challenge, linkedHabits, accentColor, dateRangeLabel }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const firstHabit = linkedHabits[0];
  const whoWord = challenge.who === 'Just me' ? 'solo' : 'group';
  const whoBadge = challenge.who === 'Just me' ? 'Solo' : 'Group';
  const habitCount = linkedHabits.length;

  return (
    <View style={styles.heroWrap}>
      <View style={styles.heroTopRow}>
        <BeautifulHabitIcon
          icon={firstHabit?.icon || 'trophy-outline'}
          title={firstHabit?.title || challenge.title}
          size={58}
          filled={false}
        />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={styles.heroTitle}>{challenge.title}</Text>
          <Text style={styles.heroSub}>
            Your {whoWord} challenge · {dateRangeLabel}
          </Text>
        </View>
      </View>

      <View style={styles.pillsRow}>
        <View style={[styles.badgePill, { backgroundColor: accent.tint }]}>
          <Text style={[styles.badgePillTxt, { color: accent.primary }]}>{whoBadge}</Text>
        </View>
        <View style={[styles.badgePill, { backgroundColor: accent.tint }]}>
          <Text style={[styles.badgePillTxt, { color: accent.primary }]}>
            {formatChallengeLength(challenge.lengthDays)}
          </Text>
        </View>
        <View style={[styles.badgePill, { backgroundColor: accent.tint }]}>
          <Text style={[styles.badgePillTxt, { color: accent.primary }]}>
            {habitCount} {habitCount === 1 ? 'habit' : 'habits'}
          </Text>
        </View>
      </View>

      {Boolean(challenge.reason) && <Text style={styles.reasonTxt}>{challenge.reason}</Text>}

      {linkedHabits.length > 0 && (
        <View style={{ marginTop: 2 }}>
          <Text style={styles.ruleHeading}>Exact</Text>
          <Text style={styles.linkedNamesTxt}>
            {linkedHabits.map((h) => h.title).join(' · ')} · a day counts when every one due is done
          </Text>
        </View>
      )}
    </View>
  );
});

/** Day 1 of 21 Progress Card + 3 Metric Tiles */
export const ChallengeProgressCard: React.FC<{
  currentDay: number;
  totalDays: number;
  isOngoing: boolean;
  progressRatio: number;
  endDateLabel: string;
  streakCount: number;
  doneDaysCount: number;
  elapsedDaysCount: number;
  onTrackLabel: string;
  accentColor: AccentColorKey;
}> = React.memo(({
  currentDay,
  totalDays,
  isOngoing,
  progressRatio,
  endDateLabel,
  streakCount,
  doneDaysCount,
  elapsedDaysCount,
  onTrackLabel,
  accentColor,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      <Text style={styles.dayCounter}>
        Day {currentDay}
        {!isOngoing && <Text style={styles.dayTotalSub}> of {totalDays}</Text>}
      </Text>

      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { width: `${Math.round(progressRatio * 100)}%`, backgroundColor: accent.primary },
          ]}
        />
      </View>

      <Text style={styles.endSubTxt}>{endDateLabel}</Text>

      <View style={styles.statsTilesRow}>
        <View style={styles.statTile}>
          <Ionicons name="flame-outline" size={16} color={accent.primary} />
          <Text style={styles.statTileVal}>{streakCount}</Text>
          <Text style={styles.statTileLbl}>Day streak</Text>
        </View>
        <View style={styles.statTile}>
          <Ionicons name="checkmark" size={16} color={accent.primary} />
          <Text style={styles.statTileVal}>{doneDaysCount}/{elapsedDaysCount}</Text>
          <Text style={styles.statTileLbl}>Days done</Text>
        </View>
        <View style={styles.statTile}>
          <Ionicons name="stats-chart-outline" size={16} color={accent.primary} />
          <Text style={styles.statTileVal}>{onTrackLabel}</Text>
          <Text style={styles.statTileLbl}>On track</Text>
        </View>
      </View>
    </View>
  );
});

/** 7-Column Multi-Day Calendar Card ("Your 21 days") */
export const ChallengeDaysCalendarCard: React.FC<{
  titleLabel: string;
  doneCount: number;
  elapsedCount: number;
  cells: ChallengeCalendarCell[];
  accentColor: AccentColorKey;
}> = React.memo(({ titleLabel, doneCount, elapsedCount, cells, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const weekLetters = cells.slice(0, 7).map((c) => c.weekdayLetter);
  const rows: ChallengeCalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }

  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{titleLabel}</Text>
        <Text style={styles.sectionRightMuted}>
          {doneCount} of {elapsedCount} done
        </Text>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.weekHeadRow}>
          {weekLetters.map((letter, idx) => (
            <Text key={idx} style={styles.weekColLetter}>
              {letter}
            </Text>
          ))}
        </View>

        {rows.map((row, rIdx) => (
          <View key={rIdx} style={styles.calRow}>
            {Array.from({ length: 7 }).map((_, cIdx) => {
              const cell = row[cIdx];
              if (!cell) return <View key={cIdx} style={styles.calCellSpacer} />;
              const isToday = cell.status === 'today';
              const isDone = cell.status === 'done';
              const isMissed = cell.status === 'missed';
              return (
                <View
                  key={cell.dayIndex}
                  style={[
                    styles.calCell,
                    isToday && { borderColor: accent.primary, borderWidth: 1.6, backgroundColor: '#FFFFFF' },
                    isDone && { backgroundColor: accent.primary },
                    isMissed && { borderColor: '#FCA5A5', borderWidth: 1.2, backgroundColor: '#FFF1F2' },
                  ]}
                >
                  <Text
                    style={[
                      styles.calDayNum,
                      isToday && { color: accent.primary, fontWeight: '700' },
                      isDone && { color: '#FFFFFF', fontWeight: '700' },
                      isMissed && { color: '#DC2626' },
                    ]}
                  >
                    {cell.dayIndex}
                  </Text>
                  {isToday && (
                    <Text style={[styles.todayTag, { color: accent.primary }]}>Today</Text>
                  )}
                  {isDone && (
                    <Ionicons name="checkmark" size={11} color="#FFFFFF" style={styles.cellGlyph} />
                  )}
                  {isMissed && (
                    <Ionicons name="close" size={11} color="#DC2626" style={styles.cellGlyph} />
                  )}
                </View>
              );
            })}
          </View>
        ))}

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: accent.primary }]} />
            <Text style={styles.legendTxt}>Done</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { borderWidth: 1.4, borderColor: '#DC2626' }]} />
            <Text style={styles.legendTxt}>Missed</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { borderWidth: 1.4, borderColor: '#94A3B8' }]} />
            <Text style={styles.legendTxt}>Day off</Text>
          </View>
        </View>
      </View>
    </View>
  );
});

/** Linked Habits Checklist with Trophy Pill + Bring Someone Along Card */
export const ChallengeLinkedHabitsSection: React.FC<{
  linkedHabits: HabitWithStatus[];
  accentColor: AccentColorKey;
  onToggleHabit: (id: string) => void;
  onOpenHabit: (id: string) => void;
  onAddHabitPress: () => void;
  onShareInvite: () => void;
}> = React.memo(({ linkedHabits, accentColor, onToggleHabit, onOpenHabit, onAddHabitPress, onShareInvite }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Your habits</Text>
        <Pressable onPress={onAddHabitPress} hitSlop={8}>
          <Text style={[styles.addHabitLink, { color: accent.primary }]}>+ Add a habit</Text>
        </Pressable>
      </View>

      {linkedHabits.map((h) => {
        const pct = h.isCompleted
          ? 100
          : Math.round((h.currentValue / Math.max(h.targetCount, 1)) * 100);
        return (
          <Pressable key={h.id} onPress={() => onOpenHabit(h.id)} style={styles.habitCard}>
            <CardPatternBackdrop />
            <BeautifulHabitIcon icon={h.icon} title={h.title} size={46} filled />
            <View style={{ flex: 1, marginHorizontal: 12 }}>
              <View style={styles.habitTitleRow}>
                <Text style={styles.habitTitle} numberOfLines={1}>
                  {h.title}
                </Text>
                <View style={[styles.trophyMini, { backgroundColor: accent.tint }]}>
                  <Ionicons name="trophy-outline" size={11} color={accent.primary} />
                </View>
              </View>
              <Text style={styles.habitMeta} numberOfLines={1}>
                ⚡ {h.currentStreak > 0 ? `${h.currentStreak}d st...` : 'No s...'}  |  ◎ {pct}%  |  ↻ Ever...
              </Text>
            </View>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onToggleHabit(h.id);
              }}
              hitSlop={8}
              style={({ pressed }) => [
                styles.checkBtn,
                h.isCompleted && { backgroundColor: accent.primary },
                pressed && { transform: [{ scale: 0.92 }] },
              ]}
            >
              {h.isCompleted && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
            </Pressable>
          </Pressable>
        );
      })}

      <Pressable
        onPress={onShareInvite}
        style={({ pressed }) => [styles.inviteCard, pressed && { opacity: 0.78 }]}
      >
        <CardPatternBackdrop />
        <View style={styles.inviteIconBox}>
          <Ionicons name="person-add-outline" size={19} color="#1E293B" />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.inviteTitle}>Bring someone along</Text>
          <Text style={styles.inviteSub}>
            Share the invite code. When someone joins, it becomes a group challenge.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color="#64748B" />
      </Pressable>
    </View>
  );
});

/** Inline Add-Habit Multi-Select Sheet matching Screenshot 3 */
export const ChallengeAddHabitSheet: React.FC<{
  visible: boolean;
  allHabits: HabitWithStatus[];
  selectedIds: string[];
  accentColor: AccentColorKey;
  onAddSelected: (ids: string[]) => void;
  onClose: () => void;
}> = React.memo(({ visible, allHabits, selectedIds, accentColor, onAddSelected, onClose }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const [pickedIds, setPickedIds] = useState<string[]>([]);

  useEffect(() => {
    if (visible) setPickedIds([]);
  }, [visible]);

  if (!visible) return null;

  const available = allHabits.filter((h) => !selectedIds.includes(h.id));
  const togglePick = (id: string) => {
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHead}>
            <View style={styles.sheetPlusSq}>
              <CardPatternBackdrop />
              <Ionicons name="add" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>Add a habit</Text>
              <Text style={styles.modalSub}>Counts from today onward</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
            {available.length === 0 ? (
              <Text style={styles.allLinkedTxt}>All your active habits are already in this challenge.</Text>
            ) : (
              available.map((h) => {
                const selected = pickedIds.includes(h.id);
                return (
                  <Pressable key={h.id} onPress={() => togglePick(h.id)} style={styles.pickRow}>
                    <BeautifulHabitIcon icon={h.icon} title={h.title} size={40} filled={false} />
                    <Text style={styles.pickTitle} numberOfLines={1}>{h.title}</Text>
                    <View
                      style={[
                        styles.pickCircle,
                        selected && { backgroundColor: accent.primary, borderColor: accent.primary },
                      ]}
                    >
                      {selected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                    </View>
                  </Pressable>
                );
              })
            )}
          </ScrollView>

          <Pressable
            disabled={pickedIds.length === 0}
            onPress={() => onAddSelected(pickedIds)}
            style={[
              styles.doneBtn,
              { backgroundColor: pickedIds.length > 0 ? accent.primary : '#E2E8F0' },
            ]}
          >
            <Text style={[styles.doneBtnTxt, pickedIds.length === 0 && { color: '#94A3B8' }]}>
              Add to challenge
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#F8F9FC',
    paddingBottom: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#ECEFF6',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconHit: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 19, fontWeight: '600', color: '#0F172A' },
  popoverOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.08)' },
  popoverCard: {
    position: 'absolute',
    right: 16,
    width: 210,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 8,
  },
  popoverItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
  popoverItemLast: { marginTop: 2 },
  popoverLabel: { fontSize: 15, fontWeight: '500', color: '#0F172A' },
  heroWrap: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 12 },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  heroTitle: { fontSize: 20, fontWeight: '700', color: '#0F172A' },
  heroSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  badgePill: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 10 },
  badgePillTxt: { fontSize: 12.5, fontWeight: '600' },
  reasonTxt: { fontSize: 14.5, color: '#0F172A', marginBottom: 8 },
  ruleHeading: { fontSize: 14.5, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  linkedNamesTxt: { fontSize: 13.5, color: '#64748B', lineHeight: 19 },
  cellGlyph: { marginTop: 1 },
  sheetPlusSq: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 12,
  },
  allLinkedTxt: { fontSize: 14, color: '#64748B', textAlign: 'center', paddingVertical: 24 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 6,
    overflow: 'hidden',
  },
  dayCounter: { fontSize: 30, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  dayTotalSub: { fontSize: 15.5, fontWeight: '500', color: '#64748B' },
  barTrack: { height: 7, borderRadius: 3.5, backgroundColor: '#E5E7EB', overflow: 'hidden', marginBottom: 10 },
  barFill: { height: 7, borderRadius: 3.5 },
  endSubTxt: { fontSize: 13, color: '#64748B', marginBottom: 14 },
  statsTilesRow: { flexDirection: 'row', gap: 10 },
  statTile: {
    flex: 1,
    backgroundColor: '#F3F4F8',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  statTileVal: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  statTileLbl: { fontSize: 11.5, color: '#64748B' },
  sectionBlock: { marginTop: 22, paddingHorizontal: 16 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  sectionRightMuted: { fontSize: 13, color: '#64748B' },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 14,
  },
  weekHeadRow: { flexDirection: 'row', marginBottom: 8 },
  weekColLetter: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: '#64748B' },
  calRow: { flexDirection: 'row', gap: 6, marginBottom: 6 },
  calCellSpacer: { flex: 1, height: 42 },
  calCell: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EFEFF4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  calDayNum: { fontSize: 13.5, fontWeight: '500', color: '#334155' },
  todayTag: { fontSize: 9, fontWeight: '700', marginTop: -1 },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: 4.5 },
  legendTxt: { fontSize: 12, color: '#64748B' },
  addHabitLink: { fontSize: 13.5, fontWeight: '600' },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 10,
    overflow: 'hidden',
  },
  habitTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  habitTitle: { fontSize: 15.5, fontWeight: '700', color: '#0F172A', flexShrink: 1 },
  trophyMini: { width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  habitMeta: { fontSize: 12.5, color: '#64748B', marginTop: 4 },
  checkBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inviteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 14,
    marginTop: 8,
    overflow: 'hidden',
  },
  inviteIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inviteTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  inviteSub: { fontSize: 12.5, color: '#64748B', marginTop: 2, lineHeight: 17 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.42)' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 12 },
  modalHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  modalSub: { fontSize: 13, color: '#64748B' },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#F3F5FA' },
  pickTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: '#0F172A' },
  pickCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#CBD5E1', justifyContent: 'center', alignItems: 'center' },
  doneBtn: { height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  doneBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
});
