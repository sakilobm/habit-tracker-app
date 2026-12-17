import React, { useMemo, useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  FlatList,
  Linking,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Text, TextInput } from '../../common/ThemedText';
import { CardPatternBackdrop } from '../../home/CardPatternBackdrop';
import { APP_INFO } from '../../../constants/appConfig';
import type { AutoTrackConfig } from '../../../types/habit';

type AutoTab = 'health' | 'usage' | 'place';
type HealthMetric = 'exercise' | 'workout' | 'sleep';
type RadiusOption = 100 | 150 | 300 | 500;

interface TrackableApp {
  id: string;
  name: string;
  category: 'Social' | 'Video' | 'Games' | 'Learning' | 'Productivity' | 'Reading' | 'Health';
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const APP_CATEGORIES = ['All', 'Social', 'Video', 'Games', 'Learning', 'Productivity', 'Reading', 'Health'] as const;

const TRACKABLE_APPS: TrackableApp[] = [
  { id: 'alight_motion', name: 'Alight Motion', category: 'Video', color: '#0F172A', icon: 'aperture-outline' },
  { id: 'amazon', name: 'Amazon', category: 'Productivity', color: '#F59E0B', icon: 'cart-outline' },
  { id: 'app_vault', name: 'App vault', category: 'Productivity', color: '#10B981', icon: 'layers-outline' },
  { id: 'assistant', name: 'Assistant', category: 'Productivity', color: '#3B82F6', icon: 'sparkles-outline' },
  { id: 'authenticator', name: 'Authenticator', category: 'Productivity', color: '#0EA5E9', icon: 'shield-checkmark-outline' },
  { id: 'blip', name: 'Blip', category: 'Productivity', color: '#7C3AED', icon: 'flash-outline' },
  { id: 'brave', name: 'Brave', category: 'Productivity', color: '#EA580C', icon: 'globe-outline' },
  { id: 'calculator', name: 'Calculator', category: 'Productivity', color: '#F97316', icon: 'calculator-outline' },
  { id: 'duolingo', name: 'Duolingo', category: 'Learning', color: '#22C55E', icon: 'school-outline' },
  { id: 'kindle', name: 'Kindle', category: 'Reading', color: '#1E293B', icon: 'book-outline' },
  { id: 'instagram', name: 'Instagram', category: 'Social', color: '#E11D48', icon: 'camera-outline' },
  { id: 'youtube', name: 'YouTube', category: 'Video', color: '#DC2626', icon: 'play-circle-outline' },
  { id: 'whatsapp', name: 'WhatsApp', category: 'Social', color: '#16A34A', icon: 'chatbubble-ellipses-outline' },
  { id: 'telegram', name: 'Telegram', category: 'Social', color: '#0284C7', icon: 'paper-plane-outline' },
  { id: 'spotify', name: 'Spotify', category: 'Video', color: '#15803D', icon: 'musical-notes-outline' },
  { id: 'notion', name: 'Notion', category: 'Productivity', color: '#0F172A', icon: 'document-text-outline' },
  { id: 'strava', name: 'Strava', category: 'Health', color: '#EA580C', icon: 'bicycle-outline' },
  { id: 'headspace', name: 'Headspace', category: 'Health', color: '#F97316', icon: 'sunny-outline' },
  { id: 'chess', name: 'Chess.com', category: 'Games', color: '#65A30D', icon: 'extension-puzzle-outline' },
  { id: 'audible', name: 'Audible', category: 'Reading', color: '#D97706', icon: 'headset-outline' },
  { id: 'medium', name: 'Medium', category: 'Reading', color: '#111827', icon: 'reader-outline' },
  { id: 'coursera', name: 'Coursera', category: 'Learning', color: '#2563EB', icon: 'library-outline' },
  { id: 'netflix', name: 'Netflix', category: 'Video', color: '#B91C1C', icon: 'film-outline' },
  { id: 'reddit', name: 'Reddit', category: 'Social', color: '#EA580C', icon: 'chatbubbles-outline' },
];

const HEALTH_METRICS: { id: HealthMetric; title: string; sub: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'exercise', title: 'Exercise minutes', sub: 'Brisk activity and workouts', icon: 'walk-outline' },
  { id: 'workout', title: 'Workout minutes', sub: 'Time spent in recorded workouts', icon: 'stopwatch-outline' },
  { id: 'sleep', title: 'Sleep', sub: 'Time asleep, counted on the day you wake up', icon: 'moon-outline' },
];

