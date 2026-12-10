import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Line, Polygon, Rect, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { AccentDefinition, StatsCardStyleId } from '../../features/settings/stores/settingsStore';

export interface StatsVisualData {
  completionPct: number;
  doneCount: number;
  totalCount: number;
  weekAverage: number;
  streakDays: number;
  streakTarget: number;
  bestStreak: number;
  monthAverage: number;
  consistencyScore: number;
  weekDelta: number;
  dayPercentages: number[];
  startLabel: string;
  endLabel: string;
  paceProgress: number;
  strongestDayLabel: string;
}

export const SAMPLE_STATS_VISUAL: StatsVisualData = {
  completionPct: 60,
  doneCount: 3,
  totalCount: 5,
  weekAverage: 92,
  streakDays: 12,
  streakTarget: 14,
  bestStreak: 20,
  monthAverage: 82,
  consistencyScore: 9.2,
  weekDelta: 16,
  dayPercentages: [100, 100, 100, 100, 75, 0, 0],
  startLabel: '6:00 AM',
  endLabel: '10:00 PM',
  paceProgress: 0.54,
  strongestDayLabel: 'Thursdays are your strongest day (88%)',
};

function circleDotSubpath(cx: number, cy: number, r: number): string {
  return `M${(cx - r).toFixed(1)},${cy.toFixed(1)}a${r},${r} 0 1,0 ${(r * 2).toFixed(1)},0a${r},${r} 0 1,0 -${(r * 2).toFixed(1)},0`;
}

function buildDotArcPaths(todayPct: number, weekPct: number, streakPct: number) {
  const cx = 110;
  const cy = 96;
  const spokeCount = 19;
  const rows = [
    { r: 54, dotR: 2.9, pct: streakPct },
    { r: 67, dotR: 3.1, pct: weekPct },
    { r: 80, dotR: 3.3, pct: todayPct },
  ];

  return rows.map((row) => {
    const activeCount = Math.round((Math.max(0, Math.min(100, row.pct)) / 100) * spokeCount);
    let activeD = '';
    let mutedD = '';
    for (let i = 0; i < spokeCount; i++) {
      const deg = 176 - (i * 172) / (spokeCount - 1);
      const rad = (deg * Math.PI) / 180;
      const x = cx + row.r * Math.cos(rad);
      const y = cy - row.r * Math.sin(rad);
      const sub = circleDotSubpath(x, y, row.dotR);
      if (i < activeCount) activeD += sub;
      else mutedD += sub;
    }
    return { activeD, mutedD };
  });
}

function buildHeatmapPaths(accentFill: string) {
  let doneD = '';
  let midD = '';
  let softD = '';
  let emptyD = '';
  // Deterministic 12x7 contribution pattern matching the reference visual
  for (let col = 0; col < 12; col++) {
    for (let row = 0; row < 7; row++) {
      const x = col * 15;
      const y = row * 14;
      const r = 2.6;
      const path = `M${x + r},${y}h${11 - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${11 - 2 * r}a${r},${r} 0 0 1 -${r},${r}h-${11 - 2 * r}a${r},${r} 0 0 1 -${r},-${r}v-${11 - 2 * r}a${r},${r} 0 0 1 ${r},-${r}z`;
      const hash = (col * 7 + row * 3 + col) % 11;
      if (col === 11 && row > 4) emptyD += path;
      else if (hash < 5) doneD += path;
      else if (hash < 8) midD += path;
      else softD += path;
    }
  }
  return { doneD, midD, softD, emptyD, accentFill };
}

const HEATMAP_SAMPLE = buildHeatmapPaths('#7C83FD');

const MiniRing: React.FC<{ size: number; stroke: number; pct: number; color: string; bg?: string; children?: React.ReactNode }> = ({
  size,
  stroke,
  pct,
  color,
  bg = '#E5E7EB',
  children,
}) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={bg} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
};

interface StatsCardVisualProps {
  styleId: StatsCardStyleId;
  data: StatsVisualData;
  accent: AccentDefinition;
  compact?: boolean;
}

/**
 * Unified 16-Style Stats Card Renderer
 * Used by both Home carousel (live SQLite stats) and Settings -> Stats card picker (sample stats)
 * using batched SVG primitives for instant 120 FPS rendering.
 */
