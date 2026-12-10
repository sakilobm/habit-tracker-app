import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import {
  DataTableTab,
  SortDirection,
  YourDataRow,
} from '../../features/settings/hooks/useYourDataScreen';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

export const YourDataSummaryCard: React.FC<{
  accentColor: AccentColorKey;
  syncText: string;
  totalTables: number;
  totalRecords: number;
  totalSizeLabel: string;
  tableStats: {
    key: DataTableTab;
    label: string;
    rows: number;
    sizeLabel: string;
    ratio: number;
  }[];
  onSelectTable: (tab: DataTableTab) => void;
}> = React.memo(({
  accentColor,
  syncText,
  totalTables,
  totalRecords,
  totalSizeLabel,
  tableStats,
  onSelectTable,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.summaryCard}>
      <CardPatternBackdrop />

      <View style={styles.topHeader}>
        <View style={[styles.dbSquircle, { backgroundColor: accent.tint }]}>
          <Ionicons name="server-outline" size={21} color={accent.primary} />
        </View>
        <View style={styles.topInfoCol}>
          <View style={styles.phoneTitleRow}>
            <Text style={styles.phoneTitle}>On this phone</Text>
            <View style={styles.readOnlyBadge}>
              <Ionicons name="lock-closed-outline" size={11} color="#475569" />
              <Text style={styles.readOnlyTxt}>Read-only</Text>
            </View>
          </View>
          <Text style={styles.syncSub}>{syncText}</Text>
        </View>
      </View>

      <View style={styles.kpiRow}>
        <View style={styles.kpiBox}>
          <Text style={styles.kpiVal}>{totalTables}</Text>
          <Text style={styles.kpiLbl}>Tables</Text>
        </View>
        <View style={styles.kpiBox}>
          <Text style={styles.kpiVal}>{totalRecords}</Text>
          <Text style={styles.kpiLbl}>Records</Text>
        </View>
        <View style={styles.kpiBox}>
          <Text style={styles.kpiVal}>{totalSizeLabel}</Text>
          <Text style={styles.kpiLbl}>Size</Text>
        </View>
      </View>

      <View style={styles.tablesBreakdownBox}>
        {tableStats.map((tbl, idx) => (
          <Pressable
            key={tbl.key}
            onPress={() => onSelectTable(tbl.key)}
            style={({ pressed }) => [
              styles.tblRow,
              idx === tableStats.length - 1 && styles.tblRowLast,
              pressed && { opacity: 0.72 },
            ]}
          >
            <View style={styles.tblTop}>
              <Ionicons name="grid-outline" size={15} color="#475569" />
              <Text style={styles.tblName}>{tbl.label}</Text>
              <Text style={styles.tblMeta}>{`${tbl.rows} rows · ${tbl.sizeLabel}`}</Text>
              <Ionicons name="chevron-forward" size={14} color="#94A3B8" />
            </View>
            <View style={styles.barTrack}>
              {tbl.ratio > 0 && (
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.max(4, Math.round(tbl.ratio * 100))}%`,
                      backgroundColor: accent.primary,
                    },
                  ]}
                />
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
});

const TAB_ITEMS: { key: DataTableTab; label: string }[] = [
  { key: 'habits', label: 'Habits' },
  { key: 'logs', label: 'Logs' },
  { key: 'notes', label: 'Notes' },
  { key: 'history', label: 'History' },
];

export const YourDataTableExplorer: React.FC<{
  accentColor: AccentColorKey;
  activeTab: DataTableTab;
  searchQuery: string;
  columns: [string, string, string];
  sortCol: 1 | 2 | 3;
  sortDir: SortDirection;
  rows: YourDataRow[];
  totalCount: number;
  rangeLabel: string;
  pageSize: number;
  canPrev: boolean;
  canNext: boolean;
  onSelectTab: (tab: DataTableTab) => void;
  onChangeSearch: (v: string) => void;
  onToggleSort: (col: 1 | 2 | 3) => void;
  onSelectPageSize: (size: number) => void;
  onPrev: () => void;
  onNext: () => void;
}> = React.memo(({
  accentColor,
  activeTab,
  searchQuery,
  columns,
  sortCol,
  sortDir,
  rows,
  rangeLabel,
  pageSize,
  canPrev,
  canNext,
  onSelectTab,
  onChangeSearch,
  onToggleSort,
  onSelectPageSize,
  onPrev,
  onNext,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const [pageMenuOpen, setPageMenuOpen] = useState(false);

  const col1Width = activeTab === 'logs' ? 114 : 172;
  const col2Width = activeTab === 'logs' ? 156 : 112;
  const col3Width = activeTab === 'notes' ? 210 : 114;

  return (
    <View style={styles.explorerWrap}>
      <View style={styles.folderTabsRow}>
        {TAB_ITEMS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                setPageMenuOpen(false);
                onSelectTab(tab.key);
              }}
              style={[styles.folderTab, active && styles.folderTabActive]}
            >
              <Ionicons
                name="grid-outline"
                size={14}
                color={active ? accent.primary : '#64748B'}
              />
              <Text
                style={[
                  styles.folderTabTxt,
                  active && styles.folderTabTxtActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableSearchRow}>
          <Ionicons name="search-outline" size={18} color="#94A3B8" />
          <TextInput
            style={styles.tableSearchInput}
            value={searchQuery}
            onChangeText={onChangeSearch}
            placeholder="Search this table"
            placeholderTextColor="#94A3B8"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => onChangeSearch('')} hitSlop={10}>
              <Ionicons name="close-circle" size={17} color="#94A3B8" />
            </Pressable>
          )}
        </View>

        {rows.length === 0 ? (
          <View style={styles.emptyTableWrap}>
            <Text style={styles.emptyTableTxt}>Nothing here yet</Text>
          </View>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              bounces={false}
            >
              <View>
                <View style={styles.tableHeadRow}>
                  <View style={styles.dotCell} />
                  <Pressable
                    onPress={() => onToggleSort(1)}
                    style={[styles.headCell, { width: col1Width }]}
                  >
                    <Text style={styles.colHeadTxt}>{columns[0]}</Text>
                    <Ionicons
                      name="swap-vertical-outline"
                      size={12}
                      color={sortCol === 1 ? accent.primary : '#94A3B8'}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => onToggleSort(2)}
                    style={[styles.headCell, { width: col2Width }]}
                  >
                    <Text style={styles.colHeadTxt}>{columns[1]}</Text>
                    <Ionicons
                      name="swap-vertical-outline"
                      size={12}
                      color={sortCol === 2 ? accent.primary : '#94A3B8'}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => onToggleSort(3)}
                    style={[styles.headCell, styles.lastCell, { width: col3Width }]}
                  >
                    <Text style={styles.colHeadTxt}>{columns[2]}</Text>
                    {sortCol === 3 && (
                      <Ionicons
                        name={sortDir === 'asc' ? 'arrow-up' : 'arrow-down'}
                        size={11}
                        color={accent.primary}
                      />
                    )}
                  </Pressable>
                </View>

                {rows.map((row) => (
                  <View key={row.id} style={styles.dataRow}>
                    <View style={styles.dotCell}>
                      <View style={styles.rowDot} />
                    </View>
                    <View style={[styles.bodyCell, { width: col1Width }]}>
                      <Text style={styles.cellCol1} numberOfLines={1}>
                        {row.col1}
                      </Text>
                    </View>
                    <View style={[styles.bodyCell, { width: col2Width }]}>
                      <Text style={styles.cellCol2} numberOfLines={1}>
                        {row.col2}
                      </Text>
                    </View>
                    <View style={[styles.bodyCell, styles.lastCell, { width: col3Width }]}>
                      <Text style={styles.cellCol3} numberOfLines={1}>
                        {row.col3}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View style={styles.paginationFooter}>
              <View style={styles.pageDropWrap}>
                {pageMenuOpen && (
                  <View style={styles.dropdownMenu}>
                    {PAGE_SIZE_OPTIONS.map((opt) => {
                      const active = pageSize === opt;
                      return (
                        <Pressable
                          key={opt}
                          onPress={() => {
                            setPageMenuOpen(false);
                            onSelectPageSize(opt);
                          }}
                          style={({ pressed }) => [
                            styles.dropdownItem,
                            active && { backgroundColor: accent.tint },
                            pressed && { opacity: 0.75 },
                          ]}
                        >
                          <Text
                            style={[
                              styles.dropdownTxt,
                              active && { color: accent.primary, fontWeight: '700' },
                            ]}
                          >
                            {`${opt} / page`}
                          </Text>
                          {active && (
                            <Ionicons name="checkmark" size={14} color={accent.primary} />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                <Pressable
                  onPress={() => setPageMenuOpen((prev) => !prev)}
                  style={({ pressed }) => [
                    styles.pageSizeBtn,
                    pageMenuOpen && { borderColor: accent.primary, borderWidth: 1 },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.pageSizeTxt}>{`${pageSize} / page`}</Text>
                  <Ionicons
                    name={pageMenuOpen ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color="#475569"
                  />
                </Pressable>
              </View>

              <Text style={styles.rangeTxt}>{rangeLabel}</Text>

              <View style={styles.pageArrows}>
                <Pressable
                  disabled={!canPrev}
                  onPress={() => {
                    setPageMenuOpen(false);
                    onPrev();
                  }}
                  style={[styles.pageArrowBtn, !canPrev && { opacity: 0.45 }]}
                >
                  <Ionicons name="chevron-back" size={16} color="#475569" />
                </Pressable>
                <Pressable
                  disabled={!canNext}
                  onPress={() => {
                    setPageMenuOpen(false);
                    onNext();
                  }}
                  style={[styles.pageArrowBtn, !canNext && { opacity: 0.45 }]}
                >
                  <Ionicons name="chevron-forward" size={16} color="#475569" />
                </Pressable>
              </View>
            </View>
          </>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 16,
    overflow: 'hidden',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  dbSquircle: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topInfoCol: { flex: 1 },
  phoneTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  phoneTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  readOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F1F3F8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  readOnlyTxt: { fontSize: 11.5, fontWeight: '500', color: '#475569' },
  syncSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kpiBox: { flex: 1, backgroundColor: '#F4F5F9', borderRadius: 14, padding: 12 },
  kpiVal: { fontSize: 20, fontWeight: '700', color: '#0F172A' },
  kpiLbl: { fontSize: 12, color: '#64748B', marginTop: 2 },
  tablesBreakdownBox: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
  },
  tblRow: {
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F4F9',
    gap: 7,
  },
  tblRowLast: { borderBottomWidth: 0 },
  tblTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tblName: { flex: 1, fontSize: 14, fontWeight: '600', color: '#0F172A' },
  tblMeta: { fontSize: 12.5, color: '#64748B' },
  barTrack: { height: 4, borderRadius: 2, backgroundColor: '#EEF1F7', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 2 },
  explorerWrap: { marginTop: 18 },
  folderTabsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    marginBottom: -1,
    zIndex: 2,
  },
  folderTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    backgroundColor: '#EDEFF5',
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#E5E8F0',
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
  },
  folderTabActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#ECEFF6',
    paddingVertical: 11,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
  },
  folderTabTxt: { fontSize: 13, fontWeight: '500', color: '#64748B' },
  folderTabTxtActive: { fontWeight: '700', color: '#0F172A' },
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderTopRightRadius: 14,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    zIndex: 1,
  },
  tableSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F4F9',
  },
  tableSearchInput: { flex: 1, fontSize: 14.5, color: '#0F172A', paddingVertical: 0 },
  emptyTableWrap: { paddingVertical: 44, alignItems: 'center', justifyContent: 'center' },
  emptyTableTxt: { fontSize: 14.5, color: '#64748B' },
  tableHeadRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#F7F8FC',
    borderBottomWidth: 1,
    borderBottomColor: '#ECEFF6',
  },
  dotCell: {
    width: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#ECEFF6',
  },
  rowDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E1' },
  headCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: '#ECEFF6',
  },
  bodyCell: {
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 13,
    borderRightWidth: 1,
    borderRightColor: '#ECEFF6',
  },
  lastCell: {
    borderRightWidth: 0,
  },
  colHeadTxt: { fontSize: 12.5, fontWeight: '600', color: '#64748B' },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F4F9',
  },
  cellCol1: { fontSize: 13.5, fontWeight: '600', color: '#0F172A' },
  cellCol2: { fontSize: 13.5, color: '#334155' },
  cellCol3: { fontSize: 13, color: '#334155' },
  paginationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    position: 'relative',
  },
  pageDropWrap: {
    position: 'relative',
    zIndex: 20,
  },
  dropdownMenu: {
    position: 'absolute',
    bottom: 42,
    left: 0,
    width: 136,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E8F0',
    padding: 5,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 10,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 9,
  },
  dropdownTxt: {
    fontSize: 13,
    fontWeight: '500',
    color: '#334155',
  },
  pageSizeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F4F8',
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 10,
  },
  pageSizeTxt: { fontSize: 12.5, fontWeight: '500', color: '#334155' },
  rangeTxt: { fontSize: 12.5, color: '#64748B' },
  pageArrows: { flexDirection: 'row', gap: 8 },
  pageArrowBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
