import React, { useEffect } from 'react';
import {
  APP_INFO } from '../../constants/appConfig';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  Dimensions,
  useWindowDimensions,
} from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useKeyboardHeight } from '../../features/settings/hooks/useKeyboardHeight';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  HabitChallengeItem,
} from '../../features/settings/stores/settingsStore';
import { ChallengesSheetType } from '../../features/settings/hooks/useChallengesScreen';
import {
  CHALLENGE_LENGTH_OPTIONS,
  formatChallengeLength,
} from '../../features/settings/constants/accountFeatureOptions';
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

export const ChallengesTopActionsBar: React.FC<{
  accentColor: AccentColorKey;
  onJoin: () => void;
  onCreate: () => void;
}> = React.memo(({ accentColor, onJoin, onCreate }) => {
  const accent = ACCENT_PALETTES[accentColor];
  return (
    <View style={styles.topActionRow}>
      <Pressable
        onPress={onJoin}
        style={({ pressed }) => [styles.topSecondaryBtn, pressed && { opacity: 0.78 }]}
      >
        <Text style={styles.topSecondaryTxt}>Join with code</Text>
      </Pressable>
      <Pressable
        onPress={onCreate}
        style={({ pressed }) => [
          styles.topPrimaryBtn,
          { backgroundColor: accent.primary },
          pressed && { opacity: 0.9 },
        ]}
      >
        <Text style={styles.topPrimaryTxt}>New challenge</Text>
      </Pressable>
    </View>
  );
});

export const ChallengeCard: React.FC<{
  challenge: HabitChallengeItem;
  habits: HabitWithStatus[];
  onPress: (id: string) => void;
}> = React.memo(({ challenge, habits, onPress }) => {
  const firstHabit = habits.find((h) => challenge.habitIds.includes(h.id)) ?? habits[0];
  const whoLabel = challenge.who === 'Just me' ? 'Solo' : 'Group';
  const lengthPrefix =
    challenge.lengthDays === 0
      ? 'Ongoing'
      : `${Math.max(0, challenge.lengthDays - challenge.completedDays)} days left`;
  const habitCount = Math.max(challenge.habitIds.length, 1);

  return (
    <Pressable
      onPress={() => onPress(challenge.id)}
      style={({ pressed }) => [styles.challengeRowCard, pressed && { opacity: 0.78 }]}
    >
      <CardPatternBackdrop />
      <BeautifulHabitIcon
        icon={firstHabit?.icon || 'trophy-outline'}
        title={firstHabit?.title || challenge.title}
        size={44}
        filled={false}
      />
      <View style={{ flex: 1, marginLeft: 13 }}>
        <Text style={styles.chalTitle} numberOfLines={1}>
          {challenge.title}
        </Text>
        <Text style={styles.chalMeta} numberOfLines={1}>
          {lengthPrefix} · {whoLabel} · {habitCount} {habitCount === 1 ? 'habit' : 'habits'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#64748B" />
    </Pressable>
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
  onOpenLengthSelector: () => void;
  onSelectLength: (days: number) => void;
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
  onOpenLengthSelector,
  onSelectLength,
  onToggleHabit,
  onReturnToCreate,
  onCreateChallenge,
  onChangeJoinCode,
  onJoinChallenge,
  onClose,
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const keyboardHeight = useKeyboardHeight(Boolean(activeSheet));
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
      <View style={[styles.modalRoot, { paddingBottom: keyboardHeight }]}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View
          style={[
            styles.sheet,
            { maxHeight: Math.max(260, windowHeight - keyboardHeight - 40) },
            animStyle,
          ]}
        >
          <View style={styles.handle} />

          {activeSheet === 'create' && (
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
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
                  onPress={onOpenLengthSelector}
                  style={({ pressed }) => [styles.optionRow, styles.optionRowLast, pressed && { opacity: 0.72 }]}
                >
                  <View style={styles.optionLeft}>
                    <View style={styles.optIconSquircle}>
                      <Ionicons name="calendar-outline" size={18} color="#1E293B" />
                    </View>
                    <Text style={styles.optLabel}>Length</Text>
                  </View>
                  <View style={styles.optRight}>
                    <Text style={styles.optVal}>{formatChallengeLength(draftLengthDays)}</Text>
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
            </ScrollView>
          )}

          {activeSheet === 'length' && (
            <>
              <View style={styles.sheetHeaderRow}>
                <View style={styles.sheetHeaderIcon}>
                  <Ionicons name="calendar-outline" size={20} color="#0F172A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>Length</Text>
                  <Text style={styles.sheetSub}>How long it runs</Text>
                </View>
                <Pressable onPress={onReturnToCreate} hitSlop={10}>
                  <Ionicons name="close" size={22} color="#475569" />
                </Pressable>
              </View>

              <View style={styles.lengthCard}>
                <CardPatternBackdrop />
                {CHALLENGE_LENGTH_OPTIONS.map((opt, idx) => {
                  const selected = draftLengthDays === opt.days;
                  const isLast = idx === CHALLENGE_LENGTH_OPTIONS.length - 1;
                  return (
                    <Pressable
                      key={opt.days}
                      onPress={() => onSelectLength(opt.days)}
                      style={({ pressed }) => [
                        styles.lengthOptionRow,
                        isLast && styles.lengthOptionLast,
                        pressed && { opacity: 0.7 },
                      ]}
                    >
                      <Text style={styles.lengthOptionText}>{opt.label}</Text>
                      {selected && (
                        <View style={[styles.lengthCheckCircle, { backgroundColor: accent.primary }]}>
                          <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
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
                placeholder={`${APP_INFO.invitePrefix}K7Q2XM`}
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
      </View>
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
  challengeRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  chalTitle: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  chalMeta: { fontSize: 13, color: '#64748B', marginTop: 2 },
  lengthCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    paddingHorizontal: 16,
    overflow: 'hidden',
    marginBottom: 8,
  },
  lengthOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  lengthOptionLast: { borderBottomWidth: 0 },
  lengthOptionText: { fontSize: 15.5, fontWeight: '500', color: '#0F172A' },
  lengthCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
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
  topActionRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginTop: 14, marginBottom: 8 },
  topSecondaryBtn: { flex: 1, height: 48, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E8F0', justifyContent: 'center', alignItems: 'center' },
  topSecondaryTxt: { fontSize: 14.5, fontWeight: '600', color: '#0F172A' },
  topPrimaryBtn: { flex: 1, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  topPrimaryTxt: { fontSize: 14.5, fontWeight: '600', color: '#FFFFFF' },
});
