import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Rect } from 'react-native-svg';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { ConnectedMetricItem } from '../../features/settings/constants/supportAndAboutData';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

/** Vector emblem matching Android Health Connect two-part pill/heart badge */
const HealthConnectEmblem: React.FC = () => (
  <Svg width={38} height={38} viewBox="0 0 38 38">
    <Path
      d="M11.5 9.5C7.8 9.5 5 12.4 5 16c0 4.5 5.2 8.7 11.2 13.4l.8.6 2-1.6C13.5 23.8 10.5 20.5 10.5 16c0-1.3.9-2.2 2.2-2.2.8 0 1.6.4 2.1 1l2.8-3.3C16.2 10.2 14 9.5 11.5 9.5z"
      fill="#0B3B5B"
    />
    <Path
      d="M26.5 9.5c-2.5 0-4.7.9-6.3 2.3l-8.4 8.1c-1.8 1.7-1.8 4.6 0 6.3 1.7 1.7 4.5 1.7 6.3 0l8.4-8.1c2.8-2.7 3.8-6.4 1.3-8.1-.4-.3-.8-.5-1.3-.5z"
      fill="#2589FF"
    />
    <Rect x={17} y={18} width={5} height={5} rx={2.5} fill="#FFFFFF" />
  </Svg>
);

export const ConnectedAppCard: React.FC<{
  title: string;
  iconType: 'health' | 'phone' | 'location';
  connected: boolean;
  statusText: string;
  description: string;
  metrics: readonly ConnectedMetricItem[];
  expanded: boolean;
  accentColor: AccentColorKey;
  onToggleConnect: () => void;
  onToggleMetrics: () => void;
}> = React.memo(({
  title,
  iconType,
  connected,
  statusText,
  description,
  metrics,
  expanded,
  accentColor,
  onToggleConnect,
  onToggleMetrics,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />

      <View style={styles.topRow}>
        {iconType === 'health' ? (
          <View style={styles.healthIconWrap}>
            <HealthConnectEmblem />
          </View>
        ) : (
          <View style={styles.squircleIcon}>
            <Ionicons
              name={iconType === 'phone' ? 'phone-portrait-outline' : 'location-outline'}
              size={20}
              color={accent.primary}
            />
          </View>
        )}

        <View style={styles.titleCol}>
          <Text style={styles.title}>{title}</Text>
          <Text style={[styles.statusText, connected && { color: '#16A34A', fontWeight: '600' }]}>
            {statusText}
          </Text>
        </View>

        <Pressable
          onPress={onToggleConnect}
          style={({ pressed }) => [
            styles.connectBtn,
            connected
              ? { backgroundColor: accent.tint, borderWidth: 1, borderColor: accent.soft }
              : { backgroundColor: accent.primary },
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Text style={[styles.connectBtnTxt, connected && { color: accent.primary }]}>
            {connected ? 'Connected' : 'Connect'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.desc}>{description}</Text>

      <View style={styles.divider} />

      <Pressable
        onPress={onToggleMetrics}
        style={({ pressed }) => [styles.metricsHeader, pressed && { opacity: 0.72 }]}
      >
        <Text style={styles.metricsLabel}>Available metrics</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countBadgeTxt}>{metrics.length}</Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={17}
          color="#475569"
        />
      </Pressable>

      {expanded && (
        <Animated.View entering={FadeIn.duration(140)} style={styles.metricsList}>
          {metrics.map((metric, idx) => (
            <View
              key={metric.id}
              style={[
                styles.metricRow,
                idx === metrics.length - 1 && styles.metricRowLast,
              ]}
            >
              <View style={styles.metricIconBox}>
                <Ionicons name={metric.icon} size={18} color="#334155" />
              </View>
              <View style={styles.metricTextCol}>
                <Text style={styles.metricTitle}>{metric.title}</Text>
                <Text style={styles.metricSub}>{metric.subtitle}</Text>
              </View>
            </View>
          ))}
        </Animated.View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  healthIconWrap: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  squircleIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#EEF0F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  statusText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 17,
  },
  connectBtn: {
    paddingHorizontal: 18,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectBtnTxt: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  desc: {
    fontSize: 13.5,
    color: '#64748B',
    lineHeight: 19,
    marginTop: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F4F9',
    marginVertical: 13,
  },
  metricsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metricsLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  countBadge: {
    minWidth: 26,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: '#EFF1F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBadgeTxt: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  metricsList: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F4F9',
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F4F9',
  },
  metricRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  metricIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricTextCol: {
    flex: 1,
  },
  metricTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  metricSub: {
    fontSize: 12.5,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 17,
  },
});
