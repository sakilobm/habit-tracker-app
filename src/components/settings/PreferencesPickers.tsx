import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet, Modal, Pressable, ScrollView, FlatList, Dimensions } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import {
  ACCENT_PALETTES,
  AccentColorKey,
  AccentDefinition,
  FirstDayOfWeek,
  HeaderCollapseMode,
  HomeCardStyle,
  NavBarCorners,
  NavBarCurve,
  NavBarStyle,
} from '../../features/settings/stores/settingsStore';
import {
  CARD_STYLE_PRESETS,
  CardStylePreset,
  FIRST_DAY_OPTIONS,
  HEADER_COLLAPSE_OPTIONS,
  NAV_BAR_CORNERS_OPTIONS,
  NAV_BAR_CURVE_OPTIONS,
  NAV_BAR_STYLE_OPTIONS,
  PreferenceSheetType,
  RadioSheetOption,
} from '../../features/settings/constants/preferenceOptions';
import { getCardPresetAppearance, HabitCardSurfaceDecor } from '../home/HabitCardSurface';

const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * 0.85);

interface PreferencesPickersProps {
  activeSheet: PreferenceSheetType;
  accentColor: AccentColorKey;
  cardStyle: HomeCardStyle;
  headerCollapse: HeaderCollapseMode;
  navBarStyle: NavBarStyle;
  navBarCurve: NavBarCurve;
  navBarCorners: NavBarCorners;
  firstDayOfWeek: FirstDayOfWeek;
  onSelectCardStyle: (val: HomeCardStyle) => void;
  onSelectHeaderCollapse: (val: HeaderCollapseMode) => void;
  onSelectNavBarStyle: (val: NavBarStyle) => void;
  onSelectNavBarCurve: (val: NavBarCurve) => void;
  onSelectNavBarCorners: (val: NavBarCorners) => void;
  onSelectFirstDay: (val: FirstDayOfWeek) => void;
  onClose: () => void;
}

const SHEET_HEADER_META: Record<
  Exclude<PreferenceSheetType, null>,
  { title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  cardStyle: { title: 'Card style', subtitle: 'Look of each habit card', icon: 'grid-outline' },
  headerCollapse: { title: 'Header collapse', subtitle: 'How the top bar closes as you scroll', icon: 'browsers-outline' },
  navBarStyle: { title: 'Nav bar style', subtitle: 'Look of the bottom bar', icon: 'tablet-landscape-outline' },
  navBarCurve: { title: 'Flat bar curve', subtitle: 'Shape around the + button', icon: 'pulse-outline' },
  navBarCorners: { title: 'Flat bar corners', subtitle: 'Top corners of the bar', icon: 'crop-outline' },
  firstDayOfWeek: { title: 'First day of week', subtitle: 'Start of your calendar week', icon: 'calendar-outline' },
};

