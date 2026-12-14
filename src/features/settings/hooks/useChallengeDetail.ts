import { useCallback, useMemo, useState } from 'react';
import { Share } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { APP_INFO } from '../../../constants/appConfig';
import { addDays, differenceInCalendarDays, format } from 'date-fns';
import { useHabitStore } from '../../habits/stores/habitStore';
import { useSettingsStore } from '../stores/settingsStore';

export interface ChallengeCalendarCell {
  dayIndex: number; // 1-based
  dateStr: string;
  weekdayLetter: string;
  status: 'today' | 'done' | 'missed' | 'upcoming';
}

/**
 * Headless Hook: Individual Challenge Detail Screen (< Challenge)
 * Computes live day-by-day calendar grid, linked habits status, overflow menu, invite share & toggles.
 */
export function useChallengeDetail(challengeId: string) {
  const router = useRouter();
  const habits = useHabitStore((s) => s.habits);
  const toggleHabitStatus = useHabitStore((s) => s.toggleHabitStatus);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const challenges = useSettingsStore((s) => s.habitChallenges);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [menuOpen, setMenuOpen] = useState(false);
  const [addHabitModalOpen, setAddHabitModalOpen] = useState(false);

  const challenge = useMemo(
    () => challenges.find((c) => c.id === challengeId) ?? null,
    [challenges, challengeId]
  );

  const linkedHabits = useMemo(() => {
    if (!challenge) return [];
    const matched = habits.filter((h) => challenge.habitIds.includes(h.id));
    return matched.length > 0 ? matched : habits.slice(0, 1);
  }, [challenge, habits]);

  const analytics = useMemo(() => {
    if (!challenge) {
      return {
        isOngoing: false,
        totalDays: 21,
        currentDay: 1,
        daysLeft: 21,
        dateRangeLabel: '',
        endDateLabel: '',
        doneDaysCount: 0,
        elapsedDaysCount: 1,
        onTrackLabel: '—',
        streakCount: 0,
        cells: [] as ChallengeCalendarCell[],
        progressRatio: 0.05,
      };
    }

    const startDate = new Date(challenge.createdAt || Date.now());
    const today = new Date();
    const isOngoing = challenge.lengthDays === 0;
    const totalDays = isOngoing ? 21 : challenge.lengthDays;
    const elapsed = Math.max(0, differenceInCalendarDays(today, startDate));
    const currentDay = isOngoing ? elapsed + 1 : Math.min(totalDays, elapsed + 1);
    const daysLeft = isOngoing ? 0 : Math.max(0, totalDays - elapsed);
    const endDate = addDays(startDate, Math.max(totalDays - 1, 0));

    const allLinkedDoneToday =
      linkedHabits.length > 0 && linkedHabits.every((h) => h.isCompleted);
    const todayKey = format(today, 'yyyy-MM-dd');
    const savedDoneDates = new Set(challenge.completedDates ?? []);
    if (allLinkedDoneToday) savedDoneDates.add(todayKey);

    const cells: ChallengeCalendarCell[] = [];
    for (let i = 0; i < totalDays; i++) {
      const d = addDays(startDate, i);
      const key = format(d, 'yyyy-MM-dd');
      const weekdayLetter = format(d, 'EEEEE'); // T, W, T, F, S, S, M
      let status: ChallengeCalendarCell['status'] = 'upcoming';
      if (savedDoneDates.has(key)) status = 'done';
      else if (i === elapsed) status = 'today';
      else if (i < elapsed) status = 'missed';

      cells.push({
        dayIndex: i + 1,
        dateStr: key,
        weekdayLetter,
        status,
      });
    }

    const doneDaysCount = Math.max(challenge.completedDays, savedDoneDates.size);
    const elapsedDaysCount = Math.max(1, Math.min(totalDays, currentDay));
    const trackPct = elapsed > 0 ? Math.round((doneDaysCount / elapsedDaysCount) * 100) : null;
    const progressRatio = isOngoing
      ? 0.25
      : Math.max(0.04, Math.min(1, currentDay / Math.max(totalDays, 1)));

    return {
      isOngoing,
      totalDays,
      currentDay,
      daysLeft,
      dateRangeLabel: isOngoing
        ? `Started ${format(startDate, 'MMM d')}`
        : `${format(startDate, 'MMM d')} — ${format(endDate, 'MMM d')}`,
      endDateLabel: isOngoing
        ? 'Ongoing commitment'
        : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left · ends ${format(endDate, 'EEE, MMM d')}`,
      doneDaysCount,
      elapsedDaysCount: elapsed > 0 ? elapsedDaysCount : doneDaysCount,
      onTrackLabel: trackPct !== null ? `${trackPct}%` : '—',
      streakCount: doneDaysCount,
      cells,
      progressRatio,
    };
  }, [challenge, linkedHabits]);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const handleToggleHabit = useCallback(
    (habitId: string) => {
      buzz();
      toggleHabitStatus(habitId);
    },
    [buzz, toggleHabitStatus]
  );

  const handleToggleLinkedHabitId = useCallback(
    (habitId: string) => {
      if (!challenge) return;
      buzz();
      const { habitChallenges, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitChallenges',
        habitChallenges.map((c) => {
          if (c.id !== challenge.id) return c;
          const exists = c.habitIds.includes(habitId);
          if (exists && c.habitIds.length <= 1) return c;
          const nextIds = exists
            ? c.habitIds.filter((id) => id !== habitId)
            : c.habitIds.length < 5
              ? [...c.habitIds, habitId]
              : c.habitIds;
          return { ...c, habitIds: nextIds };
        })
      );
    },
    [challenge, buzz]
  );

  const handleAddHabitIds = useCallback(
    (newIds: string[]) => {
      if (!challenge || newIds.length === 0) return;
      buzz();
      const { habitChallenges, updateSetting } = useSettingsStore.getState();
      updateSetting(
        'habitChallenges',
        habitChallenges.map((c) => {
          if (c.id !== challenge.id) return c;
          const merged = Array.from(new Set([...c.habitIds, ...newIds])).slice(0, 5);
          return { ...c, habitIds: merged };
        })
      );
      setAddHabitModalOpen(false);
    },
    [challenge, buzz]
  );

  const handleOpenHabitDetail = useCallback(
    (habitId: string) => {
      buzz();
      router.push({ pathname: '/habits/[id]', params: { id: habitId } } as any);
    },
    [buzz, router]
  );

  const handleInvitePeople = useCallback(async () => {
    if (!challenge) return;
    setMenuOpen(false);
    buzz();
    try {
      await Share.share({
        title: `Join "${challenge.title}" on ${APP_INFO.name}`,
        message: `Join my habit challenge "${challenge.title}" using invite code: ${challenge.inviteCode}`,
      });
    } catch {
      // Share cancelled
    }
  }, [challenge, buzz]);

  const handleEndChallenge = useCallback(() => {
    if (!challenge) return;
    setMenuOpen(false);
    buzz();
    const { habitChallenges, updateSetting } = useSettingsStore.getState();
    updateSetting(
      'habitChallenges',
      habitChallenges.map((c) => (c.id === challenge.id ? { ...c, status: 'ended' } : c))
    );
    router.back();
  }, [challenge, buzz, router]);

  const handleDeleteChallenge = useCallback(() => {
    if (!challenge) return;
    setMenuOpen(false);
    buzz();
    const { habitChallenges, updateSetting } = useSettingsStore.getState();
    updateSetting(
      'habitChallenges',
      habitChallenges.filter((c) => c.id !== challenge.id)
    );
    router.back();
  }, [challenge, buzz, router]);

  return {
    challenge,
    habits,
    linkedHabits,
    accentColor,
    analytics,
    menuOpen,
    setMenuOpen,
    addHabitModalOpen,
    setAddHabitModalOpen,
    handleToggleHabit,
    handleToggleLinkedHabitId,
    handleAddHabitIds,
    handleOpenHabitDetail,
    handleInvitePeople,
    handleEndChallenge,
    handleDeleteChallenge,
  };
}
