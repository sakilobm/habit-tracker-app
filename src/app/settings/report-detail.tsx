import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  ReportActivityTrendCard,
  ReportMetricsGrid,
  ReportOverviewDonutCard,
  ReportPerfectDaysGrid,
  TopCategoriesCard,
  TopHabitsCard,
} from '../../components/reports/ReportDetailWidgets';
import { useReportDetailScreen } from '../../features/reports/hooks/useReportDetailScreen';

/**
 * Declarative Overview / Custom Range Report View Shell (< 150 lines)
 * Renders Last 7 days, Last 30 days, Last 12 months, and Custom date-range analytics.
 */
export default function ReportDetailScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    preset?: string;
    start?: string;
    end?: string;
  }>();

  const {
    accentColor,
    preset,
    report,
    selectedBarIdx,
    selectedBar,
    handleSelectBar,
    handlePressHabit,
  } = useReportDetailScreen(params.preset, params.start, params.end);

  return (
    <View style={styles.container}>
      <SettingsHeader title={report.title} />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {preset === 'custom' && <Text style={styles.customRangeSub}>{report.subtitle}</Text>}

        <ReportMetricsGrid report={report} accentColor={accentColor} />

        <ReportOverviewDonutCard
          perfectDays={report.perfectDays}
          totalDays={report.totalDays}
          habitsTracked={report.habitsTracked}
          completions={report.completedCount}
          pct={report.consistencyPct}
          accentColor={accentColor}
        />

        <ReportActivityTrendCard
          bars={report.activityBars}
          maxDue={report.maxBarDue}
          selectedIdx={selectedBarIdx}
          selectedBar={selectedBar}
          accentColor={accentColor}
          onSelectBar={handleSelectBar}
        />

        <ReportPerfectDaysGrid cells={report.heatmapCells} accentColor={accentColor} />

        <TopHabitsCard
          rows={report.topHabits}
          accentColor={accentColor}
          onPressHabit={handlePressHabit}
        />

        <TopCategoriesCard rows={report.topCategories} accentColor={accentColor} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 14,
  },
  customRangeSub: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: -4,
  },
});
