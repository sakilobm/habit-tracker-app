import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  YourDataSummaryCard,
  YourDataTableExplorer,
} from '../../components/settings/YourDataWidgets';
import { useYourDataScreen } from '../../features/settings/hooks/useYourDataScreen';

/**
 * Declarative Your Data SQLite Explorer View Shell (< 150 lines)
 */
export default function YourDataScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    syncText,
    tableStats,
    totalTables,
    totalRecords,
    totalSizeLabel,
    activeTab,
    selectTab,
    searchQuery,
    setSearchQuery,
    columns,
    sortCol,
    sortDir,
    toggleSort,
    pagedRows,
    totalCount,
    rangeLabel,
    pageSize,
    selectPageSize,
    canPrevPage,
    canNextPage,
    prevPage,
    nextPage,
  } = useYourDataScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Your data" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <YourDataSummaryCard
          accentColor={accentColor}
          syncText={syncText}
          totalTables={totalTables}
          totalRecords={totalRecords}
          totalSizeLabel={totalSizeLabel}
          tableStats={tableStats}
          onSelectTable={selectTab}
        />

        <YourDataTableExplorer
          accentColor={accentColor}
          activeTab={activeTab}
          searchQuery={searchQuery}
          columns={columns}
          sortCol={sortCol}
          sortDir={sortDir}
          rows={pagedRows}
          totalCount={totalCount}
          rangeLabel={rangeLabel}
          pageSize={pageSize}
          canPrev={canPrevPage}
          canNext={canNextPage}
          onSelectTab={selectTab}
          onChangeSearch={setSearchQuery}
          onToggleSort={toggleSort}
          onSelectPageSize={selectPageSize}
          onPrev={prevPage}
          onNext={nextPage}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16 },
});
