import { useCallback, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { ConnectedAppsState, useSettingsStore } from '../stores/settingsStore';

export type ConnectedAppId = keyof ConnectedAppsState;

/**
 * Headless Hook: Connected Apps Screen
 * Manages Health Connect, Usage access, and Location connection states and expandable metrics drawers.
 */
export function useConnectedAppsScreen() {
  const accentColor = useSettingsStore((s) => s.accentColor);
  const connectedApps = useSettingsStore((s) => s.connectedApps);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const [expandedApp, setExpandedApp] = useState<ConnectedAppId | null>(null);

  const buzz = useCallback(() => {
    if (hapticsEnabled) void Haptics.selectionAsync();
  }, [hapticsEnabled]);

  const toggleConnection = useCallback(
    (appId: ConnectedAppId) => {
      buzz();
      const s = useSettingsStore.getState();
      const next: ConnectedAppsState = {
        ...s.connectedApps,
        [appId]: !s.connectedApps[appId],
      };
      s.updateSetting('connectedApps', next);
    },
    [buzz]
  );

  const toggleExpandMetrics = useCallback(
    (appId: ConnectedAppId) => {
      buzz();
      setExpandedApp((prev) => (prev === appId ? null : appId));
    },
    [buzz]
  );

  return {
    accentColor,
    connectedApps,
    expandedApp,
    toggleConnection,
    toggleExpandMetrics,
  };
}
