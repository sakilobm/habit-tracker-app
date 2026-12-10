import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppLockGateOverlay } from '../components/common/AppLockGateOverlay';
import { useSettingsStore } from '../features/settings/stores/settingsStore';

/**
 * Root Application Layout
 * Hydrates persistent SQLite app settings and registers tab & settings stack routes.
 */
export default function RootLayout() {
  const hydrateSettings = useSettingsStore((s) => s.hydrateSettings);

  useEffect(() => {
    void hydrateSettings();
  }, [hydrateSettings]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F6F7FB' },
          animation: 'slide_from_right',
          animationDuration: 200,
          freezeOnBlur: true,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="settings/edit-profile" options={{ headerShown: false }} />
        <Stack.Screen name="settings/preferences" options={{ headerShown: false }} />
        <Stack.Screen name="settings/colors" options={{ headerShown: false }} />
        <Stack.Screen name="settings/style" options={{ headerShown: false }} />
        <Stack.Screen name="settings/calendar-hours" options={{ headerShown: false }} />
        <Stack.Screen name="settings/stats-card" options={{ headerShown: false }} />
        <Stack.Screen name="settings/language" options={{ headerShown: false }} />
        <Stack.Screen name="settings/reminders" options={{ headerShown: false }} />
        <Stack.Screen name="settings/categories" options={{ headerShown: false }} />
        <Stack.Screen name="settings/challenges" options={{ headerShown: false }} />
        <Stack.Screen name="settings/challenge-detail" options={{ headerShown: false }} />
        <Stack.Screen name="settings/habit-order" options={{ headerShown: false }} />
        <Stack.Screen name="settings/archived-habits" options={{ headerShown: false }} />
        <Stack.Screen name="settings/habit-reports" options={{ headerShown: false }} />
        <Stack.Screen name="settings/weekly-report" options={{ headerShown: false }} />
        <Stack.Screen name="settings/report-detail" options={{ headerShown: false }} />
        <Stack.Screen name="settings/connected-apps" options={{ headerShown: false }} />
        <Stack.Screen name="settings/import-export" options={{ headerShown: false }} />
        <Stack.Screen name="settings/your-data" options={{ headerShown: false }} />
        <Stack.Screen name="settings/app-lock" options={{ headerShown: false }} />
        <Stack.Screen name="settings/set-password" options={{ headerShown: false }} />
        <Stack.Screen name="settings/account-privacy" options={{ headerShown: false }} />
        <Stack.Screen name="settings/help-center" options={{ headerShown: false }} />
        <Stack.Screen name="settings/about" options={{ headerShown: false }} />
        <Stack.Screen name="settings/feedback" options={{ headerShown: false }} />
      </Stack>
      <AppLockGateOverlay />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3730A3',
  },
});
