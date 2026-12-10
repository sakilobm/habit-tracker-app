import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  FlatList,
  ScrollView,
  Dimensions,
  useWindowDimensions,
} from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useKeyboardHeight } from '../../features/settings/hooks/useKeyboardHeight';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  HabitCategoryItem,
} from '../../features/settings/stores/settingsStore';
import {
  CATEGORY_COLOR_CHOICES,
  CATEGORY_EXTRA_ICON_CHOICES,
  CATEGORY_ICON_CHOICES,
  POPULAR_CATEGORIES,
  PopularCategoryPreset,
} from '../../features/settings/constants/accountFeatureOptions';
import { CategoriesSheetType, CategoryFilterTab } from '../../features/settings/hooks/useCategoriesScreen';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * 0.85);

const FILTER_TABS: { key: CategoryFilterTab; label: string; heading: string }[] = [
  { key: 'all', label: 'All', heading: 'All Categories' },
  { key: 'active', label: 'Active', heading: 'Active Categories' },
  { key: 'archived', label: 'Archived', heading: 'Archived Categories' },
];

/** Floating 4-tile + dashed "+" empty-state artwork when zero categories exist */
export const CategoriesEmptyState: React.FC<{
  accentColor: AccentColorKey;
  onStartPopular: () => void;
  onCreateOwn: () => void;
}> = React.memo(({ accentColor, onStartPopular, onCreateOwn }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.emptyWrap}>
      <View style={styles.clusterBox}>
        <View style={[styles.haloCircle, { backgroundColor: accent.tint }]} />
        <View style={styles.dashedCenterTile}>
          <Ionicons name="add" size={24} color={accent.primary} />
        </View>
        <View style={[styles.floatTile, styles.floatTL, { backgroundColor: '#EEF0FE', transform: [{ rotate: '-8deg' }] }]}>
          <Ionicons name="heart-outline" size={20} color="#7C83FD" />
        </View>
        <View style={[styles.floatTile, styles.floatTR, { backgroundColor: '#FFEDD5', transform: [{ rotate: '8deg' }] }]}>
          <Ionicons name="book-outline" size={20} color="#EA580C" />
        </View>
        <View style={[styles.floatTile, styles.floatBL, { backgroundColor: '#DCFCE7', transform: [{ rotate: '-6deg' }] }]}>
          <Ionicons name="leaf-outline" size={20} color="#16A34A" />
        </View>
        <View style={[styles.floatTile, styles.floatBR, { backgroundColor: '#FEF3C7', transform: [{ rotate: '6deg' }] }]}>
          <Ionicons name="disc-outline" size={20} color="#D97706" />
        </View>
      </View>

      <Text style={styles.emptyTitle}>No categories yet</Text>
      <Text style={styles.emptySub}>
        Categories keep related habits together. Start with a few popular ones or create your own.
      </Text>

      <Pressable
        onPress={onStartPopular}
        style={({ pressed }) => [
          styles.primaryBtn,
          { backgroundColor: accent.primary },
          pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 },
        ]}
      >
        <Ionicons name="layers-outline" size={18} color="#FFFFFF" />
        <Text style={styles.primaryBtnTxt}>Start with popular categories</Text>
      </Pressable>

      <Pressable
        onPress={onCreateOwn}
        style={({ pressed }) => [
          styles.secondaryBtn,
          pressed && { transform: [{ scale: 0.985 }], opacity: 0.8 },
        ]}
      >
        <Ionicons name="add" size={19} color="#0F172A" />
        <Text style={styles.secondaryBtnTxt}>Create my own</Text>
      </Pressable>
    </View>
  );
});

