import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  HabitChallengeItem,
} from '../../features/settings/stores/settingsStore';
import { ChallengesSheetType } from '../../features/settings/hooks/useChallengesScreen';
import { HabitWithStatus } from '../../types/habit';
import { BeautifulHabitIcon } from '../home/BeautifulHabitIcon';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * 0.86);

/** Empty state artwork + copy matching Reference My Challenges Screenshot */
export const ChallengesEmptyState: React.FC<{
  accentColor: AccentColorKey;
  onNewChallenge: () => void;
  onJoinWithCode: () => void;
}> = React.memo(({ accentColor, onNewChallenge, onJoinWithCode }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyIconBox}>
        <Ionicons name="people-outline" size={26} color="#1E293B" />
      </View>

      <Text style={styles.emptyTitle}>No challenges yet</Text>
      <Text style={styles.emptySub}>
        Commit to one or more habits for a set number of days — like waking up early for 21 days — on your own, or together with family or friends, like praying all five salah every day. Start one, or join with a code you got.
      </Text>

      <Pressable
        onPress={onNewChallenge}
        style={({ pressed }) => [
          styles.primaryBtn,
          { backgroundColor: accent.primary },
          pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 },
        ]}
      >
        <Text style={styles.primaryBtnTxt}>New challenge</Text>
      </Pressable>

      <Pressable
        onPress={onJoinWithCode}
        style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.8 }]}
      >
        <Text style={styles.secondaryBtnTxt}>Join with code</Text>
      </Pressable>
    </View>
  );
});

export const ChallengeCard: React.FC<{
  challenge: HabitChallengeItem;
  accentColor: AccentColorKey;
  onLogDay: (id: string) => void;
  onDelete: (id: string) => void;
}> = React.memo(({ challenge, accentColor, onLogDay, onDelete }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const pct = Math.min(
    100,
    Math.round((challenge.completedDays / Math.max(challenge.lengthDays, 1)) * 100)
  );

  return (
    <View style={styles.challengeCard}>
      <CardPatternBackdrop />

      <View style={styles.chalHeader}>
        <View style={[styles.chalIcon, { backgroundColor: accent.tint }]}>
          <Ionicons name="trophy-outline" size={20} color={accent.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.chalTitle}>{challenge.title}</Text>
          <Text style={styles.chalMeta}>
            {challenge.who} · {challenge.habitIds.length || 1} {challenge.habitIds.length === 1 ? 'habit' : 'habits'}
          </Text>
        </View>
        <Pressable onPress={() => onDelete(challenge.id)} hitSlop={10}>
          <Ionicons name="trash-outline" size={17} color="#94A3B8" />
        </Pressable>
      </View>

      {Boolean(challenge.reason) && (
        <Text style={styles.chalReason} numberOfLines={2}>
          “{challenge.reason}”
        </Text>
      )}

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: accent.primary }]} />
      </View>

      <View style={styles.chalFooter}>
        <View style={styles.codeBadge}>
          <Text style={styles.codeBadgeTxt}>{challenge.inviteCode}</Text>
        </View>

        <Text style={styles.dayProgressTxt}>
          Day {challenge.completedDays} / {challenge.lengthDays}
        </Text>

        <Pressable
          onPress={() => onLogDay(challenge.id)}
          style={({ pressed }) => [
            styles.logDayBtn,
            { backgroundColor: accent.tint },
            pressed && { opacity: 0.72 },
          ]}
        >
          <Text style={[styles.logDayTxt, { color: accent.primary }]}>+1 Day</Text>
        </Pressable>
      </View>
    </View>
  );
});

