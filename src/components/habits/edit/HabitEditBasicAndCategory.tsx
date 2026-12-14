import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Text, TextInput } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import { SectionEyebrow } from '../CreateHabitHeader';
import { PRIORITY_OPTIONS, WizardCategoryOption } from '../../../features/habits/constants/habitCreationData';
import { HabitPriority } from '../../../types/habit';

/**
 * Top Header for Edit Habit Screen (Screenshot 1)
 */
export const HabitEditHeader: React.FC<{
  topInset: number;
  onBack: () => void;
}> = React.memo(({ topInset, onBack }) => (
  <View style={[styles.header, { paddingTop: Math.max(topInset, 16) + 6 }]}>
    <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
      <Ionicons name="chevron-back" size={22} color="#0F172A" />
    </Pressable>
    <Text style={styles.headerTitle}>Edit Habit</Text>
    <View style={{ width: 32 }} />
  </View>
));

/**
 * 01 BASIC: Live Preview Hero Banner (Tap Icon -> Icon Sheet, Tap Pencil -> Color Sheet)
 * + Title Input + Multiline Description Input (Screenshot 1)
 */
export const HabitEditBasicSection: React.FC<{
  title: string;
  description: string;
  selectedIcon: string;
  habitColor: string;
  measureTxt: string;
  freqTxt: string;
  modeTxt: string;
  onChangeTitle: (v: string) => void;
  onChangeDescription: (v: string) => void;
  onOpenIconPicker: () => void;
  onOpenColorPicker: () => void;
}> = React.memo(
  ({
    title,
    description,
    selectedIcon,
    habitColor,
    measureTxt,
    freqTxt,
    modeTxt,
    onChangeTitle,
    onChangeDescription,
    onOpenIconPicker,
    onOpenColorPicker,
  }) => (
    <View>
      <SectionEyebrow num="01" label="BASIC" />

      <Pressable
        onPress={onOpenColorPicker}
        style={[styles.heroCard, { backgroundColor: habitColor }]}
      >
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onOpenIconPicker();
          }}
          style={styles.heroIconWrap}
        >
          <Ionicons name={selectedIcon as any} size={26} color="#FFFFFF" />
          <View style={styles.heroIconMiniEdit}>
            <Ionicons name="pencil" size={9} color="#1E293B" />
          </View>
        </Pressable>

        <View style={styles.heroTextCol}>
          <Text numberOfLines={1} style={styles.heroTitle}>
            {title.trim() || 'Habit title'}
          </Text>
          <View style={styles.heroMetaRow}>
            <Ionicons name="timer-outline" size={12.5} color="rgba(255,255,255,0.86)" />
            <Text style={styles.heroMetaTxt}>{measureTxt}</Text>
            <Ionicons name="refresh-outline" size={12.5} color="rgba(255,255,255,0.86)" />
            <Text style={styles.heroMetaTxt}>{freqTxt}</Text>
            <Ionicons name="hand-left-outline" size={12.5} color="rgba(255,255,255,0.86)" />
            <Text style={styles.heroMetaTxt}>{modeTxt}</Text>
          </View>
        </View>

        <Pressable onPress={onOpenColorPicker} hitSlop={8} style={styles.heroCornerEdit}>
          <Ionicons name="pencil-outline" size={13.5} color="rgba(15,23,42,0.75)" />
        </Pressable>
      </Pressable>

      <View style={styles.inputCard}>
        <CardPatternBackdrop />
        <TextInput
          value={title}
          onChangeText={onChangeTitle}
          placeholder="Habit name"
          placeholderTextColor="#94A3B8"
          style={styles.titleInput}
          maxLength={60}
        />
      </View>

      <View style={[styles.inputCard, styles.descCard]}>
        <CardPatternBackdrop />
        <TextInput
          value={description}
          onChangeText={onChangeDescription}
          placeholder="Add notes, cue or intention..."
          placeholderTextColor="#94A3B8"
          multiline
          textAlignVertical="top"
          style={styles.descInput}
          maxLength={240}
        />
      </View>
    </View>
  )
);

/**
 * 02 CATEGORY + Quick Category Creation Modal (Screenshot 1)
 */