const CardStylePreviewRow: React.FC<{
  preset: CardStylePreset;
  isSelected: boolean;
  accent: AccentDefinition;
  onSelect: () => void;
}> = React.memo(({ preset, isSelected, accent, onSelect }) => {
  const surface = getCardPresetAppearance(preset.id, accent);

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.cardPresetBox,
        isSelected && { borderColor: accent.primary, borderWidth: 1.6 },
        pressed && { opacity: 0.86 },
      ]}
    >
      <View style={[styles.cardPresetHeader, isSelected && { backgroundColor: accent.primary }]}>
        <Text style={[styles.cardPresetTitle, isSelected && { color: '#FFFFFF' }]}>
          {preset.title}
        </Text>
        <Text style={[styles.cardPresetSubtitle, isSelected && { color: 'rgba(255,255,255,0.88)' }]} numberOfLines={1}>
          {preset.subtitle}
        </Text>
        {isSelected && <Ionicons name="checkmark" size={16} color="#FFFFFF" style={styles.cardPresetCheck} />}
      </View>

      <View
        style={[
          surface.isGlassTray ? styles.cardPresetStageGlass : styles.cardPresetStageFlat,
          isSelected && !surface.isGlassTray && { backgroundColor: '#FFFFFF' },
        ]}
      >
        <View
          style={[
            styles.miniHabitCard,
            surface.container,
            surface.isCompact && styles.miniHabitCardCompact,
            !surface.isGlassTray && styles.miniHabitCardDocked,
            isSelected && !surface.isGlassTray && styles.miniHabitCardSelected,
          ]}
        >
          <HabitCardSurfaceDecor cardStyle={preset.id} accent={accent} uid={`prev_${preset.id}`} />

          <View
            style={[
              styles.miniIconBox,
              surface.isCompact && styles.miniIconBoxCompact,
              {
                backgroundColor: surface.useFilledIcon ? accent.primary : accent.tint,
              },
              surface.iconHalo && {
                shadowColor: accent.primary,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.38,
                shadowRadius: 9,
                elevation: 5,
              },
            ]}
          >
            <Ionicons
              name="walk-outline"
              size={surface.isCompact ? 18 : 20}
              color={surface.useFilledIcon ? '#FFFFFF' : accent.primary}
            />
          </View>

          <View style={styles.miniCardBody}>
            <Text style={styles.miniCardTitle} numberOfLines={1}>
              Morning run
            </Text>

            {surface.metaMode === 'full' && (
              <View style={styles.miniMetaRow}>
                <View style={styles.miniMetaItem}>
                  <Ionicons name="flash-outline" size={12} color="#475569" />
                  <Text style={styles.miniMetaText}>5d</Text>
                </View>
                <Text style={styles.miniMetaSep}>|</Text>
                <View style={styles.miniMetaItem}>
                  <Ionicons name="disc-outline" size={12} color="#475569" />
                  <Text style={styles.miniMetaText}>80%</Text>
                </View>
                <Text style={styles.miniMetaSep}>|</Text>
                <View style={styles.miniMetaItem}>
                  <Ionicons name="repeat-outline" size={12} color="#475569" />
                  <Text style={styles.miniMetaText} numberOfLines={1}>Daily</Text>
                </View>
              </View>
            )}

            {surface.metaMode === 'chips' && (
              <View style={styles.miniChipsRow}>
                <View style={styles.miniPillChip}>
                  <Ionicons name="flash-outline" size={10} color="#475569" />
                  <Text style={styles.miniChipText}>5d</Text>
                </View>
                <View style={styles.miniPillChip}>
                  <Ionicons name="disc-outline" size={10} color="#475569" />
                  <Text style={styles.miniChipText}>80%</Text>
                </View>
                <View style={styles.miniPillChip}>
                  <Ionicons name="repeat-outline" size={10} color="#475569" />
                  <Text style={styles.miniChipText}>Daily</Text>
                </View>
              </View>
            )}

            {surface.metaMode === 'schedule_only' && (
              <View style={[styles.miniMetaItem, { marginTop: 4 }]}>
                <Ionicons name="repeat-outline" size={12} color="#475569" />
                <Text style={styles.miniMetaText}>Daily</Text>
              </View>
            )}
          </View>

          <View
            style={[
              styles.miniCheckCircle,
              surface.usesTintedCheck && styles.miniCheckCircleTinted,
              preset.id === 'minimal' && styles.miniCheckCircleMinimal,
            ]}
          />
        </View>
      </View>
    </Pressable>
  );
});

