import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '../common/ThemedText';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import {
  ALL_HABIT_PRESETS,
  FEATURED_PRESET_IDS,
  GoalComparator,
  HABIT_MEASURE_TYPES,
  HabitMeasureType,
  HabitPresetItem,
  MeasureTypeMeta,
} from '../../features/habits/constants/habitCreationData';
import { SectionEyebrow } from './CreateHabitHeader';
import { CreateHabitDurationDial } from './CreateHabitDurationDial';

interface MeasureProps {
  measureMode: 'choose' | 'configure';
  measureType: HabitMeasureType;
  selectedMeasureMeta: MeasureTypeMeta;
  bestMatch: HabitPresetItem | null;
  targetValue: number;
  unit: string;
  comparator: GoalComparator;
  checklistSteps: string[];
  accentPrimary: string;
  accentSoft: string;
  accentTint: string;
  onSelectType: (type: HabitMeasureType) => void;
  onSelectPreset: (preset: HabitPresetItem) => void;
  onChangeMode: (mode: 'choose' | 'configure') => void;
  onOpenAllPresets: () => void;
  onOpenMeasuredIn: () => void;
  onChangeTargetValue: (v: number) => void;
  onSetDialMinutes: (m: number) => void;
  onChangeDurationDelta: (d: number) => void;
  onCycleComparator: () => void;
  onAddChecklistStep: () => void;
  onUpdateChecklistStep: (i: number, v: string) => void;
  onRemoveChecklistStep: (i: number) => void;
}

const COMPARATOR_LABEL: Record<GoalComparator, string> = {
  at_least: '≥ At least',
  exact: '= Equal to',
  at_most: '≤ At most',
  less_than: '< Less than',
  greater_than: '> Greater than',
};

/**
 * Step 2: How to Measure
 * Supports Smart Best-Match + 8-Type Grid + More Presets (`choose`) and
 * Type-Specific Goal Configuration (`configure`) including the Circular Duration Dial.
 */
