import React from 'react';
import { View, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Text } from '../../components/common/ThemedText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { LanguageListCard, LanguageSearchBar } from '../../components/settings/LanguageWidgets';
import { useLanguageScreen } from '../../features/settings/hooks/useLanguageScreen';
import { ACCENT_PALETTES } from '../../features/settings/stores/settingsStore';

/**
 * Declarative Language Picker View Shell (< 150 lines)
 * Matches Reference Screenshot: Search pill, multi-language card with country codes & Done CTA.
 */
export default function LanguageScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    searchQuery,
    setSearchQuery,
    selectedLanguage,
    filteredLanguages,
    selectLanguage,
    handleDone,
  } = useLanguageScreen();

  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.container}>
      <SettingsHeader title="Language" />

      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 88 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LanguageSearchBar value={searchQuery} onChangeText={setSearchQuery} />
        <LanguageListCard
          items={filteredLanguages}
          selectedValue={selectedLanguage}
          accentColor={accentColor}
          onSelect={selectLanguage}
        />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <Pressable
          onPress={handleDone}
          style={({ pressed }) => [
            styles.doneBtn,
            { backgroundColor: accent.primary },
            pressed && { transform: [{ scale: 0.985 }], opacity: 0.92 },
          ]}
        >
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: '#F6F7FB',
  },
  doneBtn: {
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 3,
  },
  doneText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
