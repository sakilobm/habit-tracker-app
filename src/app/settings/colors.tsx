import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { ColorModeCard, AccentColorCard } from '../../components/settings/ColorsPreviewWidgets';
import { usePreferencesScreen } from '../../features/settings/hooks/usePreferencesScreen';

/**
 * Declarative Colors View Shell (< 150 lines)
 * Matches Reference Screenshot 4: Color Mode (Light/Dark/System) & 6 Accent Color Swatches.
 */
export default function ColorsScreen() {
  const insets = useSafeAreaInsets();
  const { state, selectColorMode, selectAccentColor } = usePreferencesScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Colors" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ColorModeCard
          selectedMode={state.colorMode}
          accentColor={state.accentColor}
          onSelectMode={selectColorMode}
        />
        <AccentColorCard
          selectedAccent={state.accentColor}
          onSelectAccent={selectAccentColor}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