/** Search Input Bar + All / Active / Archived Filter Pills + Section Heading */
export const CategoriesSearchAndFilterBar: React.FC<{
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  filterTab: CategoryFilterTab;
  onSelectTab: (tab: CategoryFilterTab) => void;
  accentColor: AccentColorKey;
}> = React.memo(({ searchQuery, onChangeSearch, filterTab, onSelectTab, accentColor }) => {
  const accent = ACCENT_PALETTES[accentColor];
  const currentHeading = FILTER_TABS.find((t) => t.key === filterTab)?.heading ?? 'All Categories';

  return (
    <View style={styles.controlsWrap}>
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={19} color="#64748B" />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={onChangeSearch}
          placeholder="Search categories"
          placeholderTextColor="#94A3B8"
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => onChangeSearch('')}
            hitSlop={10}
            style={({ pressed }) => pressed && { opacity: 0.6 }}
          >
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </Pressable>
        )}
      </View>

      <View style={styles.filterRow}>
        {FILTER_TABS.map((tab) => {
          const active = filterTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelectTab(tab.key)}
              style={({ pressed }) => [
                styles.filterPill,
                active && {
                  backgroundColor: accent.tint,
                  borderColor: accent.soft,
                },
                pressed && { opacity: 0.82 },
              ]}
            >
              <Text
                style={[
                  styles.filterPillTxt,
                  active && { color: accent.primary, fontWeight: '600' },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.sectionHeading}>{currentHeading}</Text>
    </View>
  );
});

