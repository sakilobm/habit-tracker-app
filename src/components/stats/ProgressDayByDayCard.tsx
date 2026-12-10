import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from '../common/ThemedText';
import Svg, { Line } from 'react-native-svg';
import { DayBarItem } from '../../features/stats/hooks/useProgressStats';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';

interface ProgressDayByDayCardProps {
  title?: string;
  showDashedBaseline?: boolean;
  bars: DayBarItem[];
  averagePct: number;
  selectedBarKey: string | null;
  onSelectBar: (key: string | null) => void;
}

const BAR_TRACK_HEIGHT = 152;

/**
 * Progress Card 4: Day-by-Day / Week-by-Week Vertical Capsule Bar Chart
 * Always renders the horizontal dotted average line at exact `averagePct%` height,
 * plus change indicator dots under day labels when habits started/changed on that day.
 */
export const ProgressDayByDayCard: React.FC<ProgressDayByDayCardProps> = React.memo(({
  title = 'Day by day',
  showDashedBaseline = true,
  bars,
  averagePct,
  selectedBarKey,
  onSelectBar,
}) => {
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const selectedBar = bars.find((b) => b.key === selectedBarKey) || null;
  const barWidth = bars.length > 8 ? 14 : 24;

  const clampedAvg = Math.max(0, Math.min(100, averagePct));
  const avgLineY = BAR_TRACK_HEIGHT - (clampedAvg / 100) * BAR_TRACK_HEIGHT;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.cardTitle}>{title}</Text>
          {selectedBar && (
            <Text style={[styles.selectedInfo, { color: accent.primary }]}>
              {selectedBar.label}: {selectedBar.completedCount}/{selectedBar.dueCount} done ({selectedBar.percentage}%)
            </Text>
          )}
        </View>

        <View style={styles.avgRight}>
          <Text style={styles.avgPct}>{averagePct}%</Text>
          <Text style={styles.avgLabel}>average</Text>
        </View>
      </View>

      <View style={styles.barsWrapper}>
        {/* Dotted Horizontal Average Reference Line overlaid across capsule bar area */}
        {showDashedBaseline && (
          <View style={styles.avgOverlay} pointerEvents="none">
            <Svg width="100%" height={BAR_TRACK_HEIGHT}>
              <Line
                x1="0"
                y1={avgLineY}
                x2="100%"
                y2={avgLineY}
                stroke="#94A3B8"
                strokeWidth={1.4}
                strokeDasharray="4 4"
              />
            </Svg>
          </View>
        )}

        <View style={styles.barsRow}>
          {bars.map((bar) => {
            const isSelected = bar.key === selectedBarKey;
            const fillHeightPct = Math.max(0, Math.min(100, bar.percentage));

            return (
              <TouchableOpacity
                key={bar.key}
                style={styles.barCol}
                onPress={() => onSelectBar(isSelected ? null : bar.key)}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.barTrack,
                    { width: barWidth, borderRadius: barWidth / 2 },
                    isSelected && { borderWidth: 1.5, borderColor: accent.primary },
                  ]}
                >
                  {fillHeightPct > 0 && (
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${fillHeightPct}%`,
                          borderRadius: barWidth / 2,
                          backgroundColor: accent.primary,
                        },
                      ]}
                    />
                  )}
                </View>

                <Text
                  style={[
                    styles.barLabel,
                    bar.isToday && { color: accent.primary, fontWeight: '700' },
                    isSelected && styles.barLabelSelected,
                  ]}
                >
                  {bar.label}
                </Text>

                <View style={styles.dotSlot}>
                  {bar.hasEventDot && <View style={styles.eventDot} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1.5,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#0F172A',
  },
  selectedInfo: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  avgRight: {
    alignItems: 'flex-end',
  },
  avgPct: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  avgLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  barsWrapper: {
    position: 'relative',
  },
  avgOverlay: {
    position: 'absolute',
    top: 0,
    left: 2,
    right: 2,
    height: BAR_TRACK_HEIGHT,
    zIndex: 2,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
  },
  barTrack: {
    height: BAR_TRACK_HEIGHT,
    backgroundColor: '#EFEFF5',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 10,
  },
  barFill: {
    width: '100%',
  },
  barLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  barLabelSelected: {
    color: '#0F172A',
    fontWeight: '700',
  },
  dotSlot: {
    height: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#64748B',
  },
});
