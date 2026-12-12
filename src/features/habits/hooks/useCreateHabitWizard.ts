import { useState, useMemo, useCallback, startTransition } from 'react';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { FrequencyType, TimeOfDay } from '../../../types/habit';
import { useHabitStore } from '../stores/habitStore';
import { useSettingsStore } from '../../settings/stores/settingsStore';
import {
  DEFAULT_WIZARD_CATEGORIES,
  GoalComparator,
  HABIT_MEASURE_TYPES,
  HabitMeasureType,
  HabitPresetItem,
  matchBestHabitPreset,
  WIZARD_STEPS,
  WizardCategoryOption,
  WizardStepKey,
} from '../constants/habitCreationData';

const COMPARATOR_CYCLE: GoalComparator[] = ['at_least', 'exact', 'at_most'];
const REMINDER_PRESETS = ['8:00 AM', '12:30 PM', '6:00 PM', '9:00 PM'];

/**
 * Headless Wizard Hook: Full 4-Step Habit Creation Architecture
 * Manages Basics, Measure (smart presets + 8 types + circular duration dial),
 * Schedule, and Review steps cleanly with memoized selectors and 0-lag transitions.
 */
export function useCreateHabitWizard() {
  const router = useRouter();
  const createHabit = useHabitStore((s) => s.createHabit);
  const customCategories = useSettingsStore((s) => s.habitCategories);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  // Navigation & Sheet State
  const [step, setStep] = useState<WizardStepKey>('basics');
  const [measureMode, setMeasureMode] = useState<'choose' | 'configure'>('choose');
  const [allPresetsVisible, setAllPresetsVisible] = useState(false);
  const [measuredInVisible, setMeasuredInVisible] = useState(false);
  const [createCategoryVisible, setCreateCategoryVisible] = useState(false);

  // Step 1: Basics
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('health');

  // Step 2: Measure
  const [measureType, setMeasureType] = useState<HabitMeasureType>('number');
  const [targetValue, setTargetValue] = useState<number>(8);
  const [unit, setUnit] = useState<string>('glasses');
  const [comparator, setComparator] = useState<GoalComparator>('at_least');
  const [checklistSteps, setChecklistSteps] = useState<string[]>(['Step 1', 'Step 2', 'Step 3']);
  const [selectedIcon, setSelectedIcon] = useState<string>('sparkles-outline');

  // Step 3: Schedule
  const [frequencyType, setFrequencyType] = useState<FrequencyType>('every_day');
  const [frequencyDays, setFrequencyDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('8:00 AM');

  const categories = useMemo<WizardCategoryOption[]>(() => {
    const map = new Map<string, WizardCategoryOption>();
    for (const cat of DEFAULT_WIZARD_CATEGORIES) {
      map.set(cat.id, cat);
    }
    for (const c of customCategories) {
      if (c.archived) continue;
      map.set(c.id, {
        id: c.id,
        name: c.name,
        icon: c.icon || 'pricetag-outline',
        color: c.color || '#6366F1',
        bgTint: c.bgTint || '#EEF2FF',
      });
    }
    return Array.from(map.values());
  }, [customCategories]);

  const bestMatch = useMemo<HabitPresetItem | null>(
    () => matchBestHabitPreset(title, description),
    [title, description]
  );

  const selectedMeasureMeta = useMemo(
    () => HABIT_MEASURE_TYPES.find((m) => m.id === measureType) || HABIT_MEASURE_TYPES[0],
    [measureType]
  );

  const stepMeta = useMemo(
    () => WIZARD_STEPS.find((s) => s.key === step) || WIZARD_STEPS[0],
    [step]
  );

  const canContinue = title.trim().length > 0;

  const handleSelectStep = useCallback((next: WizardStepKey) => {
    void Haptics.selectionAsync();
    startTransition(() => setStep(next));
  }, []);

  const handleBack = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === 'basics') {
      router.back();
      return;
    }
    if (step === 'measure' && measureMode === 'configure') {
      startTransition(() => setMeasureMode('choose'));
      return;
    }
    const idx = WIZARD_STEPS.findIndex((s) => s.key === step);
    if (idx > 0) {
      startTransition(() => setStep(WIZARD_STEPS[idx - 1].key));
    }
  }, [step, measureMode, router]);

  const handleCreateHabit = useCallback(() => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      startTransition(() => setStep('basics'));
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const resolvedUnit =
      measureType === 'duration'
        ? 'min'
        : measureType === 'yes_no'
          ? 'day'
          : measureType === 'checklist'
            ? 'steps'
            : unit;
    const resolvedTarget =
      measureType === 'checklist'
        ? Math.max(1, checklistSteps.filter((s) => s.trim().length > 0).length)
        : targetValue;

    createHabit({
      title: cleanTitle,
      description,
      icon: selectedIcon,
      category: categoryId,
      timeOfDay,
      frequencyType,
      frequencyDays,
      targetCount: resolvedTarget,
      unit: resolvedUnit,
    });
    router.back();
  }, [
    title,
    description,
    selectedIcon,
    categoryId,
    timeOfDay,
    frequencyType,
    frequencyDays,
    measureType,
    checklistSteps,
    targetValue,
    unit,
    createHabit,
    router,
  ]);

  const handleContinue = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step === 'basics') {
      if (!title.trim()) return;
      startTransition(() => setStep('measure'));
    } else if (step === 'measure') {
      startTransition(() => setStep('schedule'));
    } else if (step === 'schedule') {
      startTransition(() => setStep('review'));
    } else {
      handleCreateHabit();
    }
  }, [step, title, handleCreateHabit]);

  const handleSelectMeasureType = useCallback((type: HabitMeasureType) => {
    void Haptics.selectionAsync();
    const meta = HABIT_MEASURE_TYPES.find((m) => m.id === type);
    startTransition(() => {
      setMeasureType(type);
      if (meta) {
        setTargetValue(meta.defaultTarget);
        setUnit(meta.defaultUnit);
        setComparator(meta.defaultComparator);
        setSelectedIcon(meta.icon);
      }
      setMeasureMode('configure');
    });
  }, []);

  const handleSelectPreset = useCallback((preset: HabitPresetItem) => {
    void Haptics.selectionAsync();
    startTransition(() => {
      setTitle((prev) => (prev.trim().length > 0 ? prev : preset.title));
      setCategoryId(preset.categoryId);
      setMeasureType(preset.measureType);
      setTargetValue(preset.targetValue);
      setUnit(preset.unit);
      setComparator(preset.comparator);
      setSelectedIcon(preset.icon);
      if (preset.timeOfDay) setTimeOfDay(preset.timeOfDay);
      if (preset.checklistSteps && preset.checklistSteps.length > 0) {
        setChecklistSteps(preset.checklistSteps);
      }
      setAllPresetsVisible(false);
      setMeasureMode('configure');
    });
  }, []);

  const handleChangeDurationDelta = useCallback((deltaMinutes: number) => {
    void Haptics.selectionAsync();
    setTargetValue((prev) => Math.max(5, Math.min(720, prev + deltaMinutes)));
  }, []);

  const handleSetDialMinutes = useCallback((mins: number) => {
    setTargetValue((prev) => {
      const hours = Math.floor(prev / 60) * 60;
      const next = hours + mins;
      return Math.max(1, Math.min(720, next));
    });
  }, []);

  const handleCycleComparator = useCallback(() => {
    void Haptics.selectionAsync();
    setComparator((prev) => COMPARATOR_CYCLE[(COMPARATOR_CYCLE.indexOf(prev) + 1) % COMPARATOR_CYCLE.length]);
  }, []);

  const handleQuickCreateCategory = useCallback(
    (name: string, color: string, bgTint: string, icon: string) => {
      const clean = name.trim();
      if (!clean) return;
      const id = `cat_${Date.now()}`;
      const next = [...customCategories, { id, name: clean, color, bgTint, icon }];
      updateSetting('habitCategories', next);
      setCategoryId(id);
      setCreateCategoryVisible(false);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    [customCategories, updateSetting]
  );

  const handleSelectFrequency = useCallback((freq: FrequencyType) => {
    void Haptics.selectionAsync();
    setFrequencyType(freq);
    if (freq === 'every_day') setFrequencyDays([1, 2, 3, 4, 5, 6, 7]);
    else if (freq === 'weekdays') setFrequencyDays([1, 2, 3, 4, 5]);
    else if (freq === 'weekends') setFrequencyDays([6, 7]);
  }, []);

  const handleToggleCustomDay = useCallback((dayNum: number) => {
    void Haptics.selectionAsync();
    setFrequencyType('custom');
    setFrequencyDays((prev) => {
      const exists = prev.includes(dayNum);
      if (exists && prev.length === 1) return prev;
      return exists ? prev.filter((d) => d !== dayNum) : [...prev, dayNum].sort((a, b) => a - b);
    });
  }, []);

  const handleAddChecklistStep = useCallback(() => {
    void Haptics.selectionAsync();
    setChecklistSteps((prev) => [...prev, `Step ${prev.length + 1}`]);
  }, []);

  const handleUpdateChecklistStep = useCallback((index: number, val: string) => {
    setChecklistSteps((prev) => prev.map((item, idx) => (idx === index ? val : item)));
  }, []);

  const handleRemoveChecklistStep = useCallback((index: number) => {
    void Haptics.selectionAsync();
    setChecklistSteps((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index)));
  }, []);

  const handleCycleReminderTime = useCallback(() => {
    void Haptics.selectionAsync();
    setReminderTime((prev) => REMINDER_PRESETS[(REMINDER_PRESETS.indexOf(prev) + 1) % REMINDER_PRESETS.length]);
  }, []);

  return {
    step,
    stepMeta,
    measureMode,
    setMeasureMode,
    allPresetsVisible,
    setAllPresetsVisible,
    measuredInVisible,
    setMeasuredInVisible,
    createCategoryVisible,
    setCreateCategoryVisible,
    title,
    setTitle,
    description,
    setDescription,
    categoryId,
    setCategoryId,
    categories,
    measureType,
    selectedMeasureMeta,
    targetValue,
    setTargetValue,
    unit,
    setUnit,
    comparator,
    checklistSteps,
    selectedIcon,
    bestMatch,
    frequencyType,
    frequencyDays,
    timeOfDay,
    setTimeOfDay,
    reminderEnabled,
    setReminderEnabled,
    reminderTime,
    setReminderTime,
    handleCycleReminderTime,
    canContinue,
    handleSelectStep,
    handleBack,
    handleContinue,
    handleCreateHabit,
    handleSelectMeasureType,
    handleSelectPreset,
    handleChangeDurationDelta,
    handleSetDialMinutes,
    handleCycleComparator,
    handleQuickCreateCategory,
    handleSelectFrequency,
    handleToggleCustomDay,
    handleAddChecklistStep,
    handleUpdateChecklistStep,
    handleRemoveChecklistStep,
  };
}
