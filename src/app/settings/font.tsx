import React, { startTransition, useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import {
  FontFamilySelectorList,
  LiveTypographyPreviewCard,
} from '../../components/settings/FontPreviewWidgets';
import { usePreferencesScreen } from '../../features/settings/hooks/usePreferencesScreen';
import { AppFontId } from '../../theme/typography';

/**
 * Declarative Typography & Font View Shell (< 150 lines)
 * Uses instant local selection + concurrent startTransition so taps feel 0ms crisp with zero frame drops.
 */
export default function FontScreen() {
  const insets = useSafeAreaInsets();
  const { state, selectAppFont } = usePreferencesScreen();
  const [activeFont, setActiveFont] = useState<AppFontId>(state.appFont);

  useEffect(() => {
    setActiveFont(state.appFont);
  }, [state.appFont]);

  const handleSelectFont = useCallback(
    (fontId: AppFontId) => {
      if (fontId === activeFont) return;
      setActiveFont(fontId); // 0ms instant visual feedback on tapped card & live preview
      startTransition(() => {
        selectAppFont(fontId); // Concurrent non-blocking global context propagation + SQLite save
      });
    },
    [activeFont, selectAppFont]
  );

  return (
    <View style={styles.container}>
      <SettingsHeader title="Typography & Font" />

      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 28 }}
        showsVerticalScrollIndicator={false}
      >
        <LiveTypographyPreviewCard
          selectedFont={activeFont}
          accentColor={state.accentColor}
        />

        <FontFamilySelectorList
          selectedFont={activeFont}
          accentColor={state.accentColor}
          onSelectFont={handleSelectFont}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
