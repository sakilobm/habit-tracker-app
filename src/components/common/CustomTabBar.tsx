import React, { useEffect, useMemo, useState, useCallback, startTransition } from 'react';
import { View, StyleSheet, Pressable, useWindowDimensions } from 'react-native';
import { Text } from './ThemedText';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Line } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';

interface CustomTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation?: any;
  navigateToTab?: (routeKey: string) => void;
  onOpenAddHabit: () => void;
}

const TAB_ICONS: Record<string, { outline: string; active: string; label: string }> = {
  index: { outline: 'home-outline', active: 'home', label: 'Home' },
  discover: { outline: 'compass-outline', active: 'compass', label: 'Discover' },
  stats: { outline: 'pie-chart-outline', active: 'pie-chart', label: 'Stats' },
  profile: { outline: 'person-outline', active: 'person', label: 'Profile' },
};

const HEXAGON_PATH = `
  M 19 2
  L 39 2
  Q 45 2 48 7
  L 55 21
  Q 58 26 55 31
  L 48 45
  Q 45 50 39 50
  L 19 50
  Q 13 50 10 45
  L 3 31
  Q 0 26 3 21
  L 10 7
  Q 13 2 19 2
  Z
`;

const TabBarBackdrop = React.memo<{
  barWidth: number;
  svgHeight: number;
  topOffset: number;
  barPath: string;
  isLiquidGlass: boolean;
}>(({ barWidth, svgHeight, topOffset, barPath, isLiquidGlass }) => (
  <Svg
    width={barWidth}
    height={svgHeight}
    style={[StyleSheet.absoluteFill, { top: -topOffset }]}
    pointerEvents="none"
  >
    <Path
      d={barPath}
      fill={isLiquidGlass ? 'rgba(255,255,255,0.92)' : '#FFFFFF'}
      stroke={isLiquidGlass ? '#FFFFFF' : '#E5E8F0'}
      strokeWidth={isLiquidGlass ? 1.5 : 1}
    />
  </Svg>
));

const CenterHexagonFab = React.memo<{
  fabTopOffset: number;
  accentPrimary: string;
  onPress: () => void;
}>(({ fabTopOffset, accentPrimary, onPress }) => (
  <View style={[styles.centerButtonWrapper, { top: fabTopOffset }]}>
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.hexagonTouchable, pressed && styles.fabPressed]}
    >
      <Svg width={58} height={54} viewBox="0 0 58 52">
        <Path d={HEXAGON_PATH} fill={accentPrimary} />
        <Line x1="29" y1="16" x2="29" y2="36" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        <Line x1="19" y1="26" x2="39" y2="26" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      </Svg>
    </Pressable>
  </View>
));

const TabBarItem = React.memo<{
  isFocused: boolean;
  iconName: string;
  label: string;
  accentTint: string;
  accentDeep: string;
  onPress: () => void;
}>(({ isFocused, iconName, label, accentTint, accentDeep, onPress }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [styles.tabItem, pressed && styles.tabItemPressed]}
  >
    <View style={[styles.iconWrapper, isFocused && [styles.iconWrapperActive, { backgroundColor: accentTint }]]}>
      <Ionicons
        name={iconName as any}
        size={22}
        color={isFocused ? accentDeep : '#94A3B8'}
      />
    </View>
    <Text style={[styles.tabLabel, isFocused && [styles.tabLabelActive, { color: accentDeep }]]}>
      {label}
    </Text>
  </Pressable>
));

/**
 * Custom Tab Bar with Floating Hexagon Center Button, Memoized SVG Backdrop,
 * and Instant Optimistic Tab Highlight + Concurrent Route Transitions.
 */
