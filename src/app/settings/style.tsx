import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { BackgroundPatternCard, CornerRadiusCard } from '../../components/settings/StylePreviewWidgets';
import { usePreferencesScreen } from '../../features/settings/hooks/usePreferencesScreen';

/**
 * Declarative Style View Shell (< 150 lines)
 * Matches Reference Screenshot 5: Background Pattern selector & live Corner Radius preview slider.
 */
export default function StyleScreen() {
  const insets = useSafeAreaInsets();
  const { state, selectBackgroundPattern, selectCornerRadiusLevel } = usePreferencesScreen();
  const liveRadiusPos = useSharedValue(Math.max(0, Math.min(6, state.cornerRadiusLevel)));

  return (
    <View style={styles.container}>
      <SettingsHeader title="Style" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <BackgroundPatternCard
          selectedPattern={state.backgroundPattern}
          accentColor={state.accentColor}
          radiusLevel={state.cornerRadiusLevel}
          liveRadiusPos={liveRadiusPos}
          onSelectPattern={selectBackgroundPattern}
        />
        <CornerRadiusCard
          radiusLevel={state.cornerRadiusLevel}
          accentColor={state.accentColor}
          liveRadiusPos={liveRadiusPos}
          onChangeLevel={selectCornerRadiusLevel}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
});