const RADIUS_OPTIONS: RadiusOption[] = [100, 150, 300, 500];

const HealthConnectEmblem: React.FC = () => (
  <Svg width={36} height={36} viewBox="0 0 36 36">
    <Path
      d="M9 12.5C6.5 15 6.5 19 9 21.5L15.5 28C18 30.5 22 30.5 24.5 28L27 25.5L21 19.5L18.5 22L14 17.5L16.5 15L11.5 10L9 12.5Z"
      fill="#0F3D5E"
    />
    <Path
      d="M15 9.5C17.5 7 21.5 7 24 9.5L27.5 13C30 15.5 30 19.5 27.5 22L21.5 28L15.5 22L21.5 16L15 9.5Z"
      fill="#3B82F6"
    />
  </Svg>
);

/**
 * Searchable & Categorized "Choose an app" Sheet (Screenshot 4)
 */
const ChooseAppModal: React.FC<{
  visible: boolean;
  selectedAppId: string | null;
  accentColor: string;
  accentTint: string;
  onSelectApp: (app: TrackableApp) => void;
  onAllowAccess: () => void;
  onClose: () => void;
}> = React.memo(({ visible, selectedAppId, accentColor, accentTint, onSelectApp, onAllowAccess, onClose }) => {
  const { height: winH } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<(typeof APP_CATEGORIES)[number]>('All');

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { All: TRACKABLE_APPS.length };
    TRACKABLE_APPS.forEach((a) => {
      map[a.category] = (map[a.category] || 0) + 1;
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRACKABLE_APPS.filter((a) => {
      if (cat !== 'All' && a.category !== cat) return false;
      return !q || a.name.toLowerCase().includes(q);
    });
  }, [query, cat]);

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.appSheet, { height: Math.round(winH * 0.85) }]}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.headerIconSq}>
              <CardPatternBackdrop />
              <Ionicons name="browsers-outline" size={20} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Choose an app</Text>
              <Text style={styles.sheetSub}>The habit counts your time in it</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color="#94A3B8" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={`Search ${TRACKABLE_APPS.length} apps`}
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          <View style={[styles.usageBanner, { backgroundColor: accentTint }]}>
            <Ionicons name="trending-up-outline" size={18} color={accentColor} />
            <Text style={styles.usageBannerTxt}>
              Allow usage access to see your most-used apps first
            </Text>
            <Pressable onPress={onAllowAccess} hitSlop={8}>
              <Text style={[styles.usageBannerAllow, { color: accentColor }]}>Allow</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.catScroll}
            contentContainerStyle={styles.catRow}
          >
            {APP_CATEGORIES.map((c) => {
              const active = c === cat;
              return (
                <Pressable
                  key={c}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setCat(c);
                  }}
                  style={[
                    styles.catPill,
                    active && { backgroundColor: accentTint, borderColor: `${accentColor}44` },
                  ]}
                >
                  {c !== 'All' && (
                    <Ionicons
                      name={
                        c === 'Social'
                          ? 'people-outline'
                          : c === 'Video'
                            ? 'videocam-outline'
                            : c === 'Games'
                              ? 'game-controller-outline'
                              : c === 'Learning'
                                ? 'school-outline'
                                : c === 'Reading'
                                  ? 'book-outline'
                                  : c === 'Health'
                                    ? 'heart-outline'
                                    : 'briefcase-outline'
                      }
                      size={13.5}
                      color={active ? accentColor : '#475569'}
                    />
                  )}
                  <Text style={[styles.catPillTxt, active && { color: accentColor, fontWeight: '700' }]}>
                    {c}
                  </Text>
                  <Text style={[styles.catCountTxt, active && { color: accentColor }]}>
                    {categoryCounts[c] || 0}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            initialNumToRender={12}
            maxToRenderPerBatch={12}
            windowSize={5}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 24 }}
            renderItem={({ item }) => {
              const active = item.id === selectedAppId;
              return (
                <Pressable
                  onPress={() => {
                    void Haptics.selectionAsync();
                    onSelectApp(item);
                    onClose();
                  }}
                  style={styles.appRow}
                >
                  <View style={[styles.appBadge, { backgroundColor: `${item.color}18` }]}>
                    <Ionicons name={item.icon} size={22} color={item.color} />
                  </View>
                  <Text style={styles.appName}>{item.name}</Text>
                  {active && <Ionicons name="checkmark-circle" size={20} color={accentColor} />}
                </Pressable>
              );
            }}
          />
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
});

