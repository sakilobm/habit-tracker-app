import React from 'react';
import { View, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '../../../components/common/ThemedText';
import { useEditHabit } from '../../../features/habits/hooks/useEditHabit';
import { useProgressiveMount } from '../../../hooks/useProgressiveMount';
import { HabitEditBasicSection, HabitEditCategorySection, HabitEditHeader, HabitEditPrioritySection } from '../../../components/habits/edit/HabitEditBasicAndCategory';
import { AutoTrackModal, HabitEditMeasureSection, HabitEditScheduleAndMetaSection, TaskTypeModal } from '../../../components/habits/edit/HabitEditMeasureAndSchedule';
import { CategorizedIconModal, ComparatorModal } from '../../../components/habits/edit/HabitEditPickers';
import { FrequencyPickerModal, PickColorModal, PickDateModal, PickTimeModal } from '../../../components/habits/CreateHabitPickers';

/**
 * Declarative Edit Habit View Shell (< 150 lines)
 * Single scrollable editor covering Basics, Category, Priority, Duration/Target + Comparator,
 * Auto-track, Frequency, Start Date, Deadline, Reminders & Linked Challenge.
 */
export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const e = useEditHabit(String(id || ''));
  const mountLimit = useProgressiveMount(3, { initial: 1, batchSize: 2 });

  if (!e.habit) {
    return (
      <View style={styles.root}>
        <HabitEditHeader topInset={insets.top} onBack={e.handleBack} />
        <View style={styles.emptyWrap}><Text style={styles.emptyTxt}>Habit not found.</Text></View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <HabitEditHeader topInset={insets.top} onBack={e.handleBack} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <HabitEditBasicSection
          title={e.title} description={e.description} selectedIcon={e.selectedIcon}
          habitColor={e.habitColor} measureTxt={e.heroMetaSummary.measureTxt}
          freqTxt={e.heroMetaSummary.freqTxt} modeTxt={e.heroMetaSummary.modeTxt}
          onChangeTitle={e.setTitle} onChangeDescription={e.setDescription}
          onOpenIconPicker={() => e.setIconModalVisible(true)} onOpenColorPicker={() => e.setColorModalVisible(true)}
        />
        <HabitEditCategorySection
          categoryId={e.categoryId} categories={e.categories}
          accentPrimary={e.accent.primary} accentTint={e.accent.tint}
          createCatVisible={e.createCategoryVisible} onSelectCategory={e.setCategoryId}
          onOpenCreateCat={() => e.setCreateCategoryVisible(true)} onCloseCreateCat={() => e.setCreateCategoryVisible(false)}
          onCreateCategory={e.handleQuickCreateCategory}
        />
        <HabitEditPrioritySection priority={e.priority} onSelectPriority={e.handleSelectPriority} />

        {mountLimit >= 2 && (
          <HabitEditMeasureSection
            taskType={e.taskType} targetValue={e.targetValue} unit={e.unit}
            comparator={e.comparator} autoTrackLabel={e.autoTrackLabel}
            accentPrimary={e.accent.primary} accentSoft={e.accent.soft} accentTint={e.accent.tint}
            onSetDialMinutes={e.handleSetDialMinutes} onChangeDelta={e.handleChangeDurationDelta}
            onStepCount={e.handleStepCount} onOpenComparator={() => e.setCmpModalVisible(true)}
            onOpenAutoTrack={() => e.setAutoTrackModalVisible(true)}
            onOpenTaskType={() => e.setTaskTypeModalVisible(true)}
          />
        )}

        {mountLimit >= 3 && (
          <HabitEditScheduleAndMetaSection
            frequencyType={e.frequencyType} frequencyDays={e.frequencyDays}
            frequencyMeta={e.frequencyMeta} startRelativeLabel={e.startRelativeLabel}
            endDateEnabled={e.endDateEnabled} endDateLabel={e.endDateLabel}
            remindersEnabled={e.remindersEnabled} reminders={e.reminders} linkedChallenge={e.linkedChallenge}
            accentPrimary={e.accent.primary} accentTint={e.accent.tint}
            onSelectFrequency={e.handleSelectFrequency} onToggleCustomDay={e.handleToggleCustomDay}
            onOpenStartDate={() => e.setPickDateTarget('start')}
            onToggleEndDate={e.handleToggleEndDate} onOpenEndDate={() => e.setPickDateTarget('end')}
            onToggleReminders={e.handleToggleReminders} onCreateNewReminder={e.handleOpenNewReminder}
            onEditReminder={e.handleOpenEditReminder} onDeleteReminder={e.handleDeleteReminder}
            onOpenChallenge={e.handleOpenChallenge}
          />
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 6 }]}>
        <Pressable
          disabled={!e.canSave} onPress={e.handleSaveChanges}
          style={({ pressed }) => [styles.saveBtn, { backgroundColor: e.canSave ? e.accent.primary : e.accent.soft }, pressed && e.canSave && styles.savePressed]}
        >
          <Text style={styles.saveTxt}>Save Changes</Text>
        </Pressable>
      </View>

      <CategorizedIconModal
        visible={e.iconModalVisible} selectedIcon={e.selectedIcon}
        accentColor={e.accent.primary} accentTint={e.accent.tint}
        onSelectIcon={e.setSelectedIcon} onClose={() => e.setIconModalVisible(false)}
      />
      <PickColorModal
        visible={e.colorModalVisible} initialColor={e.habitColor} accentPrimary={e.accent.primary}
        onSelectColor={e.setHabitColor} onClose={() => e.setColorModalVisible(false)}
      />
      <ComparatorModal
        visible={e.cmpModalVisible} selected={e.comparator} accentColor={e.accent.primary}
        onSelect={e.setComparator} onClose={() => e.setCmpModalVisible(false)}
      />
      <FrequencyPickerModal
        visible={e.freqModalVisible} frequencyType={e.frequencyType}
        frequencyDays={e.frequencyDays} timeOfDay={e.timeOfDay}
        accentPrimary={e.accent.primary} accentTint={e.accent.tint}
        onSelectFrequency={e.handleSelectFrequency} onToggleCustomDay={e.handleToggleCustomDay}
        onSelectTimeOfDay={e.setTimeOfDay} onClose={() => e.setFreqModalVisible(false)}
      />
      <PickDateModal
        visible={e.pickDateTarget !== null}
        selectedDate={e.pickDateTarget === 'end' ? e.endDate || e.startDate : e.startDate}
        accentPrimary={e.accent.primary}
        onSelectDate={e.handleConfirmPickedDate} onClose={() => e.setPickDateTarget(null)}
      />
      <PickTimeModal
        visible={e.pickTimeModalVisible} initialReminder={e.editingReminder}
        existingReminders={e.reminders} accentPrimary={e.accent.primary} accentTint={e.accent.tint}
        onSave={e.handleSaveReminder} onClose={() => e.setPickTimeModalVisible(false)}
      />
      <AutoTrackModal
        visible={e.autoTrackModalVisible} config={e.autoTrackConfig} accentColor={e.accent.primary}
        onSaveConfig={e.setAutoTrackConfig} onClose={() => e.setAutoTrackModalVisible(false)}
      />
      <TaskTypeModal
        visible={e.taskTypeModalVisible} selected={e.taskType} accentColor={e.accent.primary}
        onSelect={e.handleSelectTaskType} onClose={() => e.setTaskTypeModalVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F8' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 28 },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTxt: { fontSize: 15, color: '#64748B' },
  footer: { paddingHorizontal: 16, paddingTop: 10, backgroundColor: '#F3F4F8' },
  saveBtn: { height: 54, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  savePressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  saveTxt: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