const RadioOptionRow: React.FC<{
  option: RadioSheetOption<string>;
  isSelected: boolean;
  accent: AccentDefinition;
  onSelect: () => void;
}> = React.memo(({ option, isSelected, accent, onSelect }) => (
  <Pressable
    onPress={onSelect}
    style={({ pressed }) => [styles.radioRow, pressed && { opacity: 0.72 }]}
  >
    <View style={[styles.radioIconSquircle, isSelected && { backgroundColor: accent.tint }]}>
      <Ionicons
        name={option.icon}
        size={19}
        color={isSelected ? accent.primary : '#1E293B'}
      />
    </View>

    <View style={styles.radioTextCol}>
      <Text style={styles.radioTitle}>{option.title}</Text>
      {Boolean(option.subtitle) && (
        <Text style={styles.radioSubtitle} numberOfLines={1}>
          {option.subtitle}
        </Text>
      )}
    </View>

    <View
      style={[
        styles.radioCircle,
        isSelected && { backgroundColor: accent.primary, borderColor: accent.primary },
      ]}
    >
      {isSelected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
    </View>
  </Pressable>
));

/**
 * Interactive Slide-Up Bottom Sheets for Preferences Pickers
 * Uses virtualized FlatList on the 13-card Card Style sheet for instant opening & smooth scroll.
 */
export const PreferencesPickers: React.FC<PreferencesPickersProps> = React.memo(({
  activeSheet,
  accentColor,
  cardStyle,
  headerCollapse,
  navBarStyle,
  navBarCurve,
  navBarCorners,
  firstDayOfWeek,
  onSelectCardStyle,
  onSelectHeaderCollapse,
  onSelectNavBarStyle,
  onSelectNavBarCurve,
  onSelectNavBarCorners,
  onSelectFirstDay,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(56);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (activeSheet) {
      sheetY.value = 56;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 340, mass: 0.65 });
      sheetOpacity.value = withTiming(1, { duration: 130 });
    }
  }, [activeSheet, sheetY, sheetOpacity]);

  const sheetAnimStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  const renderCardPresetItem = useCallback(
    ({ item }: { item: CardStylePreset }) => (
      <CardStylePreviewRow
        preset={item}
        isSelected={cardStyle === item.id}
        accent={accent}
        onSelect={() => {
          onSelectCardStyle(item.id);
          onClose();
        }}
      />
    ),
    [cardStyle, accent, onSelectCardStyle, onClose]
  );

  if (!activeSheet) return null;

  const headerMeta = SHEET_HEADER_META[activeSheet];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View style={[styles.sheet, sheetAnimStyle]}>
          <View style={styles.handle} />

          <View style={styles.sheetHeaderRow}>
            <View style={styles.headerIconSquircle}>
              <Ionicons name={headerMeta.icon} size={20} color="#1E293B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>{headerMeta.title}</Text>
              <Text style={styles.sheetSubtitle}>{headerMeta.subtitle}</Text>
            </View>
          </View>

          {activeSheet === 'cardStyle' ? (
            <FlatList
              data={CARD_STYLE_PRESETS}
              keyExtractor={(item) => item.id}
              renderItem={renderCardPresetItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              initialNumToRender={6}
              maxToRenderPerBatch={6}
              windowSize={5}
              removeClippedSubviews
            />
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              bounces={false}
            >
              {activeSheet === 'headerCollapse' &&
                HEADER_COLLAPSE_OPTIONS.map((opt) => (
                  <RadioOptionRow
                    key={opt.id}
                    option={opt}
                    isSelected={headerCollapse === opt.id}
                    accent={accent}
                    onSelect={() => {
                      onSelectHeaderCollapse(opt.id);
                      onClose();
                    }}
                  />
                ))}

              {activeSheet === 'navBarStyle' &&
                NAV_BAR_STYLE_OPTIONS.map((opt) => (
                  <RadioOptionRow
                    key={opt.id}
                    option={opt}
                    isSelected={navBarStyle === opt.id}
                    accent={accent}
                    onSelect={() => {
                      onSelectNavBarStyle(opt.id);
                      onClose();
                    }}
                  />
                ))}

              {activeSheet === 'navBarCurve' &&
                NAV_BAR_CURVE_OPTIONS.map((opt) => (
                  <RadioOptionRow
                    key={opt.id}
                    option={opt}
                    isSelected={navBarCurve === opt.id}
                    accent={accent}
                    onSelect={() => {
                      onSelectNavBarCurve(opt.id);
                      onClose();
                    }}
                  />
                ))}

              {activeSheet === 'navBarCorners' &&
                NAV_BAR_CORNERS_OPTIONS.map((opt) => (
                  <RadioOptionRow
                    key={opt.id}
                    option={opt}
                    isSelected={navBarCorners === opt.id}
                    accent={accent}
                    onSelect={() => {
                      onSelectNavBarCorners(opt.id);
                      onClose();
                    }}
                  />
                ))}

              {activeSheet === 'firstDayOfWeek' &&
                FIRST_DAY_OPTIONS.map((opt) => (
                  <RadioOptionRow
                    key={opt.id}
                    option={opt}
                    isSelected={firstDayOfWeek === opt.id}
                    accent={accent}
                    onSelect={() => {
                      onSelectFirstDay(opt.id);
                      onClose();
                    }}
                  />
                ))}
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
    maxHeight: MAX_SHEET_HEIGHT,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  headerIconSquircle: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  sheetSubtitle: { fontSize: 13.5, color: '#64748B', marginTop: 1 },
  scrollContent: { paddingBottom: 12 },
  cardPresetBox: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EBEEF5',
    backgroundColor: '#F3F4F8',
    overflow: 'hidden',
    marginBottom: 12,
  },
  cardPresetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8.5,
    gap: 8,
  },
  cardPresetTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  cardPresetSubtitle: { flex: 1, fontSize: 13, color: '#64748B' },
  cardPresetCheck: { marginLeft: 4 },
  cardPresetStageGlass: {
    paddingHorizontal: 5,
    paddingBottom: 5,
  },
  cardPresetStageFlat: {
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  miniHabitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#E9EDF7',
    overflow: 'hidden',
  },
  miniHabitCardDocked: {
    borderRadius: 14,
    borderBottomLeftRadius: 17,
    borderBottomRightRadius: 17,
  },
  miniHabitCardSelected: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderTopWidth: 0,
  },
  miniHabitCardCompact: {
    paddingVertical: 9,
  },
  miniIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniIconBoxCompact: {
    width: 34,
    height: 34,
    borderRadius: 10,
  },
  miniCardBody: { flex: 1, marginLeft: 12, marginRight: 10 },
  miniCardTitle: { fontSize: 14.5, fontWeight: '600', color: '#0F172A' },
  miniMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  miniMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  miniMetaText: { fontSize: 12, color: '#475569', fontWeight: '500' },
  miniMetaSep: { fontSize: 11, color: '#CBD5E1' },
  miniChipsRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  miniPillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: '#F4F5F9',
    borderWidth: 1,
    borderColor: '#E2E6F0',
  },
  miniChipText: { fontSize: 11, color: '#475569', fontWeight: '500' },
  miniCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F0F2F7',
  },
  miniCheckCircleTinted: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
  },
  miniCheckCircleMinimal: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#E2E6F0',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 13,
  },
  radioIconSquircle: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioTextCol: { flex: 1 },
  radioTitle: { fontSize: 15.5, fontWeight: '500', color: '#0F172A' },
  radioSubtitle: { fontSize: 13, color: '#64748B', marginTop: 1 },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
