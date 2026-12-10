import React from 'react';
import {
  ProgressAnalyticsData,
  ProgressCardId,
  ProgressPeriod,
} from '../../features/stats/hooks/useProgressStats';
import { HabitWithStatus } from '../../types/habit';
import { HighlightItem } from '../../features/stats/hooks/useProgressStats';
import { ProgressStreakCard } from './ProgressStreakCard';
import { ProgressCompletionCard } from './ProgressCompletionCard';
import { ProgressPaceCard } from './ProgressPaceCard';
import { ProgressDayByDayCard } from './ProgressDayByDayCard';
import { ProgressMonthCalendarCard } from './ProgressMonthCalendarCard';
import { ProgressHabitsByDayCard } from './ProgressHabitsByDayCard';
import { ProgressHighlightsCard } from './ProgressHighlightsCard';
import { ProgressDayMixCard } from './ProgressDayMixCard';
import { ProgressHabitMapCard } from './ProgressHabitMapCard';
import {
  ProgressBounceBackCard,
  ProgressByWeekdayCard,
  ProgressHabitsRankedCard,
} from './ProgressBounceAndWeekdayCards';
import {
  ByTheNumbersCard,
  HeldTheLineCard,
  TimeInvestedCard,
  WhenYouShowUpCard,
} from './ProgressExtraCards';
import {
  CategoriesBreakdownCard,
  InYourWordsCard,
  MilestonesCard,
  WhatChangedCard,
} from './ProgressInsightCards';

export interface ProgressCardRenderContext {
  period: ProgressPeriod;
  analytics: ProgressAnalyticsData;
  selectedBarKey: string | null;
  selectedCalendarDate: string | null;
  habitsSortAsc: boolean;
  isCompletionInfoOpen: boolean;
  onSelectBar: (key: string | null) => void;
  onSelectCalendarDay: (dateStr: string | null) => void;
  onToggleHabitsSort: () => void;
  onToggleCompletionInfo: () => void;
  onPressHabit: (habit: HabitWithStatus) => void;
  onPressHighlight: (item: HighlightItem) => void;
}

interface Props {
  cardId: ProgressCardId;
  ctx: ProgressCardRenderContext;
}

/**
 * Pure switch renderer mapping each `ProgressCardId` to its analytics card component.
 * Reused identically by view mode and the in-place drag-and-drop customize stack.
 */
export const ProgressCardRenderer: React.FC<Props> = React.memo(({ cardId, ctx }) => {
  const { period, analytics } = ctx;
  const isMonthOrYear = period !== 'week';
  const periodUnitLabel =
    period === 'week' ? 'this week' : period === 'month' ? 'this month' : 'this year';
  const prevUnitLabel =
    period === 'week' ? 'Last week' : period === 'month' ? 'Last month' : 'Last year';
  const prevNounLower =
    period === 'week' ? 'last week' : period === 'month' ? 'last month' : 'last year';
  const barChartTitle =
    period === 'week' ? 'Day by day' : period === 'month' ? 'Week by week' : 'Month by month';

  switch (cardId) {
    case 'streak':
      return (
        <ProgressStreakCard
          currentStreak={analytics.currentStreak}
          streakDays={analytics.streakDays}
        />
      );
    case 'completion':
      return (
        <ProgressCompletionCard
          completionPct={analytics.completionPct}
          completedCheckIns={analytics.completedCheckIns}
          elapsedDueCheckIns={analytics.elapsedDueCheckIns}
          statusHeadline={analytics.statusHeadline}
          deltaPts={analytics.deltaPts}
          hasPreviousData={analytics.hasPreviousData}
          previousPeriodLabel={analytics.previousPeriodLabel}
          perfectDays={analytics.perfectDays}
          elapsedDaysCount={analytics.elapsedDaysCount}
          bestRun={analytics.bestRun}
          activeDays={analytics.activeDays}
          isInfoOpen={ctx.isCompletionInfoOpen}
          onToggleInfo={ctx.onToggleCompletionInfo}
        />
      );
    case 'pace':
      return (
        <ProgressPaceCard
          daysLeftInPeriod={analytics.daysLeftInPeriod}
          minPossiblePct={analytics.minPossiblePct}
          maxPossiblePct={analytics.maxPossiblePct}
          previousPeriodPct={analytics.previousPeriodPct}
          neededToMatchPrev={analytics.neededToMatchPrev}
          remainingCheckIns={analytics.remainingCheckIns}
          pacePerfectDays={analytics.pacePerfectDays}
          paceElapsedDays={analytics.paceElapsedDays}
          leftToday={analytics.leftToday}
          periodUnitLabel={periodUnitLabel}
          prevUnitLabel={prevUnitLabel}
        />
      );
    case 'dayByDay':
      return (
        <ProgressDayByDayCard
          title={barChartTitle}
          showDashedBaseline={isMonthOrYear}
          bars={analytics.dayBars}
          averagePct={analytics.dayAveragePct}
          selectedBarKey={ctx.selectedBarKey}
          onSelectBar={ctx.onSelectBar}
        />
      );
    case 'calendar':
      return (
        <ProgressMonthCalendarCard
          leadingBlanks={analytics.calendarLeadingBlanks}
          days={analytics.calendarDays}
          selectedDateStr={ctx.selectedCalendarDate}
          onSelectDay={ctx.onSelectCalendarDay}
        />
      );
    case 'habitsByDay':
      return (
        <ProgressHabitsByDayCard
          headers={analytics.matrixHeaders}
          rows={analytics.habitRows}
          onPressHabit={ctx.onPressHabit}
        />
      );
    case 'highlights':
      return (
        <ProgressHighlightsCard
          highlights={analytics.highlights}
          onPressHighlight={ctx.onPressHighlight}
        />
      );
    case 'byTheNumbers':
      return (
        <ByTheNumbersCard
          items={analytics.byTheNumbers}
          periodNoun={periodUnitLabel}
          prevPeriodNoun={prevNounLower}
          onPressHabit={ctx.onPressHabit}
        />
      );
    case 'timeInvested':
      return <TimeInvestedCard data={analytics.timeInvested} />;
    case 'heldTheLine':
      return (
        <HeldTheLineCard
          data={analytics.heldTheLine}
          onPressHabit={ctx.onPressHabit}
        />
      );
    case 'whenYouShowUp':
      return <WhenYouShowUpCard data={analytics.whenYouShowUp} />;
    case 'categories':
      return <CategoriesBreakdownCard items={analytics.categoriesBreakdown} />;
    case 'milestones':
      return (
        <MilestonesCard
          items={analytics.milestones}
          periodNoun={periodUnitLabel}
        />
      );
    case 'whatChanged':
      return <WhatChangedCard items={analytics.whatChanged} />;
    case 'inYourWords':
      return <InYourWordsCard items={analytics.inYourWords} />;
    case 'dayMix':
      return <ProgressDayMixCard dayMix={analytics.dayMix} />;
    case 'habitMap':
      return <ProgressHabitMapCard points={analytics.habitMapPoints} />;
    case 'bounceBack':
      return <ProgressBounceBackCard bounceBack={analytics.bounceBack} />;
    case 'byWeekday':
      return (
        <ProgressByWeekdayCard
          bars={analytics.weekdayBars}
          summary={analytics.weekdaySummary}
        />
      );
    case 'habitsRanked':
      return (
        <ProgressHabitsRankedCard
          items={analytics.rankedHabits}
          sortAsc={ctx.habitsSortAsc}
          onToggleSort={ctx.onToggleHabitsSort}
          onPressHabit={ctx.onPressHabit}
        />
      );
    default:
      return null;
  }
});
