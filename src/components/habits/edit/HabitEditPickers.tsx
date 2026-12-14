import React, { useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Text, TextInput } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import {
  CATEGORIZED_ICON_SECTIONS,
  COMPARATOR_OPTIONS,
  GoalComparator,
} from '../../../features/habits/constants/habitCreationData';

type FlatRow =
  | { type: 'header'; key: string; label: string; count: number; sectionId: string }
  | { type: 'row'; key: string; icons: string[] };

const ICON_COLS = 5;

function chunkIcons(icons: string[]): string[][] {
  const rows: string[][] = [];
  for (let i = 0; i < icons.length; i += ICON_COLS) {
    rows.push(icons.slice(i, i + ICON_COLS));
  }
  return rows;
}

/**
 * High-Performance Categorized & Searchable Icon Picker Modal (Screenshots 5-10)
 * Renders rows of 5 icons in a virtualized FlatList for instant 60/120 FPS opening & scrolling.
 */
export const CategorizedIconModal: React.FC<{
  visible: boolean;
  selectedIcon: string;
  accentColor: string;
  accentTint: string;
  onSelectIcon: (icon: string) => void;
  onClose: () => void;
}> = React.memo(({ visible, selectedIcon, accentColor, accentTint, onSelectIcon, onClose }) => {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [activeCatId, setActiveCatId] = useState<string>('popular');
  const listRef = useRef<FlatList<FlatRow>>(null);

  const tileSize = Math.floor((windowWidth - 36 - 40) / ICON_COLS);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIZED_ICON_SECTIONS.map((sec) => {
      const icons = q
        ? sec.icons.filter((ic) => ic.replace('-outline', '').replace(/-/g, ' ').includes(q))
        : sec.icons;
      return { ...sec, icons };
    }).filter((sec) => sec.icons.length > 0);
  }, [query]);

  const { flatRows, sectionIndexMap } = useMemo(() => {
    const rows: FlatRow[] = [];
    const idxMap: Record<string, number> = {};
    for (const sec of filteredSections) {
      idxMap[sec.id] = rows.length;
      rows.push({
        type: 'header',
        key: `hdr_${sec.id}`,
        label: sec.label,
        count: sec.icons.length,
        sectionId: sec.id,
      });
      chunkIcons(sec.icons).forEach((chunk, idx) => {
        rows.push({ type: 'row', key: `row_${sec.id}_${idx}`, icons: chunk });
      });
    }
    return { flatRows: rows, sectionIndexMap: idxMap };
  }, [filteredSections]);

  const handlePressCategory = useCallback(
    (catId: string) => {
      void Haptics.selectionAsync();
      setActiveCatId(catId);
      const targetIdx = sectionIndexMap[catId];
      if (targetIdx !== undefined && listRef.current) {
        listRef.current.scrollToIndex({ index: targetIdx, animated: true, viewPosition: 0 });
      }
    },
    [sectionIndexMap]
  );

  const handlePick = useCallback(
    (icon: string) => {
      void Haptics.selectionAsync();
      onSelectIcon(icon);
      onClose();
    },
    [onSelectIcon, onClose]
  );

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.iconSheet, { height: Math.round(windowHeight * 0.84) }]}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <Ionicons name="add-outline" size={22} color="#1E293B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Choose Icon</Text>
              <Text style={styles.sheetSub}>Pick one that fits this habit</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <CardPatternBackdrop />
            <Ionicons name="search-outline" size={18} color="#94A3B8" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search icons, e.g. gym, reading, water"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catTabsRow}
            style={styles.catTabsScroll}
          >
            {CATEGORIZED_ICON_SECTIONS.map((sec) => {
              const active = sec.id === activeCatId;
              return (
                <Pressable
                  key={sec.id}
                  onPress={() => handlePressCategory(sec.id)}
                  style={[
                    styles.catTabPill,
                    active && { backgroundColor: accentTint, borderColor: `${accentColor}44` },
                  ]}
                >
                  <Text
                    style={[
                      styles.catTabLabel,
                      active && { color: accentColor, fontWeight: '700' },
                    ]}
                  >
                    {sec.label}
                  </Text>
                  <View style={[styles.catCountPill, active && { backgroundColor: `${accentColor}1E` }]}>
                    <Text style={[styles.catCountTxt, active && { color: accentColor }]}>
                      {sec.icons.length}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <FlatList
            ref={listRef}
            data={flatRows}
            keyExtractor={(item) => item.key}
            initialNumToRender={12}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onScrollToIndexFailed={() => {}}
            contentContainerStyle={styles.flatContent}
            renderItem={({ item }) => {
              if (item.type === 'header') {
                return (
                  <Text style={styles.secHeader}>
                    {item.label} ({item.count})
                  </Text>
                );
              }
              return (
                <View style={styles.iconRow}>
                  {item.icons.map((ic) => {
                    const active = ic === selectedIcon;
                    return (
                      <Pressable
                        key={ic}
                        onPress={() => handlePick(ic)}
                        style={[
                          styles.iconTile,
                          { width: tileSize, height: tileSize },
                          active && { backgroundColor: accentTint, borderColor: `${accentColor}55` },
                        ]}
                      >
                        <Ionicons
                          name={ic as any}
                          size={22}
                          color={active ? accentColor : '#1E293B'}
                        />
                      </Pressable>
                    );
                  })}
                </View>
              );
            }}
          />
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
});

/**
 * Goal Comparator Selection Sheet (Screenshot 14)
 */
export const ComparatorModal: React.FC<{
  visible: boolean;
  selected: GoalComparator;
  accentColor: string;
  onSelect: (cmp: GoalComparator) => void;
  onClose: () => void;
}> = React.memo(({ visible, selected, accentColor, onSelect, onClose }) => {
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.cmpSheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.iconSquare}>
              <Ionicons name="swap-horizontal-outline" size={21} color="#1E293B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Comparator</Text>
              <Text style={styles.sheetSub}>Pick how the value should be compared</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={styles.cmpBox}>
            <CardPatternBackdrop />
            {COMPARATOR_OPTIONS.map((opt, idx) => {
              const active = opt.id === selected;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    onSelect(opt.id);
                    onClose();
                  }}
                  style={[styles.cmpRow, idx > 0 && styles.cmpDivider]}
                >
                  <Text style={[styles.cmpSymbol, { color: accentColor }]}>{opt.symbol}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cmpTitle}>{opt.title}</Text>
                    <Text style={styles.cmpSub}>{opt.subtitle}</Text>
                  </View>
                  {active && (
                    <Ionicons name="checkmark-circle" size={23} color={accentColor} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.38)' },
  backdrop: { flex: 1 },
  iconSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  cmpSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 },
  iconSquare: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { fontSize: 17.5, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 1 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F3F4F8',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 46,
    overflow: 'hidden',
  },
  searchInput: { flex: 1, fontSize: 14.5, color: '#0F172A', padding: 0 },
  catTabsScroll: { flexGrow: 0, marginTop: 12, marginBottom: 4 },
  catTabsRow: { gap: 8, paddingRight: 8 },
  catTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catTabLabel: { fontSize: 13, fontWeight: '600', color: '#475569' },
  catCountPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
  },
  catCountTxt: { fontSize: 11.5, fontWeight: '700', color: '#64748B' },
  flatContent: { paddingBottom: 26 },
  secHeader: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#475569',
    marginTop: 16,
    marginBottom: 10,
  },
  iconRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  iconTile: {
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#ECEFF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cmpBox: {
    marginTop: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    overflow: 'hidden',
  },
  cmpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  cmpDivider: { borderTopWidth: 1, borderTopColor: '#ECEFF5' },
  cmpSymbol: { fontSize: 20, fontWeight: '600', width: 22, textAlign: 'center' },
  cmpTitle: { fontSize: 15.5, fontWeight: '700', color: '#0F172A' },
  cmpSub: { fontSize: 12.5, color: '#64748B', marginTop: 2 },
});
