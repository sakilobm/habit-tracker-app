import React from 'react';
import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  NeedsAttentionCard,
  TryNextWeekBanner,
  WeeklyNavigatorBar,
  WeeklyReflectionCard,
  WeeklyStatPairRow,
  WeeklySummaryBarCard,
} from '../../components/reports/WeeklyReportWidgets';
import { WeeklyReportSettingsModal } from '../../components/reports/WeeklyReportSettingsModal';
import { useWeeklyReportScreen } from '../../features/reports/hooks/useWeeklyReportScreen';
import { useKeyboardHeight } from '../../features/settings/hooks/useKeyboardHeight';

/**
 * Declarative Weekly Report View Shell (< 150 lines)
 * Displays week-by-week completion bars, check-ins, perfect days, attention habits,
 * actionable coaching tip, device-local reflection input, and shared settings modal.
 */
export default function WeeklyReportScreen() {
  const insets = useSafeAreaInsets();
  const keyboardHeight = useKeyboardHeight(true);
  const {
    accentColor,
    canGoNextWeek,
    report,
    reflectionText,
    updateReflection,
    goPrevWeek,
    goNextWeek,
    weeklySettings,
  } = useWeeklyReportScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader
        title="Weekly report"
        rightElement={
          <Pressable
            onPress={weeklySettings.openModal}
            hitSlop={10}
            style={({ pressed }) => [styles.gearBtn, pressed && { opacity: 0.65 }]}
          >
            <Ionicons name="settings-outline" size={22} color="#0F172A" />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + keyboardHeight + 28 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <WeeklyNavigatorBar
          label={report.dateRangeLabel}
          canGoNext={canGoNextWeek}
          onPrev={goPrevWeek}
          onNext={goNextWeek}
        />

        <WeeklySummaryBarCard
          headline={report.headline}
          pct={report.pct}
          deltaPts={report.deltaPts}
          dayBars={report.dayBars}
          accentColor={accentColor}
        />

        <WeeklyStatPairRow
          doneCount={report.doneCount}
          dueCount={report.dueCount}
          perfectDays={report.perfectDays}
        />

        <NeedsAttentionCard items={report.needsAttention} accentColor={accentColor} />

        <TryNextWeekBanner message={report.tipMessage} accentColor={accentColor} />

        <WeeklyReflectionCard value={reflectionText} onChangeText={updateReflection} />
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  gearBtn: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 14,
  },
});
