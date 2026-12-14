import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable, Switch, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { format, isSameDay, startOfDay } from 'date-fns';
import { Text } from '../common/ThemedText';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import { FrequencyType } from '../../types/habit';
import {
  formatMinutesCompact,
  formatReminderClock,
  HabitMeasureType,
  HabitReminderConfig,
  REVIEW_COLOR_SWATCHES,
  REVIEW_QUICK_ICONS,
  WizardCategoryOption,
} from '../../features/habits/constants/habitCreationData';
import { SectionEyebrow } from './CreateHabitHeader';

/* -------------------------------------------------------------------------- */
/* Step 3: Set a Schedule (Screenshot 1)                                      */
/* -------------------------------------------------------------------------- */

interface ScheduleProps {
  frequencyType: FrequencyType;
  frequencyDays: number[];
  remindersEnabled: boolean;
  reminders: HabitReminderConfig[];
  startDate: Date;
  endDateEnabled: boolean;
  endDate: Date | null;
  accentPrimary: string;
  accentTint: string;
  onOpenFreqModal: () => void;
  onToggleReminders: (v: boolean) => void;
  onCreateNewReminder: () => void;
  onEditReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onOpenStartDate: () => void;
  onToggleEndDate: (v: boolean) => void;
  onOpenEndDate: () => void;
}