export const ChallengesActionSheets: React.FC<{
  activeSheet: ChallengesSheetType;
  accentColor: AccentColorKey;
  habits: HabitWithStatus[];
  draftTitle: string;
  draftReason: string;
  draftWho: 'Just me' | 'Friends & Family';
  draftHabitIds: string[];
  draftLengthDays: number;
  joinCodeInput: string;
  joinError: string;
  onChangeTitle: (v: string) => void;
  onChangeReason: (v: string) => void;
  onCycleAudience: () => void;
  onOpenHabitSelector: () => void;
  onCycleLength: () => void;
  onToggleHabit: (id: string) => void;
  onReturnToCreate: () => void;
  onCreateChallenge: () => void;
  onChangeJoinCode: (v: string) => void;
  onJoinChallenge: () => void;
  onClose: () => void;
}> = React.memo(({
  activeSheet,
  accentColor,
  habits,
  draftTitle,
  draftReason,
  draftWho,
  draftHabitIds,
  draftLengthDays,
  joinCodeInput,
  joinError,
  onChangeTitle,
  onChangeReason,
  onCycleAudience,
  onOpenHabitSelector,
  onCycleLength,
  onToggleHabit,
  onReturnToCreate,
  onCreateChallenge,
  onChangeJoinCode,
  onJoinChallenge,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(64);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (activeSheet) {
      sheetY.value = 64;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 320, mass: 0.72 });
      sheetOpacity.value = withTiming(1, { duration: 150 });
    }
  }, [activeSheet, sheetY, sheetOpacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!activeSheet) return null;

  const canDoneHabits = draftHabitIds.length > 0;
  const canJoin = joinCodeInput.trim().length >= 4;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View style={[styles.sheet, animStyle]}>
          <View style={styles.handle} />

          {activeSheet === 'create' && (
            <>
              <View style={styles.sheetHeaderRow}>
                <View style={styles.sheetHeaderIcon}>
                  <Ionicons name="trophy-outline" size={20} color="#0F172A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>Start a challenge</Text>
                  <Text style={styles.sheetSub}>A personal commitment</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={10}>
                  <Ionicons name="close" size={22} color="#475569" />
                </Pressable>
              </View>

              <TextInput
                style={styles.inputBox}
                value={draftTitle}
                onChangeText={onChangeTitle}
                placeholder="Challenge name, e.g. 21-day early riser"
                placeholderTextColor="#64748B"
              />

              <TextInput
                style={[styles.inputBox, styles.multilineInput]}
                value={draftReason}
                onChangeText={onChangeReason}
                placeholder="Why are you doing it? (optional)"
                placeholderTextColor="#64748B"
                multiline
                textAlignVertical="top"
              />

              <View style={styles.optionsCard}>
                <Pressable
                  onPress={onCycleAudience}
                  style={({ pressed }) => [styles.optionRow, pressed && { opacity: 0.72 }]}
                >
                  <View style={styles.optionLeft}>
                    <View style={styles.optIconSquircle}>
                      <Ionicons name="person-outline" size={18} color="#1E293B" />
                    </View>
                    <Text style={styles.optLabel}>Who</Text>
                  </View>
                  <View style={styles.optRight}>
                    <Text style={styles.optVal}>{draftWho}</Text>
                    <Ionicons name="chevron-forward" size={15} color="#64748B" />
                  </View>
                </Pressable>

                <Pressable
                  onPress={onOpenHabitSelector}
                  style={({ pressed }) => [styles.optionRow, pressed && { opacity: 0.72 }]}
                >
                  <View style={styles.optionLeft}>
                    <View style={styles.optIconSquircle}>
                      <Ionicons name="list-outline" size={18} color="#1E293B" />
                    </View>
                    <Text style={styles.optLabel}>Habit</Text>
                  </View>
                  <View style={styles.optRight}>
                    <Text style={styles.optVal}>
                      {draftHabitIds.length > 0 ? `${draftHabitIds.length} selected` : 'Select'}
                    </Text>
                    <Ionicons name="chevron-forward" size={15} color="#64748B" />
                  </View>
                </Pressable>

                <Pressable
                  onPress={onCycleLength}
                  style={({ pressed }) => [styles.optionRow, styles.optionRowLast, pressed && { opacity: 0.72 }]}
                >
                  <View style={styles.optionLeft}>
                    <View style={styles.optIconSquircle}>
                      <Ionicons name="calendar-outline" size={18} color="#1E293B" />
                    </View>
                    <Text style={styles.optLabel}>Length</Text>
                  </View>
                  <View style={styles.optRight}>
                    <Text style={styles.optVal}>{draftLengthDays} days</Text>
                    <Ionicons name="chevron-forward" size={15} color="#64748B" />
                  </View>
                </Pressable>
              </View>

              <Pressable
                onPress={onCreateChallenge}
                style={({ pressed }) => [
                  styles.sheetCtaBtn,
                  { backgroundColor: accent.primary },
                  pressed && { opacity: 0.9 },
                ]}
              >
                <Text style={styles.sheetCtaTxt}>Start challenge</Text>
              </Pressable>
            </>
          )}

          {activeSheet === 'selectHabits' && (
            <>
              <View style={styles.sheetHeaderRow}>
                <View style={styles.sheetHeaderIcon}>
                  <Ionicons name="list-outline" size={20} color="#0F172A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>Select habits</Text>
                  <Text style={styles.sheetSub}>Up to 5 habits</Text>
                </View>
                <Pressable onPress={onReturnToCreate} hitSlop={10}>
                  <Ionicons name="close" size={22} color="#475569" />
                </Pressable>
              </View>

              <ScrollView style={{ maxHeight: MAX_SHEET_HEIGHT - 210 }} showsVerticalScrollIndicator={false}>
                {habits.map((h) => {
                  const selected = draftHabitIds.includes(h.id);
                  return (
                    <Pressable
                      key={h.id}
                      onPress={() => onToggleHabit(h.id)}
                      style={({ pressed }) => [styles.habitPickRow, pressed && { opacity: 0.78 }]}
                    >
                      <BeautifulHabitIcon icon={h.icon} title={h.title} size={38} filled={false} />
                      <Text style={styles.habitPickName} numberOfLines={1}>{h.title}</Text>
                      <View
                        style={[
                          styles.radioCircle,
                          selected && { backgroundColor: accent.primary, borderColor: accent.primary },
                        ]}
                      >
                        {selected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Pressable
                disabled={!canDoneHabits}
                onPress={onReturnToCreate}
                style={[
                  styles.sheetCtaBtn,
                  { backgroundColor: canDoneHabits ? accent.primary : '#E5E7EB' },
                ]}
              >
                <Text style={[styles.sheetCtaTxt, !canDoneHabits && { color: '#64748B' }]}>
                  Done
                </Text>
              </Pressable>
            </>
          )}

          {activeSheet === 'join' && (
            <>
              <View style={styles.sheetHeaderRow}>
                <View style={styles.sheetHeaderIcon}>
                  <Ionicons name="people-outline" size={20} color="#0F172A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>Join a challenge</Text>
                  <Text style={styles.sheetSub}>Enter invite code</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={10}>
                  <Ionicons name="close" size={22} color="#475569" />
                </Pressable>
              </View>

              <TextInput
                style={[styles.codeInput, { borderColor: accent.primary }]}
                value={joinCodeInput}
                onChangeText={onChangeJoinCode}
                placeholder="RNR-K7Q2XM"
                placeholderTextColor="#64748B"
                autoCapitalize="characters"
                autoCorrect={false}
                autoFocus
              />
              {Boolean(joinError) && <Text style={styles.errorText}>{joinError}</Text>}

              <Pressable
                onPress={onJoinChallenge}
                style={[
                  styles.sheetCtaBtn,
                  { backgroundColor: canJoin ? accent.primary : '#E5E7EB' },
                ]}
              >
                <Text style={[styles.sheetCtaTxt, !canJoin && { color: '#64748B' }]}>
                  Find challenge
                </Text>
              </Pressable>
            </>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 10 },
  emptySub: { fontSize: 13.5, color: '#64748B', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  primaryBtn: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
  secondaryBtn: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E8F0',
  },
  secondaryBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  challengeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 15,
    marginHorizontal: 16,
    marginTop: 14,
    overflow: 'hidden',
  },
  chalHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  chalIcon: { width: 42, height: 42, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  chalTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  chalMeta: { fontSize: 12.5, color: '#64748B', marginTop: 1 },
  chalReason: { fontSize: 13, color: '#475569', fontStyle: 'italic', marginBottom: 10 },
  progressTrack: { height: 7, borderRadius: 3.5, backgroundColor: '#EEF0F5', overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: 7, borderRadius: 3.5 },
  chalFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  codeBadge: { backgroundColor: '#F3F4F8', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  codeBadgeTxt: { fontSize: 12, fontWeight: '700', color: '#334155', letterSpacing: 0.6 },
  dayProgressTxt: { fontSize: 13, fontWeight: '600', color: '#475569' },
  logDayBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  logDayTxt: { fontSize: 12.5, fontWeight: '700' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.42)' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
    maxHeight: MAX_SHEET_HEIGHT,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 14 },
  sheetHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  sheetHeaderIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 1 },
  inputBox: {
    backgroundColor: '#F3F4F8',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14.5,
    color: '#0F172A',
    marginBottom: 10,
  },
  multilineInput: {
    height: 82,
    paddingTop: 12,
  },
  optionsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    paddingHorizontal: 14,
    marginTop: 4,
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  optionRowLast: { borderBottomWidth: 0 },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optIconSquircle: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optLabel: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  optRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  optVal: { fontSize: 14, color: '#475569' },
  sheetCtaBtn: {
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetCtaTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
  habitPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 12,
    marginBottom: 10,
  },
  habitPickIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitPickName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#0F172A' },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  codeInput: {
    backgroundColor: '#F3F4F8',
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    height: 54,
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    letterSpacing: 1.4,
    marginBottom: 12,
  },
  errorText: { fontSize: 12.5, color: '#DC2626', marginBottom: 10 },
});