export const CustomTabBar: React.FC<CustomTabBarProps> = React.memo(({
  state,
  descriptors,
  navigation,
  navigateToTab,
  onOpenAddHabit,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const accent = ACCENT_PALETTES[useSettingsStore((s) => s.accentColor)];
  const navBarStyle = useSettingsStore((s) => s.navBarStyle);
  const navBarCurve = useSettingsStore((s) => s.navBarCurve);
  const navBarCorners = useSettingsStore((s) => s.navBarCorners);

  const [optimisticIndex, setOptimisticIndex] = useState(state.index);
  useEffect(() => {
    setOptimisticIndex(state.index);
  }, [state.index]);

  const bottomInset = Math.max(insets.bottom, 0);
  const isLiquidGlass = navBarStyle === 'liquid_glass';
  const totalBarHeight = isLiquidGlass ? 64 : 68 + bottomInset;
  const liquidBottom = Math.max(bottomInset, 10);
  const centerIndex = 2;
  const barWidth = isLiquidGlass ? Math.max(240, width - 28) : width;
  const cx = barWidth / 2;
  const topOffset = 20;
  const svgHeight = totalBarHeight + topOffset + 10;

  const cornerR =
    navBarCorners === 'square' ? 0 : navBarCorners === 'extra_round' ? 28 : 16;

  const activeCurve = navBarStyle === 'notch' ? 'dip' : isLiquidGlass ? 'straight' : navBarCurve;

  const barPath = useMemo(() => {
    if (isLiquidGlass) {
      return `
        M 0 ${topOffset + 28}
        Q 0 ${topOffset}, 28 ${topOffset}
        L ${barWidth - 28} ${topOffset}
        Q ${barWidth} ${topOffset}, ${barWidth} ${topOffset + 28}
        L ${barWidth} ${topOffset + 38}
        Q ${barWidth} ${topOffset + 64}, ${barWidth - 28} ${topOffset + 64}
        L 28 ${topOffset + 64}
        Q 0 ${topOffset + 64}, 0 ${topOffset + 38}
        Z
      `;
    }
    if (activeCurve === 'dip') {
      return `
        M 0 ${topOffset + cornerR}
        Q 0 ${topOffset}, ${cornerR} ${topOffset}
        L ${cx - 52} ${topOffset}
        C ${cx - 38} ${topOffset}, ${cx - 36} ${topOffset + 36}, ${cx} ${topOffset + 36}
        C ${cx + 36} ${topOffset + 36}, ${cx + 38} ${topOffset}, ${cx + 52} ${topOffset}
        L ${barWidth - cornerR} ${topOffset}
        Q ${barWidth} ${topOffset}, ${barWidth} ${topOffset + cornerR}
        L ${barWidth} ${svgHeight}
        L 0 ${svgHeight}
        Z
      `;
    }
    if (activeCurve === 'rise') {
      return `
        M 0 ${topOffset + cornerR}
        Q 0 ${topOffset}, ${cornerR} ${topOffset}
        L ${cx - 54} ${topOffset}
        C ${cx - 36} ${topOffset}, ${cx - 32} ${topOffset - 18}, ${cx} ${topOffset - 18}
        C ${cx + 32} ${topOffset - 18}, ${cx + 36} ${topOffset}, ${cx + 54} ${topOffset}
        L ${barWidth - cornerR} ${topOffset}
        Q ${barWidth} ${topOffset}, ${barWidth} ${topOffset + cornerR}
        L ${barWidth} ${svgHeight}
        L 0 ${svgHeight}
        Z
      `;
    }
    return `
      M 0 ${topOffset + cornerR}
      Q 0 ${topOffset}, ${cornerR} ${topOffset}
      L ${barWidth - cornerR} ${topOffset}
      Q ${barWidth} ${topOffset}, ${barWidth} ${topOffset + cornerR}
      L ${barWidth} ${svgHeight}
      L 0 ${svgHeight}
      Z
    `;
  }, [isLiquidGlass, activeCurve, barWidth, cx, cornerR, topOffset, svgHeight]);

  const fabTopOffset =
    isLiquidGlass || (navBarStyle === 'flat' && activeCurve === 'straight')
      ? 5
      : activeCurve === 'rise'
        ? -14
        : -24;

  const handleOpenAdd = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onOpenAddHabit();
  }, [onOpenAddHabit]);

  return (
    <View
      style={[
        styles.container,
        { height: totalBarHeight },
        isLiquidGlass && [styles.liquidContainer, { bottom: liquidBottom }],
      ]}
      pointerEvents="box-none"
    >
      <TabBarBackdrop
        barWidth={barWidth}
        svgHeight={svgHeight}
        topOffset={topOffset}
        barPath={barPath}
        isLiquidGlass={isLiquidGlass}
      />

      <CenterHexagonFab
        fabTopOffset={fabTopOffset}
        accentPrimary={accent.primary}
        onPress={handleOpenAdd}
      />

      <View
        style={[
          styles.tabsRow,
          isLiquidGlass
            ? { height: 64, paddingBottom: 0 }
            : {
                height: 64 + (bottomInset > 0 ? bottomInset * 0.4 : 0),
                paddingBottom: bottomInset > 0 ? bottomInset * 0.6 : 0,
              },
        ]}
      >
        {state.routes.map((route, index: number) => {
          const isFocused = optimisticIndex === index;
          const { options } = descriptors[route.key] || { options: {} };
          const info = TAB_ICONS[route.name] || {
            outline: 'ellipse-outline',
            active: 'ellipse',
            label: options.title || route.name,
          };

          const handlePress = () => {
            if (state.index === index) return;
            setOptimisticIndex(index);
            void Haptics.selectionAsync();

            startTransition(() => {
              if (navigateToTab) {
                navigateToTab(route.key);
              } else if (navigation) {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }
            });
          };

          return (
            <React.Fragment key={route.key}>
              {index === centerIndex && <View style={styles.centerSpacer} />}
              <TabBarItem
                isFocused={isFocused}
                iconName={isFocused ? info.active : info.outline}
                label={info.label}
                accentTint={accent.tint}
                accentDeep={accent.deep}
                onPress={handlePress}
              />
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 72,
    backgroundColor: 'transparent',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  liquidContainer: {
    left: 14,
    right: 14,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 16,
  },
  centerButtonWrapper: {
    position: 'absolute',
    top: -24,
    left: '50%',
    marginLeft: -29,
    width: 58,
    height: 54,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  hexagonTouchable: {
    width: 58,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabPressed: {
    transform: [{ scale: 0.92 }],
    opacity: 0.9,
  },
  tabsRow: {
    flexDirection: 'row',
    height: 64,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  tabItemPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.8,
  },
  centerSpacer: {
    width: 72,
  },
  iconWrapper: {
    padding: 3,
    borderRadius: 12,
  },
  iconWrapperActive: {
    backgroundColor: '#EEF2FF',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#94A3B8',
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#4F46E5',
    fontWeight: '700',
  },
});
