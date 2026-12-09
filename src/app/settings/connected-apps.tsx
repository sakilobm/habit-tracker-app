import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SettingsHeader } from '../../components/settings/SettingsHeader';
import { ConnectedAppCard } from '../../components/settings/ConnectedAppsWidgets';
import { useConnectedAppsScreen } from '../../features/settings/hooks/useConnectedAppsScreen';
import {
  HEALTH_CONNECT_METRICS,
  LOCATION_METRICS,
  USAGE_ACCESS_METRICS,
} from '../../features/settings/constants/supportAndAboutData';

/**
 * Declarative Connected Apps View Shell (< 150 lines)
 */
export default function ConnectedAppsScreen() {
  const insets = useSafeAreaInsets();
  const {
    accentColor,
    connectedApps,
    expandedApp,
    toggleConnection,
    toggleExpandMetrics,
  } = useConnectedAppsScreen();

  return (
    <View style={styles.container}>
      <SettingsHeader title="Connected Apps" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ConnectedAppCard
          title="Health Connect"
          iconType="health"
          connected={connectedApps.healthConnect}
          statusText={
            connectedApps.healthConnect
              ? 'Connected · Reading daily metrics'
              : "Health Connect isn't installed"
          }
          description="Reads daily totals from Health Connect (activity, sleep, vitals, nutrition) to log habits automatically. Read-only; nothing is written back."
          metrics={HEALTH_CONNECT_METRICS}
          expanded={expandedApp === 'healthConnect'}
          accentColor={accentColor}
          onToggleConnect={() => toggleConnection('healthConnect')}
          onToggleMetrics={() => toggleExpandMetrics('healthConnect')}
        />

        <ConnectedAppCard
          title="Usage access"
          iconType="phone"
          connected={connectedApps.usageAccess}
          statusText={connectedApps.usageAccess ? 'Connected · Device only' : 'Off'}
          description="Reads app time, screen time and unlocks from Android usage stats to log habits automatically. Read on this device only."
          metrics={USAGE_ACCESS_METRICS}
          expanded={expandedApp === 'usageAccess'}
          accentColor={accentColor}
          onToggleConnect={() => toggleConnection('usageAccess')}
          onToggleMetrics={() => toggleExpandMetrics('usageAccess')}
        />

        <ConnectedAppCard
          title="Location"
          iconType="location"
          connected={connectedApps.location}
          statusText={connectedApps.location ? 'Connected · Geofences active' : 'Off'}
          description="Uses system geofences around your places to log visits and time on site. Records arrivals and departures, never your route."
          metrics={LOCATION_METRICS}
          expanded={expandedApp === 'location'}
          accentColor={accentColor}
          onToggleConnect={() => toggleConnection('location')}
          onToggleMetrics={() => toggleExpandMetrics('location')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F7FB' },
  scrollContent: { padding: 16, gap: 16 },
});
