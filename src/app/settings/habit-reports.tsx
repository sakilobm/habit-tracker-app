import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  CreateCustomReportModal,
  ReportHubRowCard,
  WeeklyReportBannerCard,
} from '../../components/reports/HabitReportsWidgets';
import { WeeklyReportSettingsModal } from '../../components/reports/WeeklyReportSettingsModal';
import { useHabitReportsScreen } from '../../features/reports/hooks/useHabitReportsScreen';

/**
 * Declarative Habit Reports Hub View Shell (< 150 lines)
 * Houses Weekly Report entry + settings gear modal, Overview presets, and Custom report creator.
 */
export default function HabitReportsScreen() {
  const insets = useSafeAreaInsets();
  const {
    weeklySubtitle,
    weeklySettings,
    customSheetVisible,
    customDaysBack,
    customStartLabel,
    customEndLabel,
    openWeeklyReport,
    openPresetReport,
    openCustomSheet,
    closeCustomSheet,
    applyCustomPresetDays,
    shiftCustomStart,
    shiftCustomEnd,
    generateCustomReport,
  } = useHabitReportsScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Habit Reports" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <WeeklyReportBannerCard
          subtitle={weeklySubtitle}
          accentColor={weeklySettings.accentColor}
          onPressCard={openWeeklyReport}
          onPressSettings={weeklySettings.openModal}
        />

        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.groupCol}>
          <ReportHubRowCard
            icon="bar-chart-outline"
            title="Last 7 days"
            subtitle="Consistency, streaks and top habits"
            onPress={() => openPresetReport('7d')}
          />
          <ReportHubRowCard
            icon="bar-chart-outline"
            title="Last 30 days"
            subtitle="The month so far"
            onPress={() => openPresetReport('30d')}
          />
          <ReportHubRowCard
            icon="bar-chart-outline"
            title="Last 12 months"
            subtitle="The long view, month by month"
            onPress={() => openPresetReport('12m')}
          />
        </View>

        <Text style={styles.sectionTitle}>Custom</Text>
        <ReportHubRowCard
          icon="document-text-outline"
          title="Create report"
          subtitle="Pick any range of days"
          onPress={openCustomSheet}
        />
      </ScrollView>

      <WeeklyReportSettingsModal
        visible={weeklySettings.visible}
        accentColor={weeklySettings.accentColor}
        draftMode={weeklySettings.draftMode}
        draftDay={weeklySettings.draftDay}
        draftTime={weeklySettings.draftTime}
        showTimeChoices={weeklySettings.showTimeChoices}
        onSelectMode={weeklySettings.selectMode}
        onSelectDay={weeklySettings.selectDay}
        onToggleTimePicker={weeklySettings.toggleTimePicker}
        onSelectTime={weeklySettings.selectTime}
        onSave={weeklySettings.saveAndClose}
        onClose={weeklySettings.closeModal}
      />

      <CreateCustomReportModal
        visible={customSheetVisible}
        accentColor={weeklySettings.accentColor}
        selectedPresetDays={customDaysBack}
        startLabel={customStartLabel}
        endLabel={customEndLabel}
        onPickPresetDays={applyCustomPresetDays}
        onShiftStart={shiftCustomStart}
        onShiftEnd={shiftCustomEnd}
        onConfirm={generateCustomReport}
        onClose={closeCustomSheet}
      />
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
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#0F172A',
    marginTop: 22,
    marginBottom: 10,
  },
  groupCol: {
    gap: 12,
  },
});
