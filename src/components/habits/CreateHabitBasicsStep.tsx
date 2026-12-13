import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '../common/ThemedText';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';
import { WizardCategoryOption } from '../../features/habits/constants/habitCreationData';
import { SectionEyebrow } from './CreateHabitHeader';

interface BasicsProps {
  title: string;
  description: string;
  categoryId: string;
  categories: WizardCategoryOption[];
  accentPrimary: string;
  createCatVisible: boolean;
  onChangeTitle: (v: string) => void;
  onChangeDescription: (v: string) => void;
  onSelectCategory: (id: string) => void;
  onOpenCreateCat: () => void;
  onCloseCreateCat: () => void;
  onCreateCategory: (name: string, color: string, bgTint: string, icon: string) => void;
}

const CAT_COLORS = [
  { color: '#E11D48', bgTint: '#FFF1F2', icon: 'heart-outline' },
  { color: '#6366F1', bgTint: '#EEF2FF', icon: 'sparkles-outline' },
  { color: '#0EA5E9', bgTint: '#F0F9FF', icon: 'water-outline' },
  { color: '#10B981', bgTint: '#ECFDF5', icon: 'leaf-outline' },
  { color: '#F59E0B', bgTint: '#FFFBEB', icon: 'sunny-outline' },
];

/**
 * Step 1: Basics (Title, Description & Category pill selector matching reference UI).
 */
export const CreateHabitBasicsStep: React.FC<BasicsProps> = React.memo(
  ({
    title,
    description,
    categoryId,
    categories,
    accentPrimary,
    createCatVisible,
    onChangeTitle,
    onChangeDescription,
    onSelectCategory,
    onOpenCreateCat,
    onCloseCreateCat,
    onCreateCategory,
  }) => {
    const [newCatName, setNewCatName] = useState('');
    const [colorIdx, setColorIdx] = useState(0);

    const handleSaveCat = () => {
      if (!newCatName.trim()) return;
      const preset = CAT_COLORS[colorIdx] || CAT_COLORS[0];
      onCreateCategory(newCatName, preset.color, preset.bgTint, preset.icon);
      setNewCatName('');
    };

    return (
      <View style={styles.wrap}>
        <SectionEyebrow num="01" label="TITLE & DESCRIPTION" />

        <View style={styles.inputBox}>
          <CardPatternBackdrop />
          <TextInput
            value={title}
            onChangeText={onChangeTitle}
            placeholder="Morning Water"
            placeholderTextColor="#94A3B8"
            style={styles.titleInput}
            returnKeyType="next"
          />
        </View>

        <View style={[styles.inputBox, styles.descBox]}>
          <CardPatternBackdrop />
          <TextInput
            value={description}
            onChangeText={onChangeDescription}
            placeholder="Drink a glass of water right after waking up."
            placeholderTextColor="#94A3B8"
            style={styles.descInput}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.catHeader}>
          <SectionEyebrow num="02" label="CATEGORY" />
        </View>

        <View style={styles.pillsGrid}>
          {categories.map((cat) => {
            const selected = categoryId === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => onSelectCategory(cat.id)}
                style={[
                  styles.catPill,
                  selected
                    ? { backgroundColor: cat.bgTint, borderColor: `${cat.color}44` }
                    : styles.catPillIdle,
                ]}
              >
                {!selected && <CardPatternBackdrop />}
                <Ionicons
                  name={cat.icon as any}
                  size={17}
                  color={selected ? cat.color : '#1E293B'}
                />
                <Text
                  style={[
                    styles.catLabel,
                    { color: selected ? cat.color : '#0F172A' },
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}

          <Pressable onPress={onOpenCreateCat} style={styles.createPill}>
            <CardPatternBackdrop />
            <Ionicons name="add" size={17} color="#0F172A" />
            <Text style={styles.createPillText}>Create</Text>
          </Pressable>
        </View>

        {createCatVisible && (
          <Modal visible transparent animationType="fade" onRequestClose={onCloseCreateCat}>
            <View style={styles.modalBackdrop}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>New Category</Text>
                <TextInput
                  value={newCatName}
                  onChangeText={setNewCatName}
                  placeholder="Category name"
                  placeholderTextColor="#94A3B8"
                  style={styles.modalInput}
                  autoFocus
                />
                <View style={styles.colorDots}>
                  {CAT_COLORS.map((c, idx) => (
                    <Pressable
                      key={c.color}
                      onPress={() => setColorIdx(idx)}
                      style={[
                        styles.colorCircle,
                        { backgroundColor: c.color },
                        idx === colorIdx && styles.colorCircleActive,
                      ]}
                    />
                  ))}
                </View>
                <View style={styles.modalActions}>
                  <Pressable onPress={onCloseCreateCat} style={styles.cancelBtn}>
                    <Text style={styles.cancelTxt}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleSaveCat}
                    style={[styles.saveBtn, { backgroundColor: accentPrimary }]}
                  >
                    <Text style={styles.saveTxt}>Create</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 18,
  },
  inputBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
    overflow: 'hidden',
  },
  descBox: {
    minHeight: 100,
    marginBottom: 24,
  },
  titleInput: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    padding: 0,
  },
  descInput: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1E293B',
    minHeight: 72,
    padding: 0,
  },
  catHeader: {
    marginTop: 2,
  },
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
  },
  catPillIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
  },
  catLabel: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  createPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
  },
  createPillText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  colorDots: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  colorCircleActive: {
    borderWidth: 3,
    borderColor: '#0F172A',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 18,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  cancelTxt: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  saveBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  saveTxt: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