/**
 * Full 3-Tab Auto-track Bottom Sheet matching Screenshots 1–3
 * (Health Connect · App usage · Location)
 */
export const AutoTrackModal: React.FC<{
  visible: boolean;
  config: AutoTrackConfig;
  accentColor: string;
  onSaveConfig: (cfg: AutoTrackConfig) => void;
  onClose: () => void;
}> = React.memo(({ visible, config, accentColor, onSaveConfig, onClose }) => {
  const accentTint = `${accentColor}1C`;
  const [tab, setTab] = useState<AutoTab>('health');
  const [healthMetric, setHealthMetric] = useState<HealthMetric>('exercise');
  const [selectedApp, setSelectedApp] = useState<TrackableApp | null>(null);
  const [chooseAppOpen, setChooseAppOpen] = useState(false);
  const [placeName, setPlaceName] = useState('');
  const [usingCurrentLoc, setUsingCurrentLoc] = useState(false);
  const [radius, setRadius] = useState<RadiusOption>(150);

  useEffect(() => {
    if (!visible) return;
    setTab(config.mode === 'usage' ? 'usage' : config.mode === 'place' ? 'place' : 'health');
    setHealthMetric(config.healthMetric || 'exercise');
    setSelectedApp(
      config.appId ? TRACKABLE_APPS.find((a) => a.id === config.appId) || null : null
    );
    setPlaceName(config.placeName || '');
    setUsingCurrentLoc(Boolean(config.useCurrentLocation));
    setRadius(config.radius || 150);
  }, [visible, config]);

  const openSystemSettings = useCallback(() => {
    void Haptics.selectionAsync();
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      void Linking.openSettings().catch(() => {});
    }
  }, []);

  const openHealthConnect = useCallback(() => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSaveConfig({ mode: 'health', healthMetric });
    if (Platform.OS === 'android') {
      void Linking.openURL('market://details?id=com.google.android.apps.healthdata').catch(() => {});
    }
    onClose();
  }, [healthMetric, onSaveConfig, onClose]);

  const handleConfirmUsage = useCallback(() => {
    if (!selectedApp) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSaveConfig({
      mode: 'usage',
      appId: selectedApp.id,
      appName: selectedApp.name,
    });
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      void Linking.openSettings().catch(() => {});
    }
    onClose();
  }, [selectedApp, onSaveConfig, onClose]);

  const handleConfirmLocation = useCallback(() => {
    const cleanPlace = placeName.trim();
    if (!cleanPlace && !usingCurrentLoc) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSaveConfig({
      mode: 'place',
      placeName: cleanPlace || 'Current location',
      radius,
      useCurrentLocation: usingCurrentLoc,
    });
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      void Linking.openSettings().catch(() => {});
    }
    onClose();
  }, [placeName, usingCurrentLoc, radius, onSaveConfig, onClose]);

  const handleTurnOff = useCallback(() => {
    void Haptics.selectionAsync();
    onSaveConfig({ mode: 'off' });
    onClose();
  }, [onSaveConfig, onClose]);

  if (!visible) return null;

  const usageReady = Boolean(selectedApp);
  const locReady = placeName.trim().length > 0 || usingCurrentLoc;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={styles.headerIconSq}>
              <CardPatternBackdrop />
              <Ionicons name="hardware-chip-outline" size={21} color="#0F172A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Auto-track</Text>
              <Text style={styles.sheetSub}>Choose what logs this habit for you</Text>
            </View>
            {config.mode !== 'off' && (
              <Pressable onPress={handleTurnOff} style={styles.turnOffPill} hitSlop={8}>
                <Text style={styles.turnOffTxt}>Turn off</Text>
              </Pressable>
            )}
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#475569" />
            </Pressable>
          </View>

          <View style={styles.tabsWrap}>
            {(
              [
                { id: 'health', label: 'Health Connect', icon: 'heart-outline' },
                { id: 'usage', label: 'App usage', icon: 'phone-portrait-outline' },
                { id: 'place', label: 'Location', icon: 'location-outline' },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setTab(t.id);
                  }}
                  style={[styles.tabPill, active && { backgroundColor: accentTint }]}
                >
                  <Ionicons
                    name={t.icon}
                    size={16}
                    color={active ? accentColor : '#475569'}
                  />
                  <Text style={[styles.tabPillTxt, active && { color: accentColor, fontWeight: '700' }]}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {tab === 'health' && (
            <>
              <View style={styles.panelCard}>
                <CardPatternBackdrop />
                <View style={styles.panelHead}>
                  <HealthConnectEmblem />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.panelTitle}>Health Connect</Text>
                    <Text style={styles.panelSub}>Health Connect isn&apos;t installed</Text>
                  </View>
                </View>
                <View style={styles.panelDiv} />
                {HEALTH_METRICS.map((m) => {
                  const active = healthMetric === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => {
                        void Haptics.selectionAsync();
                        setHealthMetric(m.id);
                      }}
                      style={styles.metricRow}
                    >
                      <Ionicons
                        name={m.icon}
                        size={20}
                        color={active ? accentColor : '#1E293B'}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{m.title}</Text>
                        <Text style={styles.rowSub}>{m.sub}</Text>
                      </View>
                      {active ? (
                        <View style={[styles.radioCheck, { borderColor: accentColor }]}>
                          <Ionicons name="checkmark" size={12} color={accentColor} />
                        </View>
                      ) : (
                        <Ionicons name="checkmark" size={15} color="#94A3B8" />
                      )}
                    </Pressable>
                  );
                })}
              </View>
              <Pressable onPress={openHealthConnect} style={[styles.ctaBtn, { backgroundColor: accentColor }]}>
                <Text style={styles.ctaTxt}>Install Health Connect</Text>
              </Pressable>
            </>
          )}

          {tab === 'usage' && (
            <>
              <View style={styles.panelCard}>
                <CardPatternBackdrop />
                <View style={styles.panelHead}>
                  <View style={[styles.softIconSq, { backgroundColor: accentTint }]}>
                    <Ionicons name="phone-portrait-outline" size={20} color={accentColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.panelTitle}>App usage</Text>
                    <Text style={styles.panelSub}>Needs usage access</Text>
                  </View>
                </View>
                <View style={styles.panelDiv} />
                <View style={styles.metricRow}>
                  <Ionicons name="browsers-outline" size={20} color={accentColor} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>Time in an app</Text>
                    <Text style={styles.rowSub}>Minutes you spend in one app, e.g. Duolingo or Kindle</Text>
                  </View>
                  <View style={[styles.radioCheck, { borderColor: accentColor }]}>
                    <Ionicons name="checkmark" size={12} color={accentColor} />
                  </View>
                </View>
              </View>

              <View style={styles.panelCard}>
                <CardPatternBackdrop />
                <Text style={styles.fieldLbl}>App</Text>
                <Pressable onPress={() => setChooseAppOpen(true)} style={styles.pickerRow}>
                  <Ionicons
                    name={selectedApp ? selectedApp.icon : 'browsers-outline'}
                    size={19}
                    color={selectedApp ? selectedApp.color : '#0F172A'}
                  />
                  <Text style={styles.pickerRowTxt}>
                    {selectedApp ? selectedApp.name : 'Choose an app or a category'}
                  </Text>
                  <Ionicons name="chevron-forward" size={17} color="#64748B" />
                </Pressable>
              </View>

              <Text style={styles.footnote}>
                Next, turn on Usage access for {APP_INFO.name}.
              </Text>
              <Pressable
                disabled={!usageReady}
                onPress={handleConfirmUsage}
                style={[styles.ctaBtn, { backgroundColor: usageReady ? accentColor : '#E2E8F0' }]}
              >
                <Text style={[styles.ctaTxt, !usageReady && { color: '#64748B' }]}>
                  Allow usage access
                </Text>
              </Pressable>
            </>
          )}

          {tab === 'place' && (
            <>
              <View style={styles.panelCard}>
                <CardPatternBackdrop />
                <View style={styles.panelHead}>
                  <View style={[styles.softIconSq, { backgroundColor: accentTint }]}>
                    <Ionicons name="location-outline" size={20} color={accentColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.panelTitle}>Location</Text>
                    <Text style={styles.panelSub}>Needs location &quot;all the time&quot;</Text>
                  </View>
                </View>
                <View style={styles.panelDiv} />
                <View style={styles.metricRow}>
                  <Ionicons name="map-outline" size={20} color={accentColor} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>Time at a place</Text>
                    <Text style={styles.rowSub}>Minutes spent there, e.g. at the gym or library</Text>
                  </View>
                  <View style={[styles.radioCheck, { borderColor: accentColor }]}>
                    <Ionicons name="checkmark" size={12} color={accentColor} />
                  </View>
                </View>
              </View>

              <View style={styles.panelCard}>
                <CardPatternBackdrop />
                <Text style={styles.fieldLbl}>Place</Text>
                <TextInput
                  value={placeName}
                  onChangeText={setPlaceName}
                  placeholder="Name it, e.g. Gym or Library"
                  placeholderTextColor="#94A3B8"
                  style={styles.placeInput}
                />
                <Pressable
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setUsingCurrentLoc(true);
                    if (!placeName.trim()) setPlaceName('Current location');
                  }}
                  style={styles.pickerRow}
                >
                  <Ionicons name="locate-outline" size={20} color={usingCurrentLoc ? accentColor : '#0F172A'} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerRowTxt}>Use my current location</Text>
                    <Text style={styles.rowSub}>Do this while you&apos;re at the place</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={17} color="#64748B" />
                </Pressable>

                <Text style={[styles.fieldLbl, { marginTop: 14 }]}>Counts within</Text>
                <View style={styles.radiusRow}>
                  {RADIUS_OPTIONS.map((r) => {
                    const active = r === radius;
                    return (
                      <Pressable
                        key={r}
                        onPress={() => {
                          void Haptics.selectionAsync();
                          setRadius(r);
                        }}
                        style={[
                          styles.radiusPill,
                          active && { backgroundColor: accentTint },
                        ]}
                      >
                        <Text
                          style={[
                            styles.radiusTxt,
                            active && { color: accentColor, fontWeight: '700' },
                          ]}
                        >
                          {r} m
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Text style={styles.footnote}>
                Checks only when you arrive and leave — never your route.
              </Text>
              <Pressable
                disabled={!locReady}
                onPress={handleConfirmLocation}
                style={[styles.ctaBtn, { backgroundColor: locReady ? accentColor : '#E2E8F0' }]}
              >
                <Text style={[styles.ctaTxt, !locReady && { color: '#64748B' }]}>
                  Allow location
                </Text>
              </Pressable>
            </>
          )}
        </View>

        <ChooseAppModal
          visible={chooseAppOpen}
          selectedAppId={selectedApp?.id ?? null}
          accentColor={accentColor}
          accentTint={accentTint}
          onSelectApp={setSelectedApp}
          onAllowAccess={openSystemSettings}
          onClose={() => setChooseAppOpen(false)}
        />
      </GestureHandlerRootView>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15, 23, 42, 0.38)' },
  backdrop: { flex: 1 },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  appSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  headerIconSq: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  sheetSub: { fontSize: 13.5, color: '#64748B', marginTop: 1 },
  turnOffPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FEF2F2',
  },
  turnOffTxt: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  tabsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: '#F1F2F6',
  },
  tabPillTxt: { fontSize: 13.5, fontWeight: '600', color: '#334155' },
  panelCard: {
    backgroundColor: '#FAFAFD',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF5',
    padding: 15,
    marginBottom: 14,
    overflow: 'hidden',
  },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  panelTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  panelSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  panelDiv: { height: 1, backgroundColor: '#ECEFF5', marginVertical: 14 },
  softIconSq: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  metricRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  rowSub: { fontSize: 12.5, color: '#64748B', marginTop: 2, lineHeight: 17 },
  radioCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLbl: { fontSize: 13.5, fontWeight: '600', color: '#475569', marginBottom: 10 },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#ECEDF3',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  pickerRowTxt: { flex: 1, fontSize: 15, fontWeight: '600', color: '#0F172A' },
  placeInput: {
    backgroundColor: '#ECEDF3',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 10,
  },
  radiusRow: { flexDirection: 'row', gap: 8 },
  radiusPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#ECEDF3',
  },
  radiusTxt: { fontSize: 13.5, fontWeight: '600', color: '#475569' },
  footnote: { fontSize: 12.5, color: '#64748B', marginBottom: 14, paddingHorizontal: 2 },
  ctaBtn: { height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  ctaTxt: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#ECEDF3',
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 15, color: '#0F172A', padding: 0 },
  usageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 12,
  },
  usageBannerTxt: { flex: 1, fontSize: 12.5, color: '#334155', lineHeight: 17 },
  usageBannerAllow: { fontSize: 13.5, fontWeight: '700' },
  catScroll: { flexGrow: 0, marginTop: 12, marginBottom: 8 },
  catRow: { gap: 8 },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F1F2F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catPillTxt: { fontSize: 13, fontWeight: '600', color: '#475569' },
  catCountTxt: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  appRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  appBadge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  appName: { flex: 1, fontSize: 15.5, fontWeight: '600', color: '#0F172A' },
});
