import { useState, useMemo, useCallback, startTransition } from 'react';
import { useRouter } from 'expo-router';
import { format, isSameDay, startOfDay } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { FrequencyType, TimeOfDay } from '../../../types/habit';
import { useHabitStore } from '../stores/habitStore';
import { useSettingsStore } from '../../settings/stores/settingsStore';
import {
  DEFAULT_WIZARD_CATEGORIES,
  formatReminderClock,
  GoalComparator,
  HABIT_MEASURE_TYPES,
  HabitMeasureType,
  HabitPresetItem,
  HabitReminderConfig,
  isSameReminderTime,
  matchBestHabitPreset,
  REVIEW_COLOR_SWATCHES,
  WIZARD_STEPS,
  WizardCategoryOption,
  WizardStepKey,
} from '../constants/habitCreationData';

const COMPARATOR_CYCLE: GoalComparator[] = ['at_least', 'exact', 'at_most'];

const DEFAULT_REMINDER: HabitReminderConfig = {
  id: 'rem_default',
  startHour12: 7,
  startMinute: 0,
  startAmPm: 'AM',
  endHour12: 7,
  endMinute: 1,
  endAmPm: 'AM',
  trigger: 'fixed',
  alert: 'notification',
  durationMinutes: 1,
  contextLabel: 'Upon waking',
};

export interface CreatedHabitSuccessSummary {
  title: string;
  accentColor: string;
  frequencyText: string;
  firstReminderText: string | null;
  startText: string;
}

/**
 * Headless Wizard Hook: Full 4-Step Habit Creation Architecture
 * Manages Basics, Measure, Schedule (Frequency · Custom Reminders · Start/End Dates),
 * Review (Icon · Color · Challenge), and Final Celebration cleanly at 60/120 FPS.
 */
