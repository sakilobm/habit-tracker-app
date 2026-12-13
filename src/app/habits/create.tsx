import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../../components/common/ThemedText';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';
import { useCreateHabitWizard } from '../../features/habits/hooks/useCreateHabitWizard';
import { CreateHabitHeader } from '../../components/habits/CreateHabitHeader';
import { CreateHabitBasicsStep } from '../../components/habits/CreateHabitBasicsStep';
import { CreateHabitMeasureStep } from '../../components/habits/CreateHabitMeasureStep';
import {
  CreateHabitScheduleStep,
  CreateHabitReviewStep,
} from '../../components/habits/CreateHabitScheduleReviewSteps';
import { AllPresetsModal, MeasuredInModal } from '../../components/habits/CreateHabitModals';

/**
 * Declarative Create Habit Wizard View Shell (< 150 lines)
 * Coordinates 4-step Basics · Measure · Schedule · Review creation flow backed by `useCreateHabitWizard`.
 */
export default function CreateHabitScreen() {
  const insets = useSafeAreaInsets();
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const w = useCreateHabitWizard();

  const selectedCategory = useMemo(
    () => w.categories.find((c) => c.id === w.categoryId),
    [w.categories, w.categoryId]
  );

  const ctaLabel = w.step === 'review' ? 'Create habit' : 'Continue';
  const ctaDisabled = w.step === 'basics' && !w.canContinue;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <CreateHabitHeader
        title={w.stepMeta.headerTitle} activeStep={w.step} accentColor={accent.primary}
        topInset={insets.top} canSwitchTabs={w.canContinue}
        onBack={w.handleBack} onSelectStep={w.handleSelectStep}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {w.step === 'basics' && (
          <CreateHabitBasicsStep
            title={w.title} description={w.description} categoryId={w.categoryId}
            categories={w.categories} accentPrimary={accent.primary}
            createCatVisible={w.createCategoryVisible}
            onChangeTitle={w.setTitle} onChangeDescription={w.setDescription}
            onSelectCategory={w.setCategoryId}
            onOpenCreateCat={() => w.setCreateCategoryVisible(true)}
            onCloseCreateCat={() => w.setCreateCategoryVisible(false)}
            onCreateCategory={w.handleQuickCreateCategory}
          />
        )}

        {w.step === 'measure' && (
          <CreateHabitMeasureStep
            measureMode={w.measureMode} measureType={w.measureType}
            selectedMeasureMeta={w.selectedMeasureMeta} bestMatch={w.bestMatch}
            targetValue={w.targetValue} unit={w.unit} comparator={w.comparator}
            checklistSteps={w.checklistSteps} accentPrimary={accent.primary}
            accentSoft={accent.soft} accentTint={accent.tint}
            onSelectType={w.handleSelectMeasureType} onSelectPreset={w.handleSelectPreset}
            onChangeMode={w.setMeasureMode} onOpenAllPresets={() => w.setAllPresetsVisible(true)}
            onOpenMeasuredIn={() => w.setMeasuredInVisible(true)}
            onChangeTargetValue={w.setTargetValue} onSetDialMinutes={w.handleSetDialMinutes}
            onChangeDurationDelta={w.handleChangeDurationDelta} onCycleComparator={w.handleCycleComparator}
            onAddChecklistStep={w.handleAddChecklistStep}
            onUpdateChecklistStep={w.handleUpdateChecklistStep}
            onRemoveChecklistStep={w.handleRemoveChecklistStep}
          />
        )}

        {w.step === 'schedule' && (
          <CreateHabitScheduleStep
            frequencyType={w.frequencyType} frequencyDays={w.frequencyDays}
            timeOfDay={w.timeOfDay} reminderEnabled={w.reminderEnabled}
            reminderTime={w.reminderTime} accentPrimary={accent.primary} accentTint={accent.tint}
            onSelectFrequency={w.handleSelectFrequency} onToggleCustomDay={w.handleToggleCustomDay}
            onSelectTimeOfDay={w.setTimeOfDay} onToggleReminder={w.setReminderEnabled}
            onCycleReminderTime={w.handleCycleReminderTime}
          />
        )}

        {w.step === 'review' && (
          <CreateHabitReviewStep
            title={w.title} description={w.description} icon={w.selectedIcon}
            category={selectedCategory} measureType={w.measureType}
            targetValue={w.targetValue} unit={w.unit}
            frequencyType={w.frequencyType} frequencyDays={w.frequencyDays}
            timeOfDay={w.timeOfDay} accentPrimary={accent.primary} accentTint={accent.tint}
            onJumpToStep={w.handleSelectStep}
          />
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 6 }]}>
        <Pressable
          disabled={ctaDisabled}
          onPress={w.handleContinue}
          style={({ pressed }) => [
            styles.ctaBtn,
            { backgroundColor: ctaDisabled ? accent.soft : accent.primary },
            pressed && !ctaDisabled && styles.ctaPressed,
          ]}
        >
          <Text style={styles.ctaTxt}>{ctaLabel}</Text>
        </Pressable>
      </View>

      <AllPresetsModal
        visible={w.allPresetsVisible}
        onSelectPreset={w.handleSelectPreset}
        onClose={() => w.setAllPresetsVisible(false)}
      />
      <MeasuredInModal
        visible={w.measuredInVisible}
        currentUnit={w.unit}
        accentPrimary={accent.primary}
        accentTint={accent.tint}
        onSelectUnit={w.setUnit}
        onClose={() => w.setMeasuredInVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F6F7FB' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingBottom: 32 },
  footer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#ECEFF6',
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  ctaBtn: { height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  ctaPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  ctaTxt: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
