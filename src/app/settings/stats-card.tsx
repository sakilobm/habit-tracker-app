import React, { useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  StatsAccordionHeader,
  StatsCornersSelector,
  StatsStyleOptionCard,
  StatsWidthSelector,
} from '../../components/settings/StatsCardWidgets';
import { STATS_CARD_STYLES, StatsCardStyleMeta } from '../../features/settings/constants/preferenceOptions';
import { useStatsCardSettings } from '../../features/settings/hooks/useStatsCardSettings';

/**
 * Declarative Stats Card View Shell (< 150 lines)
 * Single-select Style picker + collapsible Width & Corners sections with instant tap feedback.
 */
export default function StatsCardScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    selectedStyle,
    statsCardWidth,
    statsCardCorners,
    styleExpanded,
    widthExpanded,
    cornersExpanded,
    stylePillLabel,
    widthPillLabel,
    cornersPillLabel,
    toggleStyleExpanded,
    toggleWidthExpanded,
    toggleCornersExpanded,
    selectStyle,
    selectWidth,
    selectCorners,
  } = useStatsCardSettings();

  const renderStyleItem = useCallback(
    ({ item }: { item: StatsCardStyleMeta }) => (
      <StatsStyleOptionCard
        meta={item}
        isSelected={selectedStyle === item.id}
        accentColor={accentColor}
        onSelect={selectStyle}
      />
    ),
    [selectedStyle, accentColor, selectStyle]
  );

  return (
    <View style={styles.container}>
      <SettingsHeader title="Stats card" />
      <FlatList
        data={styleExpanded ? STATS_CARD_STYLES : []}
        keyExtractor={(item) => item.id}
        extraData={selectedStyle}
        renderItem={renderStyleItem}
        showsVerticalScrollIndicator={false}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={7}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 28 }}
        ListHeaderComponent={
          <StatsAccordionHeader
            title="Style"
            subtitle="Choose how your stats appear on Home"
            pillText={stylePillLabel}
            expanded={styleExpanded}
            onToggle={toggleStyleExpanded}
          />
        }
        ListFooterComponent={
          <View>
            <StatsAccordionHeader
              title="Width"
              subtitle="Edge to edge, or inset"
              pillText={widthPillLabel}
              expanded={widthExpanded}
              onToggle={toggleWidthExpanded}
            />
            {widthExpanded && (
              <StatsWidthSelector
                selectedWidth={statsCardWidth}
                accentColor={accentColor}
                onSelect={selectWidth}
              />
            )}

            <StatsAccordionHeader
              title="Corners"
              subtitle="How the card meets the header"
              pillText={cornersPillLabel}
              expanded={cornersExpanded}
              onToggle={toggleCornersExpanded}
            />
            {cornersExpanded && (
              <StatsCornersSelector
                selectedCorners={statsCardCorners}
                accentColor={accentColor}
                onSelect={selectCorners}
              />
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
