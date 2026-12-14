import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, Line, LinearGradient as SvgGrad, Path, Stop } from 'react-native-svg';
import { Text } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';

interface InsightsProps {
  consistencyPct: number;
  consistencyTier: string;
  momentumPoints: number[];
  goalAveragePct: number;
  goalAverageValLabel: string;
  goalTargetLabel: string;
  weekdayPattern: { letter: string; ratio: number; isBest: boolean }[];
  mostActiveWeekday: string;
  accentPrimary: string;
}

const ARC_TICKS = 41;
const RING_TICKS = 22;

function getArcTickColor(idx: number, total: number): string {
  const r = idx / Math.max(1, total - 1);
  if (r < 0.32) return '#DC2626';
  if (r < 0.62) return '#D97706';
  return '#16A34A';
}

/**
 * Insights Analytics Card:
 * 41-Tick Radial Consistency Spectrum, 6-Week Momentum Sparkline, Goal Average Ring & Day Pattern.
 */
export const HabitDetailInsightsCard: React.FC<InsightsProps> = React.memo(
  ({
    consistencyPct,
    consistencyTier,
    momentumPoints,
    goalAveragePct,
    goalAverageValLabel,
    goalTargetLabel,
    weekdayPattern,
    mostActiveWeekday,
    accentPrimary,
  }) => {
    const arcSize = 216;
    const arcCx = arcSize / 2;
    const arcCy = 112;

    const radialArcTicks = useMemo(() => {
      const litCount = Math.round((Math.max(0, Math.min(100, consistencyPct)) / 100) * ARC_TICKS);
      return Array.from({ length: ARC_TICKS }, (_, idx) => {
        // Sweep from -215 deg to +35 deg
        const deg = -215 + (idx / (ARC_TICKS - 1)) * 250;
        const rad = (deg * Math.PI) / 180;
        const isLit = idx < litCount || (consistencyPct > 0 && idx === 0);
        const rIn = isLit ? 68 : 72;
        const rOut = isLit ? 92 : 88;
        return {
          x1: arcCx + Math.cos(rad) * rIn,
          y1: arcCy + Math.sin(rad) * rIn,
          x2: arcCx + Math.cos(rad) * rOut,
          y2: arcCy + Math.sin(rad) * rOut,
          color: getArcTickColor(idx, ARC_TICKS),
          isLit,
        };
      });
    }, [consistencyPct]);

    const goalRingTicks = useMemo(() => {
      const litCount = Math.round((Math.max(0, Math.min(100, goalAveragePct)) / 100) * RING_TICKS);
      const c = 31;
      return Array.from({ length: RING_TICKS }, (_, idx) => {
        const rad = ((idx / RING_TICKS) * 360 - 90) * (Math.PI / 180);
        return {
          x1: c + Math.cos(rad) * 20,
          y1: c + Math.sin(rad) * 20,
          x2: c + Math.cos(rad) * 27,
          y2: c + Math.sin(rad) * 27,
          lit: idx < litCount,
        };
      });
    }, [goalAveragePct]);

    const { linePath, areaPath } = useMemo(() => {
      const w = 116;
      const h = 44;
      const pts = momentumPoints.length > 1 ? momentumPoints : [0, 0, 0, 0, 0, 0];
      const coords = pts.map((val, idx) => ({
        x: 4 + (idx / (pts.length - 1)) * (w - 10),
        y: h - 6 - val * (h - 14),
      }));
      const lPath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      const aPath = `${lPath} L ${coords[coords.length - 1].x} ${h} L ${coords[0].x} ${h} Z`;
      return { linePath: lPath, areaPath: aPath };
    }, [momentumPoints]);

    return (
      <View style={styles.card}>
        <CardPatternBackdrop />
        <Text style={styles.cardTitle}>Insights</Text>

        {/* Radial Consistency Arc */}
        <View style={styles.gaugeCenter}>
          <Svg width={arcSize} height={152}>
            {radialArcTicks.map((t, i) => (
              <Line
                key={i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.color}
                strokeOpacity={t.isLit ? 0.95 : 0.22}
                strokeWidth={t.isLit ? 3.2 : 2.2}
                strokeLinecap="round"
              />
            ))}
          </Svg>

          <View style={styles.gaugeOverlay}>
            <Text style={styles.gaugePct}>{`${consistencyPct}%`}</Text>
            <Text style={styles.gaugeSub}>Consistency</Text>
            <View style={styles.tierPill}>
              <Text style={styles.tierTxt}>{consistencyTier}</Text>
            </View>
          </View>
        </View>

        {/* 2 Sub-Cards: Momentum + Goal Average */}
        <View style={styles.subRow}>
          <View style={styles.subCard}>
            <View style={styles.subHeadRow}>
              <Text style={styles.subTitle}>Momentum</Text>
              <Text style={styles.subMeta}>6 weeks</Text>
            </View>
            <Svg width={120} height={48} style={{ marginTop: 10 }}>
              <Defs>
                <SvgGrad id="momFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={accentPrimary} stopOpacity="0.22" />
                  <Stop offset="1" stopColor={accentPrimary} stopOpacity="0" />
                </SvgGrad>
              </Defs>
              <Path d={areaPath} fill="url(#momFill)" />
              <Path d={linePath} fill="none" stroke={accentPrimary} strokeWidth={2.2} strokeLinecap="round" />
            </Svg>
          </View>

          <View style={styles.subCard}>
            <Text style={styles.subTitle}>Goal average</Text>
            <View style={styles.goalRingRow}>
              <View style={styles.ringBox}>
                <Svg width={62} height={62}>
                  {goalRingTicks.map((t, idx) => (
                    <Line
                      key={idx}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={t.lit ? accentPrimary : '#E2E8F0'}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                    />
                  ))}
                </Svg>
                <Text style={styles.ringCenterPct}>{`${goalAveragePct}%`}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.goalValTxt}>{goalAverageValLabel}</Text>
                <Text style={styles.goalTargetTxt}>{goalTargetLabel}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Day Pattern Card */}
        <View style={styles.patternCard}>
          <View style={styles.patternHead}>
            <Text style={styles.subTitle}>Day pattern</Text>
            <Text style={styles.subMeta}>{`Most active · ${mostActiveWeekday}`}</Text>
          </View>
          <View style={styles.patternBarsRow}>
            {weekdayPattern.map((d, idx) => (
              <View key={idx} style={styles.patternCol}>
                <View style={styles.patternBarWrap}>
                  <View
                    style={[
                      styles.patternCapsule,
                      {
                        height: Math.max(4, Math.round(d.ratio * 14)),
                        backgroundColor: d.isBest ? accentPrimary : '#C7D2FE',
                      },
                    ]}
                  />
                </View>
                <Text style={styles.patternLetter}>{d.letter}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EAECEF',
    overflow: 'hidden',
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  gaugeCenter: { alignItems: 'center', justifyContent: 'center', marginTop: 6, marginBottom: 8 },
  gaugeOverlay: { position: 'absolute', alignItems: 'center', top: 62 },
  gaugePct: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  gaugeSub: { fontSize: 13, color: '#64748B', marginTop: 1 },
  tierPill: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FCE8E8',
  },
  tierTxt: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  subRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  subCard: {
    flex: 1,
    backgroundColor: '#FAFAFD',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EEF0F6',
    padding: 12,
  },
  subHeadRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  subMeta: { fontSize: 11.5, color: '#64748B' },
  goalRingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  ringBox: { width: 62, height: 62, alignItems: 'center', justifyContent: 'center' },
  ringCenterPct: { position: 'absolute', fontSize: 12.5, fontWeight: '800', color: '#0F172A' },
  goalValTxt: { fontSize: 14.5, fontWeight: '800', color: '#0F172A' },
  goalTargetTxt: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
  patternCard: {
    marginTop: 10,
    backgroundColor: '#FAFAFD',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EEF0F6',
    padding: 14,
  },
  patternHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  patternBarsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  patternCol: { flex: 1, alignItems: 'center', gap: 6 },
  patternBarWrap: { height: 14, justifyContent: 'flex-end', alignItems: 'center' },
  patternCapsule: { width: 22, borderRadius: 4 },
  patternLetter: { fontSize: 12, fontWeight: '600', color: '#475569' },
});