export const CreateHabitScheduleStep: React.FC<ScheduleProps> = React.memo(
  ({
    frequencyType,
    frequencyDays,
    remindersEnabled,
    reminders,
    startDate,
    endDateEnabled,
    endDate,
    accentPrimary,
    accentTint,
    onOpenFreqModal,
    onToggleReminders,
    onCreateNewReminder,
    onEditReminder,
    onDeleteReminder,
    onOpenStartDate,
    onToggleEndDate,
    onOpenEndDate,
  }) => {
    const freqTitle =
      frequencyType === 'every_day'
        ? 'Every day'
        : frequencyType === 'weekdays'
          ? 'Weekdays'
          : frequencyType === 'weekends'
            ? 'Weekends'
            : 'Custom days';
    const freqSub =
      frequencyType === 'every_day'
        ? 'Repeat 7 days a week'
        : frequencyType === 'weekdays'
          ? 'Repeat Monday to Friday'
          : frequencyType === 'weekends'
            ? 'Saturday & Sunday'
            : `Repeat ${frequencyDays.length} days a week`;

    const today = startOfDay(new Date());
    const startLabel = isSameDay(startDate, today) ? 'Today' : format(startDate, 'MMM d, yyyy');

    return (
      <View style={styles.wrap}>
        <SectionEyebrow num="01" label="FREQUENCY" />

        <View style={[styles.freqBannerCard, { backgroundColor: accentTint, borderColor: `${accentPrimary}26` }]}>
          <View style={[styles.iconTileSquare, { backgroundColor: `${accentPrimary}20` }]}>
            <Ionicons name="calendar-outline" size={20} color={accentPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardMainTitle}>{freqTitle}</Text>
            <Text style={styles.cardSub}>{freqSub}</Text>
          </View>
          <Pressable
            onPress={onOpenFreqModal}
            style={[styles.changeBtn, { backgroundColor: `${accentPrimary}1F` }]}
          >
            <Text style={[styles.changeBtnTxt, { color: accentPrimary }]}>Change</Text>
          </Pressable>
        </View>

        <View style={styles.secGap}>
          <SectionEyebrow num="02" label="REMINDER" />
        </View>

        <View style={styles.reminderShell}>
          <View style={styles.reminderHeaderRow}>
            <View style={styles.iconTileLight}>
              <CardPatternBackdrop />
              <Ionicons name="alarm-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardMainTitle}>Times & reminders</Text>
              <Text style={styles.cardSub}>
                {remindersEnabled
                  ? `${reminders.length} ${reminders.length === 1 ? 'time' : 'times'} set`
                  : 'Off for this habit'}
              </Text>
            </View>
            <Switch
              value={remindersEnabled}
              onValueChange={onToggleReminders}
              trackColor={{ false: '#CBD5E1', true: accentPrimary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {remindersEnabled && (
            <>
              <View style={styles.customRemTopRow}>
                <Text style={styles.customRemLabel}>{`Custom Reminders (${reminders.length})`}</Text>
                <Pressable onPress={onCreateNewReminder} style={styles.createNewBtn} hitSlop={8}>
                  <Text style={styles.createNewTxt}>Create new</Text>
                  <Ionicons name="notifications-outline" size={16} color="#475569" />
                </Pressable>
              </View>

              <View style={styles.remList}>
                {reminders.map((rem) => {
                  const startStr = formatReminderClock(rem.startHour12, rem.startMinute, rem.startAmPm);
                  const endStr = formatReminderClock(rem.endHour12, rem.endMinute, rem.endAmPm);
                  const rangeLabel = rem.durationMinutes > 0 ? `${startStr} – ${endStr}` : startStr;
                  const durStr = rem.durationMinutes > 0 ? `${rem.durationMinutes} min` : 'At cue';
                  const alertLabel =
                    rem.alert === 'notification'
                      ? 'Notification'
                      : rem.alert === 'alarm'
                        ? 'Alarm'
                        : rem.alert === 'silent'
                          ? 'Silent'
                          : 'No alert';

                  return (
                    <Pressable
                      key={rem.id}
                      onPress={() => onEditReminder(rem.id)}
                      style={styles.remRowCard}
                    >
                      <CardPatternBackdrop />
                      <View style={styles.remBellCircle}>
                        <Ionicons name="notifications-outline" size={17} color="#0F172A" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.remTimeTitle}>{rangeLabel}</Text>
                        <Text style={styles.remMetaSub} numberOfLines={1}>
                          {`${rem.contextLabel || 'Scheduled'} · ${durStr} · ${alertLabel}`}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => onDeleteReminder(rem.id)}
                        hitSlop={8}
                        style={styles.trashSquare}
                      >
                        <Ionicons name="trash-outline" size={17} color="#EF4444" />
                      </Pressable>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </View>

        <View style={styles.secGap}>
          <SectionEyebrow num="03" label="START DATE" />
        </View>

        <Pressable onPress={onOpenStartDate} style={styles.actionRowCard}>
          <View style={styles.iconTileLight}>
            <CardPatternBackdrop />
            <Ionicons name="calendar-clear-outline" size={20} color="#0F172A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardMainTitle}>{startLabel}</Text>
            <Text style={styles.cardSub}>Starts</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </Pressable>

        <View style={styles.secGap}>
          <View style={styles.optionalRow}>
            <SectionEyebrow num="04" label="DEADLINE" />
            <Text style={styles.optionalTxt}>optional</Text>
          </View>
        </View>

        <Pressable
          onPress={() => (endDateEnabled ? onOpenEndDate() : onToggleEndDate(true))}
          style={styles.actionRowCard}
        >
          <View style={styles.iconTileLight}>
            <CardPatternBackdrop />
            <Ionicons name="flag-outline" size={20} color="#0F172A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardMainTitle}>
              {endDateEnabled && endDate ? format(endDate, 'MMM d, yyyy') : 'Set an end date'}
            </Text>
            <Text style={styles.cardSub} numberOfLines={1}>
              {endDateEnabled && endDate ? 'Tap to change end date' : 'Useful for challenges or short sprints'}
            </Text>
          </View>
          <Switch
            value={endDateEnabled}
            onValueChange={onToggleEndDate}
            trackColor={{ false: '#475569', true: accentPrimary }}
            thumbColor="#FFFFFF"
          />
        </Pressable>
      </View>
    );
  }
);

/* -------------------------------------------------------------------------- */
/* Step 4: Final Touches / Review (Screenshot 7)                              */
/* -------------------------------------------------------------------------- */

interface ReviewProps {
  title: string;
  description: string;
  selectedIcon: string;
  habitColor: string;
  category: WizardCategoryOption | undefined;
  measureType: HabitMeasureType;
  targetValue: number;
  unit: string;
  frequencyType: FrequencyType;
  frequencyDays: number[];
  challengeWho: 'Just me' | 'Friends & Family' | null;
  accentPrimary: string;
  onSelectIcon: (icon: string) => void;
  onOpenMoreIcons: () => void;
  onSelectColor: (hex: string) => void;
  onOpenCustomColor: () => void;
  onToggleChallenge: (v: boolean) => void;
}

export const CreateHabitReviewStep: React.FC<ReviewProps> = React.memo(
  ({
    title,
    description,
    selectedIcon,
    habitColor,
    category,
    measureType,
    targetValue,
    unit,
    frequencyType,
    frequencyDays,
    challengeWho,
    accentPrimary,
    onSelectIcon,
    onOpenMoreIcons,
    onSelectColor,
    onOpenCustomColor,
    onToggleChallenge,
  }) => {
    const { width: windowWidth } = useWindowDimensions();
    const iconTileSize = Math.max(44, Math.floor((windowWidth - 36 - 50) / 6));

    const goalShort =
      measureType === 'duration'
        ? formatMinutesCompact(targetValue)
        : measureType === 'yes_no'
          ? 'mark daily'
          : measureType === 'quit'
            ? 'stay clean'
            : `${targetValue} ${unit}`;

    const freqShort =
      frequencyType === 'every_day'
        ? 'daily'
        : frequencyType === 'weekdays'
          ? 'weekdays'
          : frequencyType === 'weekends'
            ? 'weekends'
            : `${frequencyDays.length}d/wk`;

    return (
      <View style={styles.wrap}>
        {/* Colored Live Preview Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: habitColor }]}>
          <View style={styles.heroCatBadge}>
            <Ionicons name={(category?.icon || 'heart-outline') as any} size={13} color="#FFFFFF" />
            <Text style={styles.heroCatTxt}>{category?.name || 'Health'}</Text>
          </View>

          <View style={styles.heroMiddleRow}>
            <View style={styles.heroIconBox}>
              <Ionicons name={selectedIcon as any} size={24} color="#FFFFFF" style={styles.iconCenter24} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>{title || 'Morning Water'}</Text>
              <Text style={styles.heroMeta} numberOfLines={1}>
                {`◎ ${goalShort}  |  ↻ ${freqShort}  |  ◇ manual`}
              </Text>
            </View>
          </View>

          {!!description && (
            <Text style={styles.heroDesc} numberOfLines={2}>
              {description}
            </Text>
          )}
        </View>

        {/* 01 ICON */}
        <View style={styles.secGap}>
          <SectionEyebrow num="01" label="ICON" />
        </View>

        <View style={styles.iconGrid}>
          {REVIEW_QUICK_ICONS.map((ic) => {
            const active = selectedIcon === ic;
            return (
              <Pressable
                key={ic}
                onPress={() => onSelectIcon(ic)}
                style={[
                  styles.iconCell,
                  { width: iconTileSize, height: iconTileSize },
                  active && {
                    backgroundColor: `${habitColor}24`,
                    borderColor: `${habitColor}66`,
                  },
                ]}
              >
                <Ionicons
                  name={ic as any}
                  size={21}
                  color={active ? habitColor : '#0F172A'}
                  style={styles.iconCenter21}
                />
              </Pressable>
            );
          })}
          <Pressable
            onPress={onOpenMoreIcons}
            style={[styles.iconCell, { width: iconTileSize, height: iconTileSize }]}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color="#0F172A" style={styles.iconCenter21} />
          </Pressable>
        </View>

        {/* 02 COLOR */}
        <View style={styles.secGap}>
          <SectionEyebrow num="02" label="COLOR" />
        </View>

        <View style={styles.swatchRow}>
          {REVIEW_COLOR_SWATCHES.map((hex) => {
            const active = habitColor.toUpperCase() === hex.toUpperCase();
            return (
              <Pressable
                key={hex}
                onPress={() => onSelectColor(hex)}
                style={[styles.swatchDot, { backgroundColor: hex }]}
              >
                {active && <View style={styles.swatchInnerMark} />}
              </Pressable>
            );
          })}

          <Pressable onPress={onOpenCustomColor} style={styles.eyedropperBtn}>
            <CardPatternBackdrop />
            <Ionicons name="color-wand-outline" size={18} color="#0F172A" />
          </Pressable>
        </View>

        {/* GROUP CHALLENGE */}
        <View style={styles.secGap}>
          <View style={styles.optionalRow}>
            <SectionEyebrow num="·" label="GROUP CHALLENGE" />
            <Text style={styles.optionalTxt}>optional</Text>
          </View>
        </View>

        <View style={styles.actionRowCard}>
          <View style={styles.iconTileLight}>
            <CardPatternBackdrop />
            <Ionicons name="trophy-outline" size={20} color="#0F172A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardMainTitle}>
              {challengeWho ? `Challenge · ${challengeWho}` : 'Start a challenge'}
            </Text>
            <Text style={styles.cardSub} numberOfLines={1}>
              {challengeWho
                ? 'Active personal/group goal attached'
                : 'On your own, or with family or friends'}
            </Text>
          </View>
          <Switch
            value={Boolean(challengeWho)}
            onValueChange={onToggleChallenge}
            trackColor={{ false: '#475569', true: accentPrimary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>
    );
  }
);

/* -------------------------------------------------------------------------- */
/* Success Celebration Screen ("Let's do this!", Screenshot 8)                */
/* -------------------------------------------------------------------------- */

const CONFETTI_DOTS = [
  { x: -58, y: -32, color: '#EF4444', size: 6 },
  { x: 56, y: -38, color: '#3B82F6', size: 6 },
  { x: -66, y: 18, color: '#10B981', size: 5 },
  { x: 64, y: 22, color: '#F59E0B', size: 6 },
  { x: -34, y: -62, color: '#8B5CF6', size: 5 },
  { x: 32, y: -64, color: '#EC4899', size: 5 },
  { x: 0, y: 66, color: '#14B8A6', size: 6 },
  { x: -46, y: 52, color: '#F97316', size: 5 },
  { x: 46, y: 54, color: '#6366F1', size: 5 },
];

export const HabitCreatedSuccessView: React.FC<{
  title: string;
  habitColor: string;
  accentSoft: string;
  accentPrimary: string;
  frequencyText: string;
  firstReminderText: string | null;
  startText: string;
  topInset: number;
  bottomInset: number;
  onDismiss: () => void;
}> = React.memo(
  ({
    title,
    habitColor,
    accentSoft,
    accentPrimary,
    frequencyText,
    firstReminderText,
    startText,
    topInset,
    bottomInset,
    onDismiss,
  }) => {
    const scaleSv = useSharedValue(0.4);
    const opacitySv = useSharedValue(0);

    useEffect(() => {
      opacitySv.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
      scaleSv.value = withSpring(1, { damping: 14, stiffness: 220, mass: 0.7 });
    }, [scaleSv, opacitySv]);

    const emblemStyle = useAnimatedStyle(() => ({
      opacity: opacitySv.value,
      transform: [{ scale: scaleSv.value }],
    }));

    const nudgeLine = firstReminderText
      ? ` We'll nudge you at ${firstReminderText}.`
      : '';

    return (
      <View style={[styles.successRoot, { paddingTop: Math.max(topInset, 16) + 8 }]}>
        <View style={styles.successTopBar}>
          <View />
          <Pressable onPress={onDismiss} style={styles.successCloseBtn} hitSlop={10}>
            <Ionicons name="close" size={20} color="#64748B" />
          </Pressable>
        </View>

        <View style={styles.successCenter}>
          <Animated.View style={[styles.emblemWrap, emblemStyle]}>
            {CONFETTI_DOTS.map((d, idx) => (
              <View
                key={idx}
                style={[
                  styles.confettiDot,
                  {
                    width: d.size,
                    height: d.size,
                    borderRadius: d.size / 2,
                    backgroundColor: d.color,
                    transform: [{ translateX: d.x }, { translateY: d.y }],
                  },
                ]}
              />
            ))}
            <View style={[styles.haloOuter, { borderColor: `${habitColor}40` }]}>
              <View style={[styles.haloInner, { backgroundColor: `${habitColor}22` }]}>
                <View style={[styles.checkCircle, { backgroundColor: habitColor }]}>
                  <Ionicons name="checkmark" size={38} color="#FFFFFF" />
                </View>
              </View>
            </View>
          </Animated.View>

          <Text style={styles.successTitle}>Let's do this!</Text>
          <Text style={styles.successBody}>
            {`${title} is set for ${frequencyText}.${nudgeLine} Your first check-in is ${startText} — make it count.`}
          </Text>
        </View>

        <View style={{ paddingBottom: Math.max(bottomInset, 16) + 8 }}>
          <Pressable
            onPress={onDismiss}
            style={({ pressed }) => [
              styles.letsGoBtn,
              { backgroundColor: accentSoft || accentPrimary },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.letsGoTxt}>Let's go</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrap: { paddingTop: 18 },
  secGap: { marginTop: 22 },
  optionalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionalTxt: { fontSize: 12.5, color: '#64748B', marginBottom: 12 },
  freqBannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  iconTileSquare: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconTileLight: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardMainTitle: { fontSize: 15.5, fontWeight: '700', color: '#0F172A' },
  cardSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  changeBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  changeBtnTxt: { fontSize: 13, fontWeight: '700' },
  reminderShell: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 14,
  },
  reminderHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  customRemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 10,
  },
  customRemLabel: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  createNewBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  createNewTxt: { fontSize: 13.5, fontWeight: '600', color: '#475569' },
  remList: { gap: 10 },
  remRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F3F4F8',
    borderRadius: 16,
    padding: 12,
    overflow: 'hidden',
  },
  remBellCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  remTimeTitle: { fontSize: 14.5, fontWeight: '700', color: '#0F172A' },
  remMetaSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  trashSquare: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 14,
  },
  heroCard: {
    borderRadius: 22,
    padding: 18,
  },
  heroCatBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 14,
  },
  heroCatTxt: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },
  heroMiddleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  heroMeta: { fontSize: 13, fontWeight: '500', color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  heroDesc: { fontSize: 13.5, color: 'rgba(15, 23, 42, 0.72)', marginTop: 14, fontWeight: '500' },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconCell: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCenter21: {
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    lineHeight: 22,
  },
  iconCenter24: {
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    lineHeight: 25,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  swatchDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchInnerMark: {
    width: 14,
    height: 14,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  eyedropperBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  successRoot: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 22,
    justifyContent: 'space-between',
  },
  successTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  successCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCenter: { alignItems: 'center', paddingHorizontal: 14 },
  emblemWrap: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  confettiDot: { position: 'absolute' },
  haloOuter: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  successBody: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  letsGoBtn: {
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letsGoTxt: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