export const CreateHabitMeasureStep: React.FC<MeasureProps> = React.memo((props) => {
  const {
    measureMode,
    measureType,
    selectedMeasureMeta,
    bestMatch,
    targetValue,
    unit,
    comparator,
    checklistSteps,
    accentPrimary,
    accentSoft,
    accentTint,
    onSelectType,
    onSelectPreset,
    onChangeMode,
    onOpenAllPresets,
    onOpenMeasuredIn,
    onChangeTargetValue,
    onSetDialMinutes,
    onChangeDurationDelta,
    onCycleComparator,
    onAddChecklistStep,
    onUpdateChecklistStep,
    onRemoveChecklistStep,
  } = props;

  if (measureMode === 'choose') {
    const featuredPresets = ALL_HABIT_PRESETS.filter((p) =>
      FEATURED_PRESET_IDS.includes(p.id)
    );

    return (
      <View style={styles.wrap}>
        <SectionEyebrow num="01" label="HOW TO TRACK" />

        {bestMatch && (
          <Pressable
            onPress={() => onSelectPreset(bestMatch)}
            style={({ pressed }) => [styles.bestMatchCard, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.bestIconSquare}>
              <Ionicons name={bestMatch.icon as any} size={22} color={bestMatch.iconColor} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.bestTitleRow}>
                <Text style={styles.bestTitle}>{bestMatch.title}</Text>
                <View style={[styles.bestBadge, { backgroundColor: accentTint }]}>
                  <Ionicons name="sparkles" size={11} color={accentPrimary} />
                  <Text style={[styles.bestBadgeText, { color: accentPrimary }]}>Best match</Text>
                </View>
              </View>
              <Text style={styles.bestSub}>{bestMatch.summaryMeta}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
          </Pressable>
        )}

        <View style={styles.typeGrid}>
          {HABIT_MEASURE_TYPES.map((item) => {
            const active = item.id === measureType;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectType(item.id)}
                style={({ pressed }) => [
                  styles.typeTile,
                  active && { borderColor: `${accentPrimary}55`, backgroundColor: '#FAF9FF' },
                  pressed && { opacity: 0.82 },
                ]}
              >
                <View style={[styles.typeIconCircle, { backgroundColor: accentTint }]}>
                  <Ionicons name={item.icon as any} size={18} color={accentPrimary} />
                </View>
                <Text style={styles.typeTitle}>{item.title}</Text>
                <Text style={styles.typeSub} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.presetsHeader}>
          <SectionEyebrow
            num="·"
            label="MORE PRESETS"
            rightText="See all"
            accentColor={accentPrimary}
            onPressRight={onOpenAllPresets}
          />
        </View>

        <View style={styles.presetsGrid}>
          {featuredPresets.map((preset) => (
            <Pressable
              key={preset.id}
              onPress={() => onSelectPreset(preset)}
              style={({ pressed }) => [styles.miniPresetCard, pressed && { opacity: 0.8 }]}
            >
              <View style={styles.miniIconBox}>
                <Ionicons name={preset.icon as any} size={18} color={preset.iconColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.miniPresetTitle} numberOfLines={1}>
                  {preset.title}
                </Text>
                <Text style={styles.miniPresetSub} numberOfLines={1}>
                  {preset.subtitle}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <SectionEyebrow num="01" label="HABIT TYPE" />

      <View style={[styles.selectedTypeCard, { backgroundColor: accentTint, borderColor: `${accentPrimary}35` }]}>
        <View style={[styles.selectedTypeIcon, { backgroundColor: `${accentPrimary}20` }]}>
          <Ionicons name={selectedMeasureMeta.icon as any} size={22} color={accentPrimary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.selectedTypeTitle}>{selectedMeasureMeta.title}</Text>
          <Text style={styles.selectedTypeSub} numberOfLines={1}>
            {selectedMeasureMeta.detailSubtitle}
          </Text>
        </View>
        <Pressable
          onPress={() => onChangeMode('choose')}
          style={[styles.changePill, { borderColor: `${accentPrimary}44`, backgroundColor: '#FFFFFF' }]}
        >
          <Text style={[styles.changeTxt, { color: accentPrimary }]}>Change</Text>
        </Pressable>
      </View>

      <View style={styles.targetHeader}>
        <SectionEyebrow num="02" label="TARGET" />
      </View>

      {measureType === 'duration' && (
        <CreateHabitDurationDial
          minutes={targetValue}
          comparator={comparator}
          accentPrimary={accentPrimary}
          accentSoft={accentSoft}
          accentTint={accentTint}
          onSetDialMinutes={onSetDialMinutes}
          onSelectTotalMinutes={onChangeTargetValue}
          onChangeDelta={onChangeDurationDelta}
          onCycleComparator={onCycleComparator}
        />
      )}

      {(measureType === 'number' || measureType === 'limit' || measureType === 'counter') && (
        <View style={styles.configCard}>
          <CardPatternBackdrop />
          {measureType !== 'counter' && (
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => onChangeTargetValue(Math.max(1, targetValue - 1))}
                style={styles.roundStepBtn}
              >
                <Ionicons name="remove" size={20} color="#0F172A" />
              </Pressable>

              <View style={styles.numberCenter}>
                <TextInput
                  value={String(targetValue)}
                  onChangeText={(txt) => {
                    const n = parseInt(txt.replace(/[^0-9]/g, ''), 10);
                    onChangeTargetValue(Number.isNaN(n) ? 1 : n);
                  }}
                  keyboardType="number-pad"
                  style={styles.numberInput}
                />
                <Text style={styles.numberUnitLabel}>{unit}</Text>
              </View>

              <Pressable
                onPress={() => onChangeTargetValue(targetValue + 1)}
                style={styles.roundStepBtn}
              >
                <Ionicons name="add" size={20} color="#0F172A" />
              </Pressable>
            </View>
          )}

          <View style={styles.metaControlsRow}>
            {measureType !== 'counter' && (
              <Pressable
                onPress={onCycleComparator}
                style={[styles.metaPill, { backgroundColor: accentTint }]}
              >
                <Text style={[styles.metaPillTxt, { color: accentPrimary }]}>
                  {COMPARATOR_LABEL[comparator]}
                </Text>
              </Pressable>
            )}

            <Pressable onPress={onOpenMeasuredIn} style={styles.unitPickerBtn}>
              <Text style={styles.unitPickerTxt}>{`Unit: ${unit}`}</Text>
              <Ionicons name="chevron-down" size={16} color="#475569" />
            </Pressable>
          </View>
        </View>
      )}

      {measureType === 'checklist' && (
        <View style={styles.configCard}>
          {checklistSteps.map((stepTxt, idx) => (
            <View key={idx} style={styles.checkRow}>
              <Ionicons name="checkbox-outline" size={18} color={accentPrimary} />
              <TextInput
                value={stepTxt}
                onChangeText={(v) => onUpdateChecklistStep(idx, v)}
                placeholder={`Step ${idx + 1}`}
                placeholderTextColor="#94A3B8"
                style={styles.checkInput}
              />
              {checklistSteps.length > 1 && (
                <Pressable onPress={() => onRemoveChecklistStep(idx)} hitSlop={8}>
                  <Ionicons name="close-circle-outline" size={18} color="#94A3B8" />
                </Pressable>
              )}
            </View>
          ))}
          <Pressable
            onPress={onAddChecklistStep}
            style={[styles.addStepBtn, { borderColor: `${accentPrimary}44` }]}
          >
            <Ionicons name="add" size={16} color={accentPrimary} />
            <Text style={[styles.addStepTxt, { color: accentPrimary }]}>Add checklist step</Text>
          </Pressable>
        </View>
      )}

      {(measureType === 'yes_no' || measureType === 'quit' || measureType === 'rating') && (
        <View style={styles.configCard}>
          <CardPatternBackdrop />
          <View style={styles.simpleInfoRow}>
            <View style={[styles.simpleIconCircle, { backgroundColor: accentTint }]}>
              <Ionicons name={selectedMeasureMeta.icon as any} size={22} color={accentPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.simpleTitle}>
                {measureType === 'yes_no'
                  ? 'One tap check-in each due day'
                  : measureType === 'quit'
                    ? 'Clean days build your streak'
                    : 'Rate each day from 1 to 5 stars'}
              </Text>
              <Text style={styles.simpleSub}>
                {measureType === 'yes_no'
                  ? 'Ideal for clear daily commitments without numbers.'
                  : measureType === 'quit'
                    ? 'Log slips honestly anytime to track long-term abstinence.'
                    : 'Reflect on quality, mood, or energy level daily.'}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { paddingTop: 18 },
  bestMatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 14,
    marginBottom: 14,
  },
  bestIconSquare: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bestTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bestTitle: { fontSize: 15.5, fontWeight: '700', color: '#0F172A' },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bestBadgeText: { fontSize: 11, fontWeight: '700' },
  bestSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  typeTile: {
    width: '48.4%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  typeIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  typeTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  typeSub: { fontSize: 12.5, color: '#64748B', marginTop: 3 },
  presetsHeader: { marginTop: 22 },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  miniPresetCard: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 11,
  },
  miniIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniPresetTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  miniPresetSub: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
  selectedTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  selectedTypeIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedTypeTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  selectedTypeSub: { fontSize: 12.5, color: '#475569', marginTop: 2 },
  changePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  changeTxt: { fontSize: 13, fontWeight: '700' },
  targetHeader: { marginTop: 22 },
  configCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 18,
    overflow: 'hidden',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  roundStepBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberCenter: { alignItems: 'center' },
  numberInput: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    minWidth: 90,
    padding: 0,
  },
  numberUnitLabel: { fontSize: 13, fontWeight: '600', color: '#64748B', marginTop: 2 },
  metaControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  metaPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  metaPillTxt: { fontSize: 13.5, fontWeight: '700' },
  unitPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  unitPickerTxt: { fontSize: 13.5, fontWeight: '600', color: '#0F172A' },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  checkInput: { flex: 1, fontSize: 14.5, color: '#0F172A', paddingVertical: 4 },
  addStepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addStepTxt: { fontSize: 13.5, fontWeight: '700' },
  simpleInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  simpleIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  simpleTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  simpleSub: { fontSize: 13, color: '#64748B', marginTop: 3, lineHeight: 18 },
});