export const HabitEditCategorySection: React.FC<{
  categoryId: string;
  categories: WizardCategoryOption[];
  accentPrimary: string;
  accentTint: string;
  createCatVisible: boolean;
  onSelectCategory: (id: string) => void;
  onOpenCreateCat: () => void;
  onCloseCreateCat: () => void;
  onCreateCategory: (name: string) => void;
}> = React.memo(
  ({
    categoryId,
    categories,
    accentPrimary,
    accentTint,
    createCatVisible,
    onSelectCategory,
    onOpenCreateCat,
    onCloseCreateCat,
    onCreateCategory,
  }) => {
    const [newCatName, setNewCatName] = useState('');

    return (
      <View style={styles.sectionBlock}>
        <SectionEyebrow num="02" label="CATEGORY" />
        <View style={styles.catGrid}>
          {categories.map((cat) => {
            const active = cat.id === categoryId;
            return (
              <Pressable
                key={cat.id}
                onPress={() => {
                  void Haptics.selectionAsync();
                  onSelectCategory(cat.id);
                }}
                style={[
                  styles.catChip,
                  active && { backgroundColor: accentTint, borderColor: `${accentPrimary}55` },
                ]}
              >
                <CardPatternBackdrop />
                <Ionicons
                  name={cat.icon as any}
                  size={15}
                  color={active ? accentPrimary : '#334155'}
                />
                <Text style={[styles.catChipTxt, active && { color: accentPrimary, fontWeight: '700' }]}>
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}

          <Pressable onPress={onOpenCreateCat} style={styles.createCatChip}>
            <CardPatternBackdrop />
            <Ionicons name="add" size={16} color="#0F172A" />
            <Text style={styles.catChipTxt}>Create</Text>
          </Pressable>
        </View>

        <Modal visible={createCatVisible} transparent animationType="fade" onRequestClose={onCloseCreateCat}>
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New Category</Text>
              <TextInput
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder="e.g., Creative"
                placeholderTextColor="#94A3B8"
                autoFocus
                style={styles.modalInput}
                maxLength={28}
              />
              <View style={styles.modalActions}>
                <Pressable onPress={onCloseCreateCat} style={styles.modalCancelBtn}>
                  <Text style={styles.modalCancelTxt}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    onCreateCategory(newCatName);
                    setNewCatName('');
                  }}
                  style={[styles.modalCreateBtn, { backgroundColor: accentPrimary }]}
                >
                  <Text style={styles.modalCreateTxt}>Add</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }
);

/**
 * 03 PRIORITY: 4 Priority Level Tiles with Vector Signal Bars (Screenshots 1, 11, 12, 13)
 */
export const HabitEditPrioritySection: React.FC<{
  priority: HabitPriority;
  onSelectPriority: (p: HabitPriority) => void;
}> = React.memo(({ priority, onSelectPriority }) => (
  <View style={styles.sectionBlock}>
    <SectionEyebrow num="03" label="PRIORITY" />
    <View style={styles.priorityRow}>
      {PRIORITY_OPTIONS.map((opt) => {
        const active = opt.id === priority;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelectPriority(opt.id)}
            style={[
              styles.priorityCard,
              active && {
                backgroundColor: opt.activeBg,
                borderColor: opt.activeBorder,
              },
            ]}
          >
            <CardPatternBackdrop />
            <View style={styles.priorityIconSlot}>
              {opt.bars === 0 ? (
                <Ionicons
                  name="warning-outline"
                  size={23}
                  color={active ? opt.activeTint : '#0F172A'}
                />
              ) : (
                <View style={styles.barsWrap}>
                  {[1, 2, 3].map((idx) => {
                    const filled = idx <= opt.bars;
                    const barH = idx === 1 ? 8 : idx === 2 ? 13 : 18;
                    return (
                      <View
                        key={idx}
                        style={[
                          styles.signalBar,
                          {
                            height: barH,
                            backgroundColor: filled
                              ? active
                                ? opt.activeTint
                                : '#0F172A'
                              : '#CBD5E1',
                          },
                        ]}
                      />
                    );
                  })}
                </View>
              )}
            </View>
            <Text style={[styles.priorityLabel, active && { color: opt.activeTint, fontWeight: '600' }]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
));

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: '#F3F4F8',
  },
  backBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  heroCard: {
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    position: 'relative',
    marginBottom: 12,
  },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroIconMiniEdit: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: 'rgba(255,255,255,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextCol: { flex: 1, paddingRight: 22 },
  heroTitle: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  heroMetaTxt: { fontSize: 12.5, fontWeight: '500', color: 'rgba(255,255,255,0.88)', marginRight: 4 },
  heroCornerEdit: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 9,
    backgroundColor: 'rgba(15,23,42,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECEFF5',
  },
  descCard: { minHeight: 110 },
  titleInput: { fontSize: 15.5, fontWeight: '500', color: '#0F172A', padding: 0 },
  descInput: { fontSize: 15, lineHeight: 22, color: '#0F172A', padding: 0, minHeight: 84 },
  sectionBlock: { marginTop: 10 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEFF5',
    overflow: 'hidden',
  },
  createCatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    overflow: 'hidden',
  },
  catChipTxt: { fontSize: 14, fontWeight: '500', color: '#0F172A' },
  priorityRow: { flexDirection: 'row', gap: 10 },
  priorityCard: {
    flex: 1,
    height: 82,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#ECEFF5',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  priorityIconSlot: { height: 24, alignItems: 'center', justifyContent: 'center' },
  barsWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 3.5 },
  signalBar: { width: 3.5, borderRadius: 2 },
  priorityLabel: { fontSize: 13, fontWeight: '500', color: '#0F172A' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  modalInput: {
    backgroundColor: '#F3F4F8',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 16,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelTxt: { fontSize: 14.5, fontWeight: '600', color: '#475569' },
  modalCreateBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCreateTxt: { fontSize: 14.5, fontWeight: '700', color: '#FFFFFF' },
});
