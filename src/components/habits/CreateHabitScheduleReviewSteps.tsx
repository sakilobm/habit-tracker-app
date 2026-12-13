import React from 'react';
import { View, StyleSheet, Pressable, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/ThemedText';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import { FrequencyType, TimeOfDay } from '../../types/habit';
import {
  formatMinutesCompact,
  HabitMeasureType,
  WizardCategoryOption,
  WizardStepKey,
} from '../../features/habits/constants/habitCreationData';
import { SectionEyebrow } from './CreateHabitHeader';

const DAY_PILLS = [
  { num: 1, label: 'M' },
  { num: 2, label: 'T' },
  { num: 3, label: 'W' },
  { num: 4, label: 'T' },
  { num: 5, label: 'F' },
  { num: 6, label: 'S' },
  { num: 7, label: 'S' },
];

const FREQ_OPTIONS: { id: FrequencyType; label: string; sub: string }[] = [
  { id: 'every_day', label: 'Every day', sub: 'All 7 days a week' },
  { id: 'weekdays', label: 'Weekdays', sub: 'Mon – Fri' },
  { id: 'weekends', label: 'Weekends', sub: 'Sat & Sun' },
];

const TIME_OPTIONS: { id: TimeOfDay; label: string; icon: string }[] = [
  { id: 'morning', label: 'Morning', icon: 'sunny-outline' },
  { id: 'afternoon', label: 'Afternoon', icon: 'partly-sunny-outline' },
  { id: 'evening', label: 'Evening', icon: 'moon-outline' },
  { id: 'anytime', label: 'Anytime', icon: 'time-outline' },
];

interface ScheduleProps {
  frequencyType: FrequencyType;
  frequencyDays: number[];
  timeOfDay: TimeOfDay;
  reminderEnabled: boolean;
  reminderTime: string;
  accentPrimary: string;
  accentTint: string;
  onSelectFrequency: (f: FrequencyType) => void;
  onToggleCustomDay: (day: number) => void;
  onSelectTimeOfDay: (t: TimeOfDay) => void;
  onToggleReminder: (val: boolean) => void;
  onCycleReminderTime: () => void;
}

/**
 * Step 3: Schedule (Frequency · Custom Day Circles · Time of Day · Reminder).
 */
export const CreateHabitScheduleStep: React.FC<ScheduleProps> = React.memo(
  ({
    frequencyType,
    frequencyDays,
    timeOfDay,
    reminderEnabled,
    reminderTime,
    accentPrimary,
    accentTint,
    onSelectFrequency,
    onToggleCustomDay,
    onSelectTimeOfDay,
    onToggleReminder,
    onCycleReminderTime,
  }) => (
    <View style={styles.wrap}>
      <SectionEyebrow num="01" label="FREQUENCY" />

      <View style={styles.freqList}>
        {FREQ_OPTIONS.map((opt) => {
          const active = frequencyType === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelectFrequency(opt.id)}
              style={[
                styles.freqCard,
                active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
              ]}
            >
              <View>
                <Text style={styles.freqTitle}>{opt.label}</Text>
                <Text style={styles.freqSub}>{opt.sub}</Text>
              </View>
              <Ionicons
                name={active ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={active ? accentPrimary : '#CBD5E1'}
              />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.daysCard}>
        <Text style={styles.daysLabel}>Active days</Text>
        <View style={styles.daysRow}>
          {DAY_PILLS.map((d) => {
            const on = frequencyDays.includes(d.num);
            return (
              <Pressable
                key={d.num}
                onPress={() => onToggleCustomDay(d.num)}
                style={[
                  styles.dayCircle,
                  on && { backgroundColor: accentPrimary, borderColor: accentPrimary },
                ]}
              >
                <Text style={[styles.dayTxt, on && { color: '#FFFFFF' }]}>{d.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionGap}>
        <SectionEyebrow num="02" label="TIME OF DAY" />
      </View>

      <View style={styles.timeGrid}>
        {TIME_OPTIONS.map((opt) => {
          const active = timeOfDay === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelectTimeOfDay(opt.id)}
              style={[
                styles.timePill,
                active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
              ]}
            >
              <Ionicons
                name={opt.icon as any}
                size={18}
                color={active ? accentPrimary : '#475569'}
              />
              <Text style={[styles.timeTxt, active && { color: accentPrimary, fontWeight: '700' }]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.sectionGap}>
        <SectionEyebrow num="03" label="REMINDER" />
      </View>

      <View style={styles.reminderCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.freqTitle}>Daily reminder</Text>
          <Text style={styles.freqSub}>
            {reminderEnabled ? `Notifies at ${reminderTime}` : 'Off for this habit'}
          </Text>
        </View>
        {reminderEnabled && (
          <Pressable
            onPress={onCycleReminderTime}
            style={[styles.timeBadge, { backgroundColor: accentTint }]}
          >
            <Text style={[styles.timeBadgeTxt, { color: accentPrimary }]}>{reminderTime}</Text>
          </Pressable>
        )}
        <Switch
          value={reminderEnabled}
          onValueChange={onToggleReminder}
          trackColor={{ false: '#E2E8F0', true: accentPrimary }}
          thumbColor="#FFFFFF"
        />
      </View>
    </View>
  )
);

interface ReviewProps {
  title: string;
  description: string;
  icon: string;
  category: WizardCategoryOption | undefined;
  measureType: HabitMeasureType;
  targetValue: number;
  unit: string;
  frequencyType: FrequencyType;
  frequencyDays: number[];
  timeOfDay: TimeOfDay;
  accentPrimary: string;
  accentTint: string;
  onJumpToStep: (step: WizardStepKey) => void;
}

/**
 * Step 4: Final Review Summary Card before persistence.
 */
export const CreateHabitReviewStep: React.FC<ReviewProps> = React.memo(
  ({
    title,
    description,
    icon,
    category,
    measureType,
    targetValue,
    unit,
    frequencyType,
    frequencyDays,
    timeOfDay,
    accentPrimary,
    accentTint,
    onJumpToStep,
  }) => {
    const goalText =
      measureType === 'duration'
        ? `${formatMinutesCompact(targetValue)} per session`
        : measureType === 'yes_no'
          ? 'Complete daily check-in'
          : measureType === 'quit'
            ? 'Zero slips target'
            : `${targetValue} ${unit}`;

    const freqText =
      frequencyType === 'every_day'
        ? 'Every day'
        : frequencyType === 'weekdays'
          ? 'Weekdays (Mon–Fri)'
          : frequencyType === 'weekends'
            ? 'Weekends (Sat–Sun)'
            : `${frequencyDays.length} days / week`;

    return (
      <View style={styles.wrap}>
        <SectionEyebrow num="01" label="PREVIEW" />

        <View style={styles.previewCard}>
          <CardPatternBackdrop />
          <View style={styles.previewTop}>
            <View style={[styles.previewIcon, { backgroundColor: accentTint }]}>
              <Ionicons name={icon as any} size={24} color={accentPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.previewTitle}>{title || 'Untitled Habit'}</Text>
              {!!description && <Text style={styles.previewDesc}>{description}</Text>}
            </View>
          </View>

          {category && (
            <View style={[styles.previewCatPill, { backgroundColor: category.bgTint }]}>
              <Ionicons name={category.icon as any} size={14} color={category.color} />
              <Text style={[styles.previewCatTxt, { color: category.color }]}>{category.name}</Text>
            </View>
          )}
        </View>

        <View style={styles.sectionGap}>
          <SectionEyebrow num="02" label="DETAILS" />
        </View>

        <View style={styles.summaryList}>
          <Pressable onPress={() => onJumpToStep('measure')} style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Target</Text>
            <View style={styles.summaryRight}>
              <Text style={styles.summaryVal}>{goalText}</Text>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </View>
          </Pressable>
          <Pressable onPress={() => onJumpToStep('schedule')} style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Schedule</Text>
            <View style={styles.summaryRight}>
              <Text style={styles.summaryVal}>{`${freqText} · ${timeOfDay}`}</Text>
              <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
            </View>
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrap: { paddingTop: 18 },
  freqList: { gap: 10 },
  freqCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 15,
  },
  freqTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  freqSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  daysCard: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 14,
  },
  daysLabel: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 10 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayTxt: { fontSize: 13.5, fontWeight: '700', color: '#475569' },
  sectionGap: { marginTop: 22 },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  timePill: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  timeTxt: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 15,
  },
  timeBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  timeBadgeTxt: { fontSize: 12.5, fontWeight: '700' },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 18,
    overflow: 'hidden',
  },
  previewTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  previewIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTitle: { fontSize: 17.5, fontWeight: '800', color: '#0F172A' },
  previewDesc: { fontSize: 13.5, color: '#64748B', marginTop: 3 },
  previewCatPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 14,
  },
  previewCatTxt: { fontSize: 12.5, fontWeight: '700' },
  summaryList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    overflow: 'hidden',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  summaryKey: { fontSize: 14.5, fontWeight: '600', color: '#64748B' },
  summaryRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  summaryVal: { fontSize: 14.5, fontWeight: '700', color: '#0F172A', textTransform: 'capitalize' },
});
