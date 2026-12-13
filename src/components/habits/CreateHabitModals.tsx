import React, { useMemo, useState } from 'react';
import { View, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '../common/ThemedText';
import {
  ALL_HABIT_PRESETS,
  HabitPresetItem,
  MEASURED_IN_GROUPS,
} from '../../features/habits/constants/habitCreationData';

const PRESET_GROUPS: HabitPresetItem['group'][] = [
  'Phone',
  'Body',
  'Sleep',
  'Mind',
  'Food & drink',
  'Money',
  'Home',
];

interface PresetsModalProps {
  visible: boolean;
  onSelectPreset: (preset: HabitPresetItem) => void;
  onClose: () => void;
}

/**
 * Lazy-mounted Bottom Sheet displaying all 26 categorized habit presets (Screenshots 4-6).
 */
export const AllPresetsModal: React.FC<PresetsModalProps> = React.memo(
  ({ visible, onSelectPreset, onClose }) => {
    const grouped = useMemo(
      () =>
        PRESET_GROUPS.map((group) => ({
          group,
          items: ALL_HABIT_PRESETS.filter((p) => p.group === group),
        })),
      []
    );

    if (!visible) return null;

    return (
      <Modal visible transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={onClose} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.headerRow}>
              <View style={styles.iconSquare}>
                <Ionicons name="apps-outline" size={20} color="#0F172A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>All presets</Text>
                <Text style={styles.sheetSub}>Each fills in the type, unit and goal</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color="#475569" />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {grouped.map((sec) => (
                <View key={sec.group} style={styles.groupBlock}>
                  <Text style={styles.groupTitle}>{sec.group}</Text>
                  <View style={styles.grid}>
                    {sec.items.map((preset) => (
                      <Pressable
                        key={preset.id}
                        onPress={() => onSelectPreset(preset)}
                        style={({ pressed }) => [styles.presetCard, pressed && { opacity: 0.78 }]}
                      >
                        <View style={styles.presetIconBox}>
                          <Ionicons name={preset.icon as any} size={18} color={preset.iconColor} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.presetTitle} numberOfLines={1}>
                            {preset.title}
                          </Text>
                          <Text style={styles.presetSub} numberOfLines={1}>
                            {preset.subtitle}
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }
);

interface MeasuredInModalProps {
  visible: boolean;
  currentUnit: string;
  accentPrimary: string;
  accentTint: string;
  onSelectUnit: (unit: string) => void;
  onClose: () => void;
}

/**
 * Lazy-mounted Bottom Sheet for selecting grouped measurement units or custom text (Screenshot 7).
 */
export const MeasuredInModal: React.FC<MeasuredInModalProps> = React.memo(
  ({ visible, currentUnit, accentPrimary, accentTint, onSelectUnit, onClose }) => {
    const [customOpen, setCustomOpen] = useState(false);
    const [customText, setCustomText] = useState('');

    if (!visible) return null;

    const applyCustom = () => {
      const clean = customText.trim();
      if (!clean) return;
      onSelectUnit(clean);
      setCustomOpen(false);
      setCustomText('');
      onClose();
    };

    return (
      <Modal visible transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.overlay}>
          <Pressable style={styles.backdrop} onPress={onClose} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.headerRow}>
              <View style={styles.iconSquare}>
                <Ionicons name="resize-outline" size={20} color="#0F172A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>Measured in</Text>
                <Text style={styles.sheetSub}>What you count toward the goal.</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color="#475569" />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {MEASURED_IN_GROUPS.map((grp) => (
                <View key={grp.label} style={styles.unitGroup}>
                  <View style={styles.unitHeader}>
                    <Ionicons name={grp.icon as any} size={13} color="#64748B" />
                    <Text style={styles.unitHeaderTxt}>{grp.label}</Text>
                  </View>
                  <View style={styles.unitChips}>
                    {grp.units.map((u) => {
                      const active = currentUnit.toLowerCase() === u.toLowerCase();
                      return (
                        <Pressable
                          key={u}
                          onPress={() => {
                            onSelectUnit(u);
                            onClose();
                          }}
                          style={[
                            styles.unitChip,
                            active && { backgroundColor: accentTint, borderColor: `${accentPrimary}44` },
                          ]}
                        >
                          <Text
                            style={[
                              styles.unitChipTxt,
                              active && { color: accentPrimary, fontWeight: '700' },
                            ]}
                          >
                            {u}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}

              <View style={styles.unitGroup}>
                <View style={styles.unitHeader}>
                  <Ionicons name="pencil-outline" size={13} color="#64748B" />
                  <Text style={styles.unitHeaderTxt}>CUSTOM</Text>
                </View>

                {!customOpen ? (
                  <Pressable onPress={() => setCustomOpen(true)} style={styles.customBtn}>
                    <Text style={styles.unitChipTxt}>Type your own...</Text>
                  </Pressable>
                ) : (
                  <View style={styles.customRow}>
                    <TextInput
                      value={customText}
                      onChangeText={setCustomText}
                      placeholder="e.g. chapters, cups"
                      placeholderTextColor="#94A3B8"
                      style={styles.customInput}
                      autoFocus
                      onSubmitEditing={applyCustom}
                    />
                    <Pressable
                      onPress={applyCustom}
                      style={[styles.applyBtn, { backgroundColor: accentPrimary }]}
                    >
                      <Text style={styles.applyTxt}>Use</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '86%',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconSquare: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { fontSize: 17.5, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 1 },
  scrollBody: { paddingTop: 14, paddingBottom: 16 },
  groupBlock: { marginBottom: 18 },
  groupTitle: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 10 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  presetCard: {
    width: '48.2%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
  },
  presetIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  presetSub: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
  unitGroup: { marginBottom: 18 },
  unitHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  unitHeaderTxt: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.7, color: '#64748B' },
  unitChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  unitChip: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  unitChipTxt: { fontSize: 14.5, fontWeight: '600', color: '#0F172A' },
  customBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  customRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  customInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  applyBtn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14 },
  applyTxt: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