/** 3-Column Pastel Category Grid with top-right pencil edit badge & live habit counts */
export const CategoriesGrid: React.FC<{
  categories: HabitCategoryItem[];
  filterTab: CategoryFilterTab;
  searchQuery: string;
  getHabitCount: (cat: HabitCategoryItem) => number;
  onEdit: (cat: HabitCategoryItem) => void;
}> = React.memo(({ categories, filterTab, searchQuery, getHabitCount, onEdit }) => {
  const { width: windowWidth } = useWindowDimensions();
  const cardWidth = Math.floor((windowWidth - 32 - 20) / 3);

  if (categories.length === 0) {
    const emptyMsg = searchQuery.trim()
      ? `No categories match "${searchQuery.trim()}".`
      : filterTab === 'archived'
        ? 'No archived categories yet.'
        : 'No active categories available.';

    return (
      <View style={styles.filteredEmptyCard}>
        <Ionicons name="folder-open-outline" size={26} color="#94A3B8" />
        <Text style={styles.filteredEmptyTxt}>{emptyMsg}</Text>
      </View>
    );
  }

  return (
    <View style={styles.gridContainer}>
      {categories.map((cat) => {
        const count = getHabitCount(cat);
        const countLabel = `${count} ${count === 1 ? 'habit' : 'habits'}`;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onEdit(cat)}
            style={({ pressed }) => [
              styles.gridCard,
              { width: cardWidth },
              cat.archived && styles.gridCardArchived,
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            <CardPatternBackdrop />

            <Pressable
              onPress={() => onEdit(cat)}
              hitSlop={8}
              style={({ pressed }) => [styles.cornerEditBadge, pressed && { opacity: 0.65 }]}
            >
              <Ionicons name="pencil-outline" size={13} color="#475569" />
            </Pressable>

            <View style={[styles.gridSquircle, { backgroundColor: cat.bgTint }]}>
              <Ionicons
                name={(cat.icon as keyof typeof Ionicons.glyphMap) || 'layers-outline'}
                size={19}
                color={cat.color}
              />
            </View>

            <Text style={styles.gridName} numberOfLines={1} ellipsizeMode="tail">
              {cat.name}
            </Text>
            <Text style={styles.gridCount} numberOfLines={1}>
              {countLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

export const CategoriesActionSheets: React.FC<{
  activeSheet: CategoriesSheetType;
  accentColor: AccentColorKey;
  editingCategory: HabitCategoryItem | null;
  existingIds: Set<string>;
  selectedPopularIds: string[];
  customName: string;
  customIcon: string;
  customColorIdx: number;
  onChangeCustomName: (v: string) => void;
  onSelectCustomIcon: (icon: string) => void;
  onSelectCustomColor: (idx: number) => void;
  onTogglePopularId: (id: string) => void;
  onConfirmPopular: () => void;
  onConfirmCustom: () => void;
  onSwitchToPopular: () => void;
  onToggleArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}> = React.memo(({
  activeSheet,
  accentColor,
  editingCategory,
  existingIds,
  selectedPopularIds,
  customName,
  customIcon,
  customColorIdx,
  onChangeCustomName,
  onSelectCustomIcon,
  onSelectCustomColor,
  onTogglePopularId,
  onConfirmPopular,
  onConfirmCustom,
  onSwitchToPopular,
  onToggleArchive,
  onDelete,
  onClose,
}) => {
  const { height: windowHeight } = useWindowDimensions();
  const keyboardHeight = useKeyboardHeight(Boolean(activeSheet));
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(64);
  const sheetOpacity = useSharedValue(0);
  const [showMoreIcons, setShowMoreIcons] = useState(false);
  const [showMoreColors, setShowMoreColors] = useState(false);

  useEffect(() => {
    if (activeSheet) {
      setShowMoreIcons(false);
      setShowMoreColors(false);
      sheetY.value = 64;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 320, mass: 0.72 });
      sheetOpacity.value = withTiming(1, { duration: 150 });
    }
  }, [activeSheet, sheetY, sheetOpacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!activeSheet) return null;

  const isEditing = Boolean(editingCategory);
  const canConfirmPopular = selectedPopularIds.length > 0;
  const canConfirmCustom = customName.trim().length > 0;
  const pickedPalette =
    customColorIdx >= 0
      ? CATEGORY_COLOR_CHOICES[customColorIdx] ?? CATEGORY_COLOR_CHOICES[0]
      : editingCategory
        ? { color: editingCategory.color, bgTint: editingCategory.bgTint }
        : CATEGORY_COLOR_CHOICES[0];

  const primaryIcons = CATEGORY_ICON_CHOICES.slice(0, 6);
  const secondRowIcons = CATEGORY_ICON_CHOICES.slice(6, 11);
  const visibleColors = showMoreColors
    ? CATEGORY_COLOR_CHOICES
    : CATEGORY_COLOR_CHOICES.slice(0, 7);

  const renderIconTile = (icon: keyof typeof Ionicons.glyphMap) => {
    const active = customIcon === icon;
    return (
      <Pressable
        key={icon}
        onPress={() => onSelectCustomIcon(icon)}
        style={({ pressed }) => [
          styles.iconChoiceBox,
          active && {
            backgroundColor: pickedPalette.bgTint,
            borderColor: pickedPalette.color,
          },
          pressed && { transform: [{ scale: 0.94 }] },
        ]}
      >
        <Ionicons name={icon} size={20} color={active ? pickedPalette.color : '#0F172A'} />
      </Pressable>
    );
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalRoot, { paddingBottom: keyboardHeight }]}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View
          style={[
            styles.sheet,
            { maxHeight: Math.max(260, windowHeight - keyboardHeight - 40) },
            animStyle,
          ]}
        >
          <View style={styles.handle} />

          {activeSheet === 'popular' && (
            <>
              <View style={styles.sheetHeaderRow}>
                <View style={styles.sheetHeaderIcon}>
                  <Ionicons name="layers-outline" size={20} color="#0F172A" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>Popular categories</Text>
                  <Text style={styles.sheetSub}>Select categories to organize your habits.</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={10}>
                  <Ionicons name="close" size={22} color="#475569" />
                </Pressable>
              </View>

              <FlatList
                data={POPULAR_CATEGORIES}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                style={{ maxHeight: MAX_SHEET_HEIGHT - 170 }}
                renderItem={({ item }: { item: PopularCategoryPreset }) => {
                  const alreadyAdded = existingIds.has(item.id);
                  const checked = alreadyAdded || selectedPopularIds.includes(item.id);
                  return (
                    <Pressable
                      disabled={alreadyAdded}
                      onPress={() => onTogglePopularId(item.id)}
                      style={({ pressed }) => [
                        styles.popularCard,
                        alreadyAdded && { opacity: 0.55 },
                        pressed && { opacity: 0.78 },
                      ]}
                    >
                      <View style={[styles.catSquircle, { backgroundColor: item.bgTint }]}>
                        <Ionicons name={item.icon} size={20} color={item.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.catName}>{item.name}</Text>
                        <Text style={styles.catDesc} numberOfLines={1}>
                          {alreadyAdded ? 'Already added' : item.description}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.checkboxSquare,
                          checked && { backgroundColor: accent.primary, borderColor: accent.primary },
                        ]}
                      >
                        {checked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                      </View>
                    </Pressable>
                  );
                }}
              />

              <Pressable
                disabled={!canConfirmPopular}
                onPress={onConfirmPopular}
                style={[
                  styles.sheetCtaBtn,
                  { backgroundColor: canConfirmPopular ? accent.primary : '#E5E7EB' },
                ]}
              >
                <Text style={[styles.sheetCtaTxt, !canConfirmPopular && { color: '#64748B' }]}>
                  {canConfirmPopular
                    ? `Add ${selectedPopularIds.length} ${selectedPopularIds.length === 1 ? 'category' : 'categories'}`
                    : 'Select categories'}
                </Text>
              </Pressable>
            </>
          )}

          {activeSheet === 'custom' && (
            <ScrollView
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.sheetHeaderRow}>
                <View style={[styles.sheetHeaderIcon, { backgroundColor: pickedPalette.bgTint }]}>
                  <Ionicons
                    name={(customIcon as keyof typeof Ionicons.glyphMap) || 'layers-outline'}
                    size={21}
                    color={pickedPalette.color}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>
                    {isEditing ? 'Edit Category' : 'Category Name'}
                  </Text>
                  <Text style={styles.sheetSub}>
                    {isEditing ? 'Update icon, color, or status' : 'Group similar habits together'}
                  </Text>
                </View>
                {!isEditing && (
                  <Pressable
                    onPress={onSwitchToPopular}
                    style={({ pressed }) => [
                      styles.popularQuickPill,
                      { backgroundColor: accent.tint },
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Ionicons name="sparkles-outline" size={13} color={accent.primary} />
                    <Text style={[styles.popularQuickTxt, { color: accent.primary }]}>Popular</Text>
                  </Pressable>
                )}
              </View>

              <Text style={styles.fieldLabel}>NAME</Text>
              <TextInput
                style={styles.nameInput}
                value={customName}
                onChangeText={onChangeCustomName}
                placeholder="e.g. Productivity"
                placeholderTextColor="#94A3B8"
                autoFocus={!isEditing}
              />

              <Text style={styles.fieldLabel}>PICK AN ICON</Text>
              <View style={styles.iconRow}>{primaryIcons.map(renderIconTile)}</View>

              <View style={styles.iconRow}>
                {secondRowIcons.map(renderIconTile)}
                <Pressable
                  onPress={() => setShowMoreIcons((prev) => !prev)}
                  style={({ pressed }) => [
                    styles.iconChoiceBox,
                    showMoreIcons && {
                      backgroundColor: pickedPalette.bgTint,
                      borderColor: pickedPalette.color,
                    },
                    pressed && { transform: [{ scale: 0.94 }] },
                  ]}
                >
                  <Ionicons
                    name={showMoreIcons ? 'chevron-up' : 'ellipsis-horizontal'}
                    size={19}
                    color={showMoreIcons ? pickedPalette.color : '#0F172A'}
                  />
                </Pressable>
              </View>

              {showMoreIcons && (
                <View style={styles.iconRow}>{CATEGORY_EXTRA_ICON_CHOICES.map(renderIconTile)}</View>
              )}

              <Text style={styles.fieldLabel}>PICK A COLOR</Text>
              <View style={[styles.colorsRow, showMoreColors && styles.colorsRowWrap]}>
                {visibleColors.map((swatch, idx) => {
                  const active = customColorIdx === idx;
                  return (
                    <Pressable
                      key={swatch.color}
                      onPress={() => onSelectCustomColor(idx)}
                      style={[
                        styles.colorRingOuter,
                        active && [
                          styles.colorRingOuterActive,
                          { borderColor: swatch.color },
                        ],
                      ]}
                    >
                      <View
                        style={[
                          styles.colorCircle,
                          active && styles.colorCircleSmall,
                          { backgroundColor: swatch.color },
                        ]}
                      />
                    </Pressable>
                  );
                })}
                <Pressable
                  onPress={() => setShowMoreColors((prev) => !prev)}
                  style={[
                    styles.colorDropper,
                    showMoreColors && {
                      backgroundColor: pickedPalette.bgTint,
                      borderColor: pickedPalette.color,
                      borderWidth: 1.4,
                    },
                  ]}
                >
                  <Ionicons
                    name="eyedrop-outline"
                    size={16}
                    color={showMoreColors ? pickedPalette.color : '#475569'}
                  />
                </Pressable>
              </View>

              {editingCategory && (
                <View style={styles.editActionsRow}>
                  <Pressable
                    onPress={() => onToggleArchive(editingCategory.id)}
                    style={({ pressed }) => [styles.editUtilityBtn, pressed && { opacity: 0.75 }]}
                  >
                    <Ionicons
                      name={editingCategory.archived ? 'refresh-outline' : 'archive-outline'}
                      size={16}
                      color="#334155"
                    />
                    <Text style={styles.editUtilityTxt}>
                      {editingCategory.archived ? 'Restore' : 'Archive'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => onDelete(editingCategory.id)}
                    style={({ pressed }) => [
                      styles.editUtilityBtn,
                      styles.editDeleteBtn,
                      pressed && { opacity: 0.75 },
                    ]}
                  >
                    <Ionicons name="trash-outline" size={16} color="#DC2626" />
                    <Text style={[styles.editUtilityTxt, { color: '#DC2626' }]}>Delete</Text>
                  </Pressable>
                </View>
              )}

              <View style={styles.dualBtnRow}>
                <Pressable onPress={onClose} style={styles.cancelHalfBtn}>
                  <Text style={styles.cancelHalfTxt}>Cancel</Text>
                </Pressable>
                <Pressable
                  disabled={!canConfirmCustom}
                  onPress={onConfirmCustom}
                  style={[
                    styles.continueHalfBtn,
                    { backgroundColor: canConfirmCustom ? pickedPalette.color : '#E5E7EB' },
                  ]}
                >
                  <Text style={[styles.continueHalfTxt, !canConfirmCustom && { color: '#94A3B8' }]}>
                    {isEditing ? 'Save' : 'Continue'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  clusterBox: {
    width: 156,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  haloCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    position: 'absolute',
    opacity: 0.65,
  },
  dashedCenterTile: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#94A3B8',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  floatTile: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  floatTL: { top: 4, left: 10 },
  floatTR: { top: 8, right: 10 },
  floatBL: { bottom: 6, left: 6 },
  floatBR: { bottom: 10, right: 6 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  emptySub: { fontSize: 13.5, color: '#64748B', textAlign: 'center', lineHeight: 20, marginBottom: 22 },
  primaryBtn: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
  secondaryBtn: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E8F0',
  },
  secondaryBtnTxt: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  controlsWrap: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  searchBar: {
    height: 48,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF2',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  filterPill: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterPillTxt: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#475569',
  },
  sectionHeading: {
    fontSize: 15.5,
    fontWeight: '500',
    color: '#0F172A',
    marginTop: 18,
    marginBottom: 12,
  },
  gridContainer: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    padding: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  gridCardArchived: {
    opacity: 0.68,
  },
  cornerEditBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 28,
    height: 26,
    backgroundColor: '#F2F4F8',
    borderBottomLeftRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  gridSquircle: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridName: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  gridCount: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
  },
  filteredEmptyCard: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  filteredEmptyTxt: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  catSquircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catName: { fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
  catDesc: { fontSize: 12.5, color: '#64748B', marginTop: 1 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.42)' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
    maxHeight: MAX_SHEET_HEIGHT,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 14 },
  sheetHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  sheetHeaderIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13, color: '#64748B', marginTop: 1 },
  popularQuickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  popularQuickTxt: {
    fontSize: 12,
    fontWeight: '600',
  },
  popularCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    padding: 12,
    marginBottom: 10,
  },
  checkboxSquare: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: '#EEF0F5',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetCtaBtn: {
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  sheetCtaTxt: { fontSize: 15.5, fontWeight: '600', color: '#FFFFFF' },
  fieldLabel: { fontSize: 11.5, fontWeight: '600', color: '#64748B', letterSpacing: 0.4, marginTop: 8, marginBottom: 8 },
  nameInput: {
    backgroundColor: '#F3F4F8',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 8,
  },
  iconRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  iconChoiceBox: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1.6,
    borderColor: 'transparent',
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  colorsRowWrap: {
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 12,
  },
  colorRingOuter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorRingOuterActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
    elevation: 4,
  },
  colorCircle: { width: 30, height: 30, borderRadius: 15 },
  colorCircleSmall: { width: 24, height: 24, borderRadius: 12 },
  colorDropper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  editUtilityBtn: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F3F4F8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  editDeleteBtn: {
    backgroundColor: '#FEF2F2',
  },
  editUtilityTxt: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#334155',
  },
  dualBtnRow: { flexDirection: 'row', gap: 10 },
  cancelHalfBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelHalfTxt: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  continueHalfBtn: {
    flex: 1.4,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueHalfTxt: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