export function useCreateHabitWizard(editHabitId?: string) {
  const router = useRouter();
  const habits = useHabitStore((s) => s.habits);
  const createHabit = useHabitStore((s) => s.createHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const editingTarget = useMemo(
    () => (editHabitId ? habits.find((h) => h.id === editHabitId) || null : null),
    [editHabitId, habits]
  );
  const customCategories = useSettingsStore((s) => s.habitCategories);
  const habitChallenges = useSettingsStore((s) => s.habitChallenges);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  // Navigation & Sheet State
  const [step, setStep] = useState<WizardStepKey>('basics');
  const [measureMode, setMeasureMode] = useState<'choose' | 'configure'>('choose');
  const [allPresetsVisible, setAllPresetsVisible] = useState(false);
  const [measuredInVisible, setMeasuredInVisible] = useState(false);
  const [createCategoryVisible, setCreateCategoryVisible] = useState(false);

  // Schedule & Review Modals
  const [freqModalVisible, setFreqModalVisible] = useState(false);
  const [pickTimeModalVisible, setPickTimeModalVisible] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);
  const [pickDateTarget, setPickDateTarget] = useState<'start' | 'end' | null>(null);
  const [whoModalVisible, setWhoModalVisible] = useState(false);
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [moreIconsVisible, setMoreIconsVisible] = useState(false);

  // Step 1: Basics
  const [title, setTitle] = useState(() => editingTarget?.title ?? '');
  const [description, setDescription] = useState(() => editingTarget?.description ?? '');
  const [categoryId, setCategoryId] = useState(() => editingTarget?.category ?? 'health');

  // Step 2: Measure
  const [measureType, setMeasureType] = useState<HabitMeasureType>(() =>
    editingTarget?.unit === 'min'
      ? 'duration'
      : editingTarget?.unit === 'day'
        ? 'yes_no'
        : 'number'
  );
  const [targetValue, setTargetValue] = useState<number>(() => editingTarget?.targetCount ?? 8);
  const [unit, setUnit] = useState<string>(() => editingTarget?.unit ?? 'glasses');
  const [comparator, setComparator] = useState<GoalComparator>('at_least');
  const [checklistSteps, setChecklistSteps] = useState<string[]>(['Step 1', 'Step 2', 'Step 3']);
  const [selectedIcon, setSelectedIcon] = useState<string>(
    () => editingTarget?.icon ?? 'water-outline'
  );

  // Step 3: Schedule
  const [frequencyType, setFrequencyType] = useState<FrequencyType>(
    () => editingTarget?.frequencyType ?? 'every_day'
  );
  const [frequencyDays, setFrequencyDays] = useState<number[]>(
    () => editingTarget?.frequencyDays ?? [1, 2, 3, 4, 5, 6, 7]
  );
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(
    () => editingTarget?.timeOfDay ?? 'morning'
  );
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [reminders, setReminders] = useState<HabitReminderConfig[]>([DEFAULT_REMINDER]);
  const [startDate, setStartDate] = useState<Date>(() => startOfDay(new Date()));
  const [endDateEnabled, setEndDateEnabled] = useState(false);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // Step 4: Review & Celebration
  const [habitColor, setHabitColor] = useState<string>(REVIEW_COLOR_SWATCHES[1]); // #00C896
  const [challengeWho, setChallengeWho] = useState<'Just me' | 'Friends & Family' | null>(null);
  const [createdSummary, setCreatedSummary] = useState<CreatedHabitSuccessSummary | null>(null);

  const categories = useMemo<WizardCategoryOption[]>(() => {
    const map = new Map<string, WizardCategoryOption>();
    for (const cat of DEFAULT_WIZARD_CATEGORIES) map.set(cat.id, cat);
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

  const bestMatch = useMemo(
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

  const editingReminder = useMemo(
    () => (editingReminderId ? reminders.find((r) => r.id === editingReminderId) || null : null),
    [editingReminderId, reminders]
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

  const handleFinishSuccess = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  }, [router]);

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

    const payload = {
      title: cleanTitle,
      description,
      icon: selectedIcon,
      category: categoryId,
      timeOfDay,
      frequencyType,
      frequencyDays,
      targetCount: resolvedTarget,
      unit: resolvedUnit,
      color: habitColor,
      comparator,
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: endDateEnabled && endDate ? format(endDate, 'yyyy-MM-dd') : '',
      remindersJson: remindersEnabled ? JSON.stringify(reminders) : '[]',
    };

    if (editingTarget) {
      updateHabit(editingTarget.id, payload);
      router.back();
      return;
    }

    const createdHabitId = createHabit(payload);

    if (challengeWho) {
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const nextChallenge = {
        id: `chal_${Date.now()}`,
        title: `${cleanTitle} Challenge`,
        reason: description.trim() || 'Build daily consistency',
        who: challengeWho,
        habitIds: [createdHabitId],
        lengthDays: 21,
        completedDays: 0,
        completedDates: [],
        status: 'active' as const,
        inviteCode: code,
        createdAt: new Date().toISOString(),
      };
      updateSetting('habitChallenges', [nextChallenge, ...habitChallenges]);
    }

    const freqText =
      frequencyType === 'every_day'
        ? 'every day'
        : frequencyType === 'weekdays'
          ? 'weekdays'
          : frequencyType === 'weekends'
            ? 'weekends'
            : `${frequencyDays.length} days a week`;

    const firstRem = remindersEnabled && reminders.length > 0 ? reminders[0] : null;
    const firstReminderText = firstRem
      ? formatReminderClock(firstRem.startHour12, firstRem.startMinute, firstRem.startAmPm)
      : null;

    const today = startOfDay(new Date());
    const startText = isSameDay(startDate, today) ? 'today' : `on ${format(startDate, 'MMM d')}`;

    setCreatedSummary({
      title: cleanTitle,
      accentColor: habitColor,
      frequencyText: freqText,
      firstReminderText,
      startText,
    });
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
    challengeWho,
    habitChallenges,
    remindersEnabled,
    reminders,
    startDate,
    habitColor,
    editingTarget,
    createHabit,
    updateHabit,
    updateSetting,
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
      return Math.max(1, Math.min(720, hours + mins));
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

  const handleOpenNewReminder = useCallback(() => {
    void Haptics.selectionAsync();
    setEditingReminderId(null);
    setPickTimeModalVisible(true);
  }, []);

  const handleOpenEditReminder = useCallback((id: string) => {
    void Haptics.selectionAsync();
    setEditingReminderId(id);
    setPickTimeModalVisible(true);
  }, []);

  const handleSaveReminder = useCallback(
    (draft: Omit<HabitReminderConfig, 'id'>) => {
      const hasDup = reminders.some(
        (r) => r.id !== editingReminderId && isSameReminderTime(r, draft)
      );
      if (hasDup) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (editingReminderId) {
        setReminders((prev) =>
          prev.map((r) => (r.id === editingReminderId ? { ...draft, id: r.id } : r))
        );
      } else {
        setReminders((prev) => {
          if (prev.some((r) => isSameReminderTime(r, draft))) return prev;
          return [...prev, { ...draft, id: `rem_${Date.now()}` }];
        });
      }
      setRemindersEnabled(true);
      setPickTimeModalVisible(false);
      setEditingReminderId(null);
    },
    [editingReminderId, reminders]
  );

  const handleDeleteReminder = useCallback((id: string) => {
    void Haptics.selectionAsync();
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleConfirmPickedDate = useCallback(
    (picked: Date) => {
      void Haptics.selectionAsync();
      if (pickDateTarget === 'start') {
        setStartDate(startOfDay(picked));
      } else if (pickDateTarget === 'end') {
        setEndDate(startOfDay(picked));
        setEndDateEnabled(true);
      }
      setPickDateTarget(null);
    },
    [pickDateTarget]
  );

  const handleToggleEndDate = useCallback(
    (nextVal: boolean) => {
      void Haptics.selectionAsync();
      if (nextVal) {
        setEndDateEnabled(true);
        if (!endDate) setPickDateTarget('end');
      } else {
        setEndDateEnabled(false);
      }
    },
    [endDate]
  );

  const handleToggleChallengeSwitch = useCallback((nextVal: boolean) => {
    void Haptics.selectionAsync();
    if (nextVal) {
      setWhoModalVisible(true);
    } else {
      setChallengeWho(null);
    }
  }, []);

  const handleSelectChallengeWho = useCallback((who: 'Just me' | 'Friends & Family') => {
    void Haptics.selectionAsync();
    setChallengeWho(who);
    setWhoModalVisible(false);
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

  return {
    isEditing: Boolean(editingTarget),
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
    freqModalVisible,
    setFreqModalVisible,
    pickTimeModalVisible,
    setPickTimeModalVisible,
    editingReminder,
    pickDateTarget,
    setPickDateTarget,
    whoModalVisible,
    setWhoModalVisible,
    colorPickerVisible,
    setColorPickerVisible,
    moreIconsVisible,
    setMoreIconsVisible,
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
    setSelectedIcon,
    bestMatch,
    frequencyType,
    frequencyDays,
    timeOfDay,
    setTimeOfDay,
    remindersEnabled,
    setRemindersEnabled,
    reminders,
    startDate,
    endDateEnabled,
    endDate,
    habitColor,
    setHabitColor,
    challengeWho,
    createdSummary,
    canContinue,
    handleSelectStep,
    handleBack,
    handleContinue,
    handleCreateHabit,
    handleFinishSuccess,
    handleSelectMeasureType,
    handleSelectPreset,
    handleChangeDurationDelta,
    handleSetDialMinutes,
    handleCycleComparator,
    handleQuickCreateCategory,
    handleSelectFrequency,
    handleToggleCustomDay,
    handleOpenNewReminder,
    handleOpenEditReminder,
    handleSaveReminder,
    handleDeleteReminder,
    handleConfirmPickedDate,
    handleToggleEndDate,
    handleToggleChallengeSwitch,
    handleSelectChallengeWho,
    handleAddChecklistStep,
    handleUpdateChecklistStep,
    handleRemoveChecklistStep,
  };
}
