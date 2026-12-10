import { useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { APP_INFO } from '../../../constants/appConfig';
import { useHabitStore } from '../../habits/stores/habitStore';
import { HabitChallengeItem, useSettingsStore } from '../stores/settingsStore';
import {
  CHALLENGE_AUDIENCE_OPTIONS,
  generateChallengeCode,
} from '../constants/accountFeatureOptions';

export type ChallengesSheetType = null | 'create' | 'selectHabits' | 'length' | 'join';

/**
 * Headless Hook: My Challenges Screen
 * Manages personal & group challenges, nested Select Habits picker (up to 5), and Invite Code joining.
 */
export function useChallengesScreen() {
  const router = useRouter();
  const habits = useHabitStore((s) => s.habits);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const challenges = useSettingsStore((s) => s.habitChallenges);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [activeSheet, setActiveSheet] = useState<ChallengesSheetType>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftReason, setDraftReason] = useState('');
  const [draftWho, setDraftWho] = useState<'Just me' | 'Friends & Family'>('Just me');
  const [draftHabitIds, setDraftHabitIds] = useState<string[]>([]);
  const [draftLengthDays, setDraftLengthDays] = useState<number>(21);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const openCreateSheet = useCallback(() => {
    buzz();
    setDraftTitle('');
    setDraftReason('');
    setDraftWho('Just me');
    setDraftHabitIds([]);
    setDraftLengthDays(21);
    setActiveSheet('create');
  }, [buzz]);

  const openJoinSheet = useCallback(() => {
    buzz();
    setJoinCodeInput('');
    setJoinError('');
    setActiveSheet('join');
  }, [buzz]);

  const openHabitSelector = useCallback(() => {
    buzz();
    setActiveSheet('selectHabits');
  }, [buzz]);

  const returnToCreate = useCallback(() => {
    buzz();
    setActiveSheet('create');
  }, [buzz]);

  const closeSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const cycleAudience = useCallback(() => {
    buzz();
    setDraftWho((prev) =>
      prev === CHALLENGE_AUDIENCE_OPTIONS[0]
        ? CHALLENGE_AUDIENCE_OPTIONS[1]
        : CHALLENGE_AUDIENCE_OPTIONS[0]
    );
  }, [buzz]);

  const openLengthSelector = useCallback(() => {
    buzz();
    setActiveSheet('length');
  }, [buzz]);

  const selectLength = useCallback(
    (days: number) => {
      buzz();
      setDraftLengthDays(days);
      setActiveSheet('create');
    },
    [buzz]
  );

  const toggleDraftHabit = useCallback(
    (habitId: string) => {
      buzz();
      setDraftHabitIds((prev) => {
        if (prev.includes(habitId)) return prev.filter((id) => id !== habitId);
        if (prev.length >= 5) return prev;
        return [...prev, habitId];
      });
    },
    [buzz]
  );

  const createChallenge = useCallback(() => {
    const cleanTitle = draftTitle.trim() || '21-day habit commitment';
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const newChallenge: HabitChallengeItem = {
      id: `chal_${Date.now()}`,
      title: cleanTitle,
      reason: draftReason.trim() || undefined,
      who: draftWho,
      habitIds: draftHabitIds,
      lengthDays: draftLengthDays,
      completedDays: 0,
      inviteCode: generateChallengeCode(),
      createdAt: new Date().toISOString(),
    };
    const { habitChallenges, updateSetting } = useSettingsStore.getState();
    updateSetting('habitChallenges', [newChallenge, ...habitChallenges]);
    setActiveSheet(null);
  }, [draftTitle, draftReason, draftWho, draftHabitIds, draftLengthDays, hapticsEnabled]);

  const joinChallengeByCode = useCallback(() => {
    const cleanCode = joinCodeInput.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setJoinError(`Enter a valid invite code (e.g. ${APP_INFO.invitePrefix}K7Q2XM)`);
      return;
    }
    if (hapticsEnabled) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const { habitChallenges, updateSetting } = useSettingsStore.getState();
    const existing = habitChallenges.find((c) => c.inviteCode === cleanCode);
    if (existing) {
      setActiveSheet(null);
      return;
    }
    const joined: HabitChallengeItem = {
      id: `chal_join_${Date.now()}`,
      title: `Shared Challenge (${cleanCode})`,
      reason: 'Joined via invite code',
      who: 'Friends & Family',
      habitIds: habits.slice(0, 2).map((h) => h.id),
      lengthDays: 21,
      completedDays: 1,
      inviteCode: cleanCode,
      createdAt: new Date().toISOString(),
    };
    updateSetting('habitChallenges', [joined, ...habitChallenges]);
    setActiveSheet(null);
  }, [joinCodeInput, hapticsEnabled, habits]);

  const logChallengeDay = useCallback(
    (challengeId: string) => {
      buzz();
      const { habitChallenges, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitChallenges',
        habitChallenges.map((c) =>
          c.id === challengeId
            ? { ...c, completedDays: Math.min(c.lengthDays, c.completedDays + 1) }
            : c
        )
      );
    },
    [buzz]
  );

  const deleteChallenge = useCallback(
    (challengeId: string) => {
      buzz();
      const { habitChallenges, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitChallenges',
        habitChallenges.filter((c) => c.id !== challengeId)
      );
    },
    [buzz]
  );

  const openChallengeDetail = useCallback(
    (challengeId: string) => {
      router.push(`/settings/challenge-detail?id=${challengeId}`);
      buzz();
    },
    [router, buzz]
  );

  const activeChallenges = useMemo(
    () => challenges.filter((c) => c.status !== 'ended'),
    [challenges]
  );

  const endedChallenges = useMemo(
    () => challenges.filter((c) => c.status === 'ended'),
    [challenges]
  );

  return {
    habits,
    accentColor,
    challenges,
    activeChallenges,
    endedChallenges,
    activeSheet,
    draftTitle,
    setDraftTitle,
    draftReason,
    setDraftReason,
    draftWho,
    draftHabitIds,
    draftLengthDays,
    joinCodeInput,
    setJoinCodeInput: (val: string) => {
      setJoinError('');
      setJoinCodeInput(val.toUpperCase());
    },
    joinError,
    openCreateSheet,
    openJoinSheet,
    openHabitSelector,
    openLengthSelector,
    selectLength,
    returnToCreate,
    closeSheet,
    cycleAudience,
    toggleDraftHabit,
    createChallenge,
    joinChallengeByCode,
    logChallengeDay,
    deleteChallenge,
    openChallengeDetail,
  };
}