export const StatsCardVisual: React.FC<StatsCardVisualProps> = React.memo(({
  styleId,
  data,
  accent,
  compact = false,
}) => {
  const remaining = Math.max(0, data.totalCount - data.doneCount);
  const streakGoalPct = Math.min(100, Math.round((data.streakDays / Math.max(data.streakTarget, 1)) * 100));

  switch (styleId) {
    case 'dots': {
      const arcs = buildDotArcPaths(data.completionPct, data.weekAverage, streakGoalPct);
      const colors = ['#D97706', '#15803D', accent.primary];
      const faints = ['#FDE68A', '#A7F3D0', '#E2E8F0'];
      return (
        <View style={styles.dotsWrap}>
          <View style={styles.dotsSvgBox}>
            <Svg width={220} height={104} viewBox="0 0 220 104">
              {arcs.map((a, idx) => (
                <React.Fragment key={idx}>
                  {a.mutedD.length > 0 && <Path d={a.mutedD} fill={faints[idx]} />}
                  {a.activeD.length > 0 && <Path d={a.activeD} fill={colors[idx]} />}
                </React.Fragment>
              ))}
            </Svg>
            <View style={styles.dotsCenterText}>
              <Text style={[styles.bigPct, compact && { fontSize: 28 }]}>{data.completionPct}</Text>
              <Text style={styles.dotsTodayCap}>% TODAY</Text>
            </View>
          </View>
          <View style={styles.dotsFooterSplit}>
            <View style={styles.dotsFooterHalf}>
              <Text style={styles.smallStatTitle}>This week</Text>
              <View style={styles.miniCapsuleRow}>
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.miniCapBar,
                      { backgroundColor: i < 5 ? '#15803D' : '#E2E8F0' },
                    ]}
                  />
                ))}
              </View>
              <Text style={styles.smallStatVal}>{data.weekAverage}% average</Text>
            </View>
            <View style={styles.vDivider} />
            <View style={styles.dotsFooterHalf}>
              <Text style={styles.smallStatTitle}>Streak</Text>
              <View style={styles.miniCapsuleRow}>
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.miniCapBar,
                      { backgroundColor: i < 6 ? '#D97706' : '#FEF3C7' },
                    ]}
                  />
                ))}
              </View>
              <Text style={styles.smallStatVal}>{data.streakDays} of {data.streakTarget} days</Text>
            </View>
          </View>
        </View>
      );
    }

    case 'classic':
      return (
        <View style={styles.classicRow}>
          <MiniRing size={82} stroke={7.5} pct={data.completionPct} color={accent.primary}>
            <Text style={styles.ringBoldPct}>{data.completionPct}%</Text>
            <Text style={styles.ringSub}>{data.doneCount}/{data.totalCount}</Text>
          </MiniRing>
          <View style={styles.classicCol}>
            <View style={styles.classicTile}>
              <Ionicons name="flame" size={18} color="#EA580C" />
              <View>
                <Text style={styles.classicTileVal}>
                  <Text style={{ color: accent.primary }}>{data.streakDays}</Text> day
                </Text>
                <Text style={styles.classicTileLabel}>streak</Text>
              </View>
            </View>
            <View style={styles.classicTile}>
              <Ionicons name="disc-outline" size={18} color={accent.primary} />
              <View>
                <Text style={styles.classicTileVal}>
                  <Text style={{ color: accent.primary }}>{data.consistencyScore}</Text> score
                </Text>
                <Text style={styles.classicTileLabel}>consistency</Text>
              </View>
            </View>
          </View>
        </View>
      );

    case 'spotlight':
      return (
        <View style={[styles.spotlightBox, { backgroundColor: accent.primary }]}>
          <Text style={styles.spotBigPct}>{data.completionPct}%</Text>
          <Text style={styles.spotSub}>
            {data.doneCount} of {data.totalCount} done · {remaining} to go — keep it up
          </Text>
          <View style={styles.spotSegRow}>
            {Array.from({ length: Math.max(data.totalCount, 3) }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.spotSeg,
                  { backgroundColor: i < data.doneCount ? '#FFFFFF' : 'rgba(255,255,255,0.28)' },
                ]}
              />
            ))}
          </View>
          <View style={styles.spotTilesRow}>
            <View style={styles.spotGlassTile}>
              <Text style={styles.spotTileVal}>🔥 {data.streakDays} days</Text>
              <Text style={styles.spotTileLbl}>Streak</Text>
            </View>
            <View style={styles.spotGlassTile}>
              <Text style={styles.spotTileVal}>{data.weekAverage}%</Text>
              <Text style={styles.spotTileLbl}>This week</Text>
            </View>
            <View style={styles.spotGlassTile}>
              <Text style={styles.spotTileVal}>+{data.weekDelta}%</Text>
              <Text style={styles.spotTileLbl}>vs last week</Text>
            </View>
          </View>
        </View>
      );

    case 'tiles':
      return (
        <View style={styles.tilesRow}>
          <View style={styles.tileBox}>
            <View style={[styles.tileIconBg, { backgroundColor: accent.tint }]}>
              <Ionicons name="checkmark-circle-outline" size={14} color={accent.primary} />
            </View>
            <Text style={styles.tileVal}>{data.doneCount}/{data.totalCount}</Text>
            <Text style={styles.tileLbl}>Today</Text>
            <View style={styles.miniProgressTrack}>
              <View style={[styles.miniProgressFill, { width: `${data.completionPct}%`, backgroundColor: accent.primary }]} />
            </View>
          </View>
          <View style={styles.tileBox}>
            <View style={[styles.tileIconBg, { backgroundColor: '#FFEDD5' }]}>
              <Ionicons name="flame" size={14} color="#EA580C" />
            </View>
            <Text style={styles.tileVal}>{data.streakDays}</Text>
            <Text style={styles.tileLbl}>Day streak</Text>
            <View style={styles.miniProgressTrack}>
              <View style={[styles.miniProgressFill, { width: `${streakGoalPct}%`, backgroundColor: '#C2410C' }]} />
            </View>
          </View>
          <View style={styles.tileBox}>
            <View style={[styles.tileIconBg, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="trending-up" size={14} color="#15803D" />
            </View>
            <Text style={styles.tileVal}>{data.weekAverage}%</Text>
            <Text style={styles.tileLbl}>This week</Text>
            <Text style={styles.tileDeltaText}>↗ +{data.weekDelta}%</Text>
          </View>
        </View>
      );

    case 'split':
      return (
        <View style={{ gap: 10 }}>
          <View style={styles.splitTopRow}>
            <View style={styles.splitHalf}>
              <Text style={styles.splitMuted}>Today</Text>
              <Text style={styles.splitBig}>{data.doneCount}/{data.totalCount}</Text>
              <View style={styles.miniProgressTrack}>
                <View style={[styles.miniProgressFill, { width: `${data.completionPct}%`, backgroundColor: accent.primary }]} />
              </View>
              <Text style={styles.splitFoot}>{remaining} to go</Text>
            </View>
            <View style={styles.vDivider} />
            <View style={styles.splitHalf}>
              <Text style={styles.splitMuted}>Streak 🔥</Text>
              <Text style={styles.splitBig}>{data.streakDays} days</Text>
              <View style={styles.miniProgressTrack}>
                <View style={[styles.miniProgressFill, { width: `${streakGoalPct}%`, backgroundColor: '#C2410C' }]} />
              </View>
              <Text style={styles.splitFoot}>Goal {data.streakTarget} days</Text>
            </View>
          </View>
          <View style={styles.splitBottomPill}>
            <Text style={styles.splitWeekTxt}>
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>{data.weekAverage}%</Text> this week
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              {data.dayPercentages.map((pct, i) => (
                <View
                  key={i}
                  style={[
                    styles.weekDotSmall,
                    pct >= 100
                      ? { backgroundColor: accent.primary }
                      : pct > 0
                        ? { borderWidth: 1.5, borderColor: accent.primary, backgroundColor: accent.tint }
                        : { borderWidth: 1, borderColor: '#CBD5E1' },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      );

    case 'minimal':
      return (
        <View style={styles.minimalRow}>
          <MiniRing size={38} stroke={3.5} pct={data.completionPct} color={accent.primary}>
            <Text style={styles.minimalPct}>{data.completionPct}%</Text>
          </MiniRing>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.minimalTitle}>{data.doneCount} of {data.totalCount} done</Text>
            <Text style={styles.minimalSub}>{remaining} to go — keep it up</Text>
          </View>
          <View style={styles.minimalBadge}><Text style={styles.minimalBadgeTxt}>🔥 {data.streakDays}</Text></View>
          <View style={styles.minimalBadge}><Text style={styles.minimalBadgeTxt}>📈 {data.weekAverage}%</Text></View>
        </View>
      );

    case 'rings':
      return (
        <View style={styles.ringsRow}>
          <View style={{ width: 92, height: 92, justifyContent: 'center', alignItems: 'center' }}>
            <Svg width={92} height={92} viewBox="0 0 92 92">
              <Circle cx={46} cy={46} r={40} stroke="#E5E7EB" strokeWidth={6} fill="none" />
              <Circle cx={46} cy={46} r={40} stroke={accent.primary} strokeWidth={6} strokeDasharray="251" strokeDashoffset={251 * (1 - data.completionPct / 100)} strokeLinecap="round" fill="none" transform="rotate(-90 46 46)" />
              <Circle cx={46} cy={46} r={30} stroke="#E5E7EB" strokeWidth={6} fill="none" />
              <Circle cx={46} cy={46} r={30} stroke="#15803D" strokeWidth={6} strokeDasharray="188" strokeDashoffset={188 * (1 - data.weekAverage / 100)} strokeLinecap="round" fill="none" transform="rotate(-90 46 46)" />
              <Circle cx={46} cy={46} r={20} stroke="#E5E7EB" strokeWidth={6} fill="none" />
              <Circle cx={46} cy={46} r={20} stroke="#C2410C" strokeWidth={6} strokeDasharray="125" strokeDashoffset={125 * (1 - streakGoalPct / 100)} strokeLinecap="round" fill="none" transform="rotate(-90 46 46)" />
            </Svg>
            <Ionicons name="flame" size={14} color="#C2410C" style={{ position: 'absolute' }} />
          </View>
          <View style={{ flex: 1, marginLeft: 14, gap: 9 }}>
            <View style={styles.ringLegendItem}>
              <View style={[styles.ringBarAccent, { backgroundColor: accent.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ringLegendSub}>Today</Text>
                <Text style={styles.ringLegendMain}>{data.doneCount} of {data.totalCount} done</Text>
              </View>
              <Text style={styles.ringLegendPct}>{data.completionPct}%</Text>
            </View>
            <View style={styles.ringLegendItem}>
              <View style={[styles.ringBarAccent, { backgroundColor: '#15803D' }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ringLegendSub}>This week</Text>
                <Text style={styles.ringLegendMain}>{data.weekAverage}% average</Text>
              </View>
              <Text style={[styles.ringLegendPct, { color: '#15803D' }]}>+{data.weekDelta}%</Text>
            </View>
            <View style={styles.ringLegendItem}>
              <View style={[styles.ringBarAccent, { backgroundColor: '#C2410C' }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ringLegendSub}>Next goal</Text>
                <Text style={styles.ringLegendMain}>{data.streakDays} of {data.streakTarget} days</Text>
              </View>
              <Text style={styles.ringLegendPct}>{streakGoalPct}%</Text>
            </View>
          </View>
        </View>
      );

    case 'arc': {
      const segments = 5;
      const filledSegs = Math.round((data.completionPct / 100) * segments);
      return (
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 170, height: 86, justifyContent: 'flex-end', alignItems: 'center' }}>
            <Svg width={170} height={86} viewBox="0 0 170 86" style={StyleSheet.absoluteFill}>
              {Array.from({ length: segments }).map((_, idx) => {
                const gap = 8;
                const segSpan = (180 - gap * (segments - 1)) / segments;
                const a1 = (180 - idx * (segSpan + gap)) * (Math.PI / 180);
                const a2 = (180 - (idx * (segSpan + gap) + segSpan)) * (Math.PI / 180);
                const r = 68;
                const x1 = 85 + r * Math.cos(a1);
                const y1 = 80 - r * Math.sin(a1);
                const x2 = 85 + r * Math.cos(a2);
                const y2 = 80 - r * Math.sin(a2);
                return (
                  <Path
                    key={idx}
                    d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
                    stroke={idx < filledSegs ? accent.primary : '#E2E8F0'}
                    strokeWidth={8}
                    strokeLinecap="round"
                    fill="none"
                  />
                );
              })}
            </Svg>
            <Text style={styles.arcPct}>{data.completionPct}%</Text>
            <Text style={styles.arcSub}>{data.doneCount} of {data.totalCount} done</Text>
          </View>
          <Text style={styles.arcStay}>{remaining} to go — keep it up</Text>
          <View style={styles.arcBottomPill}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.arcPillVal}>🔥 {data.streakDays} days</Text>
              <Text style={styles.arcPillLbl}>Streak</Text>
            </View>
            <View style={styles.vDivider} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.arcPillVal}>📈 {data.weekAverage}%</Text>
              <Text style={styles.arcPillLbl}>This week · +{data.weekDelta}%</Text>
            </View>
          </View>
        </View>
      );
    }

    case 'halo':
      return (
        <View style={{ position: 'relative' }}>
          <LinearGradient
            colors={['rgba(255,255,255,0)', accent.tint, 'rgba(255,255,255,0)']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={[StyleSheet.absoluteFill, { borderRadius: 16 }]}
          />
          <View style={{ alignItems: 'center', marginBottom: 10 }}>
            <Text style={styles.haloHero}>{data.doneCount} <Text style={styles.haloHeroSub}>/ {data.totalCount} done</Text></Text>
            <Text style={styles.arcStay}>{remaining} to go — keep it up</Text>
          </View>
          {[
            { label: 'Today', pct: data.completionPct, color: accent.primary, val: `${data.completionPct}%` },
            { label: 'This week', pct: data.weekAverage, color: '#15803D', val: `${data.weekAverage}% +${data.weekDelta}%` },
            { label: 'Streak goal', pct: streakGoalPct, color: '#C2410C', val: `${data.streakDays}/${data.streakTarget}` },
          ].map((b) => (
            <View key={b.label} style={styles.haloRow}>
              <Text style={styles.haloLbl}>{b.label}</Text>
              <View style={styles.haloTrack}>
                <View style={[styles.haloFill, { width: `${b.pct}%`, backgroundColor: b.color }]} />
              </View>
              <Text style={styles.haloVal}>{b.val}</Text>
            </View>
          ))}
        </View>
      );

    case 'week':
      return (
        <View>
          <View style={styles.weekHead}>
            <View>
              <Text style={styles.weekTitle}>This week</Text>
              <Text style={styles.weekSub}>{data.weekAverage}% average · {data.streakDays}-day streak</Text>
            </View>
            <View style={styles.greenDeltaPill}>
              <Text style={styles.greenDeltaTxt}>↗ +{data.weekDelta}% vs last week</Text>
            </View>
          </View>
          <View style={styles.weekRingsRow}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day, idx) => {
              const pct = data.dayPercentages[idx] ?? 0;
              const isCurrent = idx === 4;
              return (
                <View key={day} style={[styles.weekDayCell, isCurrent && { backgroundColor: accent.tint, borderRadius: 10 }]}>
                  <Text style={styles.weekDayLbl}>{day}</Text>
                  <MiniRing size={26} stroke={2.5} pct={pct} color={accent.primary}>
                    {pct >= 100 && <Ionicons name="checkmark" size={11} color={accent.primary} />}
                  </MiniRing>
                </View>
              );
            })}
          </View>
        </View>
      );

    case 'wave':
      return (
        <View>
          <View style={styles.weekHead}>
            <View>
              <Text style={styles.weekTitle}>This week</Text>
              <Text style={styles.weekSub}>{data.weekAverage}% average</Text>
            </View>
            <View style={styles.greenDeltaPill}>
              <Text style={styles.greenDeltaTxt}>↗ +{data.weekDelta}% vs last week</Text>
            </View>
          </View>
          <Svg width="100%" height={66} viewBox="0 0 280 66" preserveAspectRatio="none">
            <Defs>
              <SvgGrad id="waveArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={accent.primary} stopOpacity="0.24" />
                <Stop offset="1" stopColor={accent.primary} stopOpacity="0" />
              </SvgGrad>
            </Defs>
            <Path d="M 12 28 Q 52 44 96 24 T 192 22 T 268 38" stroke="#CBD5E1" strokeWidth={1.6} strokeDasharray="4 4" fill="none" />
            <Path d="M 12 16 L 146 16 Q 170 28 192 38 L 192 64 L 12 64 Z" fill="url(#waveArea)" />
            <Path d="M 12 16 L 146 16 Q 170 28 192 38" stroke={accent.primary} strokeWidth={2.2} fill="none" />
            {[12, 56, 100, 146, 192].map((x, i) => (
              <Circle key={x} cx={x} cy={i < 4 ? 16 : 38} r={i === 4 ? 4 : 3} fill={i === 4 ? accent.primary : '#FFFFFF'} stroke={accent.primary} strokeWidth={1.8} />
            ))}
          </Svg>
          <View style={styles.waveAxisRow}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <Text key={d} style={styles.waveAxisTxt}>{d}</Text>
            ))}
          </View>
          <Text style={styles.waveFoot}>Today {data.doneCount}/{data.totalCount} · 🔥 {data.streakDays}-day streak</Text>
        </View>
      );

    case 'heatmap':
      return (
        <View>
          <View style={styles.weekHead}>
            <View>
              <Text style={styles.weekTitle}>Last 12 weeks</Text>
              <Text style={styles.weekSub}>84% average · 54 perfect days</Text>
            </View>
            <View style={styles.minimalBadge}><Text style={styles.minimalBadgeTxt}>🔥 {data.streakDays}</Text></View>
          </View>
          <Svg width="100%" height={98} viewBox="0 0 180 98" preserveAspectRatio="xMidYMid meet">
            <Path d={HEATMAP_SAMPLE.doneD} fill={accent.primary} />
            <Path d={HEATMAP_SAMPLE.midD} fill={accent.soft} />
            <Path d={HEATMAP_SAMPLE.softD} fill={accent.tint} />
            <Path d={HEATMAP_SAMPLE.emptyD} fill="#F1F5F9" />
          </Svg>
          <View style={styles.heatmapFooter}>
            <Text style={styles.weekSub}>🏆 Best streak {data.bestStreak} days</Text>
            <Text style={styles.weekSub}>Less · · · · More</Text>
          </View>
        </View>
      );

    case 'pace':
      return (
        <View>
          <View style={styles.paceHeader}>
            <View style={styles.paceIconBox}><Ionicons name="time-outline" size={16} color="#64748B" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.weekTitle}>On pace</Text>
              <Text style={styles.weekSub}>6h 30m left in your day</Text>
            </View>
            <Text style={styles.paceFraction}>{data.doneCount}/{data.totalCount}</Text>
          </View>
          <View style={styles.paceTrack}>
            <View style={[styles.paceFill, { width: `${Math.round(data.paceProgress * 100)}%`, backgroundColor: accent.primary }]} />
            <View style={[styles.pacePin, { left: `${Math.round(data.paceProgress * 100)}%` }]} />
          </View>
          <View style={styles.paceTimes}>
            <Text style={styles.weekSub}>{data.startLabel}</Text>
            <Text style={styles.weekSub}>🔥 {data.streakDays}-day streak</Text>
            <Text style={styles.weekSub}>{data.endLabel}</Text>
          </View>
        </View>
      );

    case 'coach':
      return (
        <View style={{ gap: 8 }}>
          <View style={styles.weekHead}>
            <Text style={styles.weekTitle}>✨ Insights</Text>
            <Text style={styles.weekSub}>Today {data.doneCount}/{data.totalCount}</Text>
          </View>
          {[
            { icon: 'trending-up', bg: '#DCFCE7', fg: '#15803D', text: `${data.weekDelta}% ahead of last week so far` },
            { icon: 'calendar-outline', bg: accent.tint, fg: accent.primary, text: data.strongestDayLabel },
            { icon: 'flame', bg: '#FFEDD5', fg: '#C2410C', text: `${Math.max(1, data.streakTarget - data.streakDays)} more perfect days to a ${data.streakTarget}-day streak` },
          ].map((row) => (
            <View key={row.text} style={styles.coachRow}>
              <View style={[styles.coachIcon, { backgroundColor: row.bg }]}>
                <Ionicons name={row.icon as any} size={13} color={row.fg} />
              </View>
              <Text style={styles.coachTxt} numberOfLines={1}>{row.text}</Text>
            </View>
          ))}
        </View>
      );

    case 'medals':
      return (
        <View style={{ alignItems: 'center' }}>
          <View style={styles.medalsRow}>
            {[
              { days: '7', size: 42, bg: '#D97706', border: '#B45309', txt: '#FFFFFF' },
              { days: `${data.streakTarget}`, size: 54, bg: '#FFFFFF', border: accent.primary, txt: '#0F172A' },
              { days: '21', size: 42, bg: '#F1F5F9', border: '#E2E8F0', txt: '#64748B' },
            ].map((m, idx) => (
              <View key={idx} style={{ width: m.size, height: m.size, justifyContent: 'center', alignItems: 'center' }}>
                <Svg width={m.size} height={m.size} viewBox="0 0 40 40" style={StyleSheet.absoluteFill}>
                  <Polygon points="20,2 37,11 37,29 20,38 3,29 3,11" fill={m.bg} stroke={m.border} strokeWidth={2.5} />
                </Svg>
                <Text style={{ fontSize: idx === 1 ? 14 : 11, fontWeight: '800', color: m.txt }}>{m.days}</Text>
                <Text style={{ fontSize: 6.5, fontWeight: '700', color: idx === 0 ? 'rgba(255,255,255,0.85)' : '#64748B' }}>DAYS</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.weekTitle, { fontSize: 13 }]}>{Math.max(1, data.streakTarget - data.streakDays)} more days to your {data.streakTarget}-day medal</Text>
          <Text style={[styles.weekSub, { marginTop: 2 }]}>Current {data.streakDays} days · Best {data.bestStreak} days · 2 earned</Text>
        </View>
      );

    case 'scorecard':
      return (
        <View style={styles.scoreGrid}>
          <View style={styles.scoreCell}>
            <Text style={styles.scoreLbl}>Today</Text>
            <Text style={styles.scoreVal}>{data.completionPct}%</Text>
            <Text style={styles.scoreSub}>{data.doneCount} of {data.totalCount} done</Text>
          </View>
          <View style={styles.scoreCell}>
            <Text style={styles.scoreLbl}>7 days</Text>
            <Text style={styles.scoreVal}>{data.weekAverage}%</Text>
            <View style={{ height: 3, width: '75%', borderRadius: 2, backgroundColor: accent.primary, marginTop: 4 }} />
          </View>
          <View style={styles.scoreCell}>
            <Text style={styles.scoreLbl}>30 days</Text>
            <Text style={styles.scoreVal}>{data.monthAverage}%</Text>
            <Text style={styles.scoreSub}>Steady pace</Text>
          </View>
          <View style={styles.scoreCell}>
            <Text style={styles.scoreLbl}>Best streak</Text>
            <Text style={styles.scoreVal}>{data.bestStreak}d</Text>
            <Text style={styles.scoreSub}>Current {data.streakDays} days</Text>
          </View>
        </View>
      );
  }
});

const styles = StyleSheet.create({
  dotsWrap: { alignItems: 'center' },
  dotsSvgBox: { width: 220, height: 104, alignItems: 'center', justifyContent: 'flex-end' },
  dotsCenterText: { position: 'absolute', bottom: 8, alignItems: 'center' },
  bigPct: { fontSize: 32, fontWeight: '800', color: '#0F172A', lineHeight: 36 },
  dotsTodayCap: { fontSize: 9, fontWeight: '700', color: '#64748B', letterSpacing: 0.6 },
  dotsFooterSplit: { flexDirection: 'row', width: '100%', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9', marginTop: 4 },
  dotsFooterHalf: { flex: 1, paddingHorizontal: 8 },
  smallStatTitle: { fontSize: 11, fontWeight: '600', color: '#475569', marginBottom: 4 },
  miniCapsuleRow: { flexDirection: 'row', gap: 3, marginBottom: 4 },
  miniCapBar: { flex: 1, height: 14, borderRadius: 3, transform: [{ skewX: '-12deg' }] },
  smallStatVal: { fontSize: 11, fontWeight: '600', color: '#0F172A' },
  vDivider: { width: 1, backgroundColor: '#E2E8F0', marginVertical: 4 },
  classicRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ringBoldPct: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  ringSub: { fontSize: 10.5, color: '#64748B', fontWeight: '600' },
  classicCol: { flex: 1, gap: 8 },
  classicTile: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F4F5F9', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  classicTileVal: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  classicTileLabel: { fontSize: 11, color: '#64748B' },
  spotlightBox: { borderRadius: 18, padding: 14, alignItems: 'center' },
  spotBigPct: { fontSize: 30, fontWeight: '800', color: '#FFFFFF' },
  spotSub: { fontSize: 11.5, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  spotSegRow: { flexDirection: 'row', gap: 4, width: '100%', marginVertical: 10 },
  spotSeg: { flex: 1, height: 4.5, borderRadius: 3 },
  spotTilesRow: { flexDirection: 'row', gap: 8, width: '100%' },
  spotGlassTile: { flex: 1, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 12, padding: 8 },
  spotTileVal: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },
  spotTileLbl: { fontSize: 10, color: 'rgba(255,255,255,0.82)', marginTop: 2 },
  tilesRow: { flexDirection: 'row', gap: 8 },
  tileBox: { flex: 1, backgroundColor: '#F5F6FA', borderRadius: 14, padding: 10 },
  tileIconBg: { width: 24, height: 24, borderRadius: 7, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  tileVal: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  tileLbl: { fontSize: 11, color: '#64748B', marginTop: 1, marginBottom: 6 },
  tileDeltaText: { fontSize: 10.5, fontWeight: '600', color: '#15803D' },
  miniProgressTrack: { height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', overflow: 'hidden', width: '100%' },
  miniProgressFill: { height: 4, borderRadius: 2 },
  splitTopRow: { flexDirection: 'row', gap: 10 },
  splitHalf: { flex: 1, gap: 4 },
  splitMuted: { fontSize: 11.5, color: '#64748B', fontWeight: '500' },
  splitBig: { fontSize: 19, fontWeight: '800', color: '#0F172A' },
  splitFoot: { fontSize: 10.5, color: '#64748B', marginTop: 2 },
  splitBottomPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F4F5F9', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  splitWeekTxt: { fontSize: 12, color: '#475569' },
  weekDotSmall: { width: 8, height: 8, borderRadius: 4 },
  minimalRow: { flexDirection: 'row', alignItems: 'center' },
  minimalPct: { fontSize: 10, fontWeight: '700', color: '#0F172A' },
  minimalTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  minimalSub: { fontSize: 11, color: '#64748B', marginTop: 1 },
  minimalBadge: { backgroundColor: '#F3F4F8', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, marginLeft: 5 },
  minimalBadgeTxt: { fontSize: 11, fontWeight: '600', color: '#0F172A' },
  ringsRow: { flexDirection: 'row', alignItems: 'center' },
  ringLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ringBarAccent: { width: 3, height: 22, borderRadius: 1.5 },
  ringLegendSub: { fontSize: 10.5, color: '#64748B' },
  ringLegendMain: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  ringLegendPct: { fontSize: 11.5, fontWeight: '700', color: '#475569' },
  arcPct: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  arcSub: { fontSize: 11, color: '#64748B', marginBottom: 4 },
  arcStay: { fontSize: 11, color: '#64748B', marginTop: 2 },
  arcBottomPill: { flexDirection: 'row', width: '100%', backgroundColor: '#F4F5F9', borderRadius: 12, paddingVertical: 8, marginTop: 10 },
  arcPillVal: { fontSize: 12.5, fontWeight: '700', color: '#0F172A' },
  arcPillLbl: { fontSize: 10, color: '#64748B', marginTop: 1 },
  haloHero: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  haloHeroSub: { fontSize: 13, fontWeight: '500', color: '#64748B' },
  haloRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
  haloLbl: { width: 68, fontSize: 11.5, color: '#475569' },
  haloTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  haloFill: { height: 6, borderRadius: 3 },
  haloVal: { width: 54, textAlign: 'right', fontSize: 11, fontWeight: '700', color: '#0F172A' },
  weekHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  weekTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  weekSub: { fontSize: 11.5, color: '#64748B', marginTop: 1 },
  greenDeltaPill: { backgroundColor: '#DCFCE7', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12 },
  greenDeltaTxt: { fontSize: 11, fontWeight: '600', color: '#15803D' },
  weekRingsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDayCell: { alignItems: 'center', paddingVertical: 5, paddingHorizontal: 4, gap: 4 },
  weekDayLbl: { fontSize: 11, color: '#475569', fontWeight: '500' },
  waveAxisRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginTop: 2 },
  waveAxisTxt: { fontSize: 10.5, color: '#64748B' },
  waveFoot: { textAlign: 'center', fontSize: 11, color: '#475569', marginTop: 6 },
  heatmapFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  paceHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  paceIconBox: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#F3F4F8', justifyContent: 'center', alignItems: 'center' },
  paceFraction: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  paceTrack: { height: 7, borderRadius: 3.5, backgroundColor: '#E2E8F0', position: 'relative', justifyContent: 'center', marginBottom: 8 },
  paceFill: { height: 7, borderRadius: 3.5 },
  pacePin: { position: 'absolute', width: 2.5, height: 15, backgroundColor: '#0F172A', borderRadius: 1.5, marginLeft: -1 },
  paceTimes: { flexDirection: 'row', justifyContent: 'space-between' },
  coachRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  coachIcon: { width: 26, height: 26, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  coachTxt: { flex: 1, fontSize: 12.5, color: '#1E293B', fontWeight: '500' },
  medalsRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 10 },
  scoreGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  scoreCell: { width: '47%', paddingVertical: 4 },
  scoreLbl: { fontSize: 11, color: '#64748B' },
  scoreVal: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginTop: 1 },
  scoreSub: { fontSize: 10.5, color: '#64748B', marginTop: 1 },
});
