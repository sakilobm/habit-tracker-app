import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './ThemedText';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { APP_INFO } from '../../constants/appConfig';
import { ACCENT_PALETTES, useSettingsStore } from '../../features/settings/stores/settingsStore';

/**
 * Global Security Overlay: Enforces Authentication Required / Use PIN cleanly when
 * App Lock (Biometrics or 4-digit PIN) is active across launches and foreground resumes.
 */
export const AppLockGateOverlay: React.FC = React.memo(() => {
  const isHydrated = useSettingsStore((s) => s.isHydrated);
  const accentColor = useSettingsStore((s) => s.accentColor);
  const biometricsEnabled = useSettingsStore((s) => s.biometricsEnabled);
  const appPinEnabled = useSettingsStore((s) => s.appPinEnabled);
  const appPinCode = useSettingsStore((s) => s.appPinCode);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const lockActive = isHydrated && (biometricsEnabled || appPinEnabled);
  const [locked, setLocked] = useState(false);
  const [showPinPad, setShowPinPad] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState(false);
  const prevAppState = useRef<string>(AppState.currentState ?? 'active');
  const initialChecked = useRef(false);

  // Check initial launch once settings hydrate
  useEffect(() => {
    if (!isHydrated || initialChecked.current) return;
    initialChecked.current = true;
    if (biometricsEnabled || appPinEnabled) {
      setLocked(true);
      setShowPinPad(!biometricsEnabled && appPinEnabled);
    }
  }, [isHydrated, biometricsEnabled, appPinEnabled]);

  // If Biometrics gets disabled while locked and PIN is active, immediately show Use PIN
  useEffect(() => {
    if (locked && !biometricsEnabled && appPinEnabled) {
      setShowPinPad(true);
    } else if (!biometricsEnabled && !appPinEnabled) {
      setLocked(false);
      setShowPinPad(false);
    }
  }, [locked, biometricsEnabled, appPinEnabled]);

  // Lock cleanly when app returns from background
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (
        (prevAppState.current === 'background' || prevAppState.current === 'inactive') &&
        nextState === 'active'
      ) {
        const s = useSettingsStore.getState();
        if (s.biometricsEnabled || s.appPinEnabled) {
          setPinEntry('');
          setPinError(false);
          setShowPinPad(!s.biometricsEnabled && s.appPinEnabled);
          setLocked(true);
        }
      }
      prevAppState.current = nextState;
    });
    return () => sub.remove();
  }, []);

  const unlockSuccess = useCallback(() => {
    if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPinEntry('');
    setPinError(false);
    setLocked(false);
  }, [hapticsEnabled]);

  const appendDigit = useCallback(
    (digit: string) => {
      if (hapticsEnabled) void Haptics.selectionAsync();
      setPinError(false);
      setPinEntry((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          setTimeout(() => {
            if (next === appPinCode || !appPinCode) {
              unlockSuccess();
            } else {
              if (hapticsEnabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              setPinError(true);
              setPinEntry('');
            }
          }, 110);
        }
        return next;
      });
    },
    [hapticsEnabled, appPinCode, unlockSuccess]
  );

  if (!lockActive || !locked) return null;

  const accent = ACCENT_PALETTES[accentColor];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <Animated.View entering={FadeIn.duration(140)} exiting={FadeOut.duration(140)} style={styles.overlay}>
      <View style={[styles.lockBadge, { backgroundColor: accent.tint }]}>
        <Ionicons
          name={showPinPad ? 'keypad-outline' : 'finger-print'}
          size={32}
          color={accent.primary}
        />
      </View>

      <Text style={styles.title}>
        {showPinPad ? 'Use PIN' : 'Authentication required'}
      </Text>
      <Text style={styles.subtitle}>
        {showPinPad
          ? `Enter your 4-digit PIN to unlock ${APP_INFO.name}`
          : `Unlock ${APP_INFO.name} to continue`}
      </Text>

      {showPinPad ? (
        <View style={styles.pinWrap}>
          <View style={styles.dotsRow}>
            {[0, 1, 2, 3].map((i) => {
              const filled = i < pinEntry.length;
              return (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    i === pinEntry.length && { borderColor: accent.primary },
                    filled && { backgroundColor: accent.primary, borderColor: accent.primary },
                  ]}
                />
              );
            })}
          </View>
          {pinError && <Text style={styles.errorTxt}>Incorrect PIN. Try again.</Text>}
          <View style={styles.keypad}>
            {keys.map((k, idx) => {
              if (k === '') return <View key={`e_${idx}`} style={styles.keyCell} />;
              if (k === 'del') {
                return (
                  <Pressable
                    key="del"
                    onPress={() => setPinEntry((p) => p.slice(0, -1))}
                    style={styles.keyCell}
                  >
                    <Ionicons name="backspace-outline" size={22} color="#334155" />
                  </Pressable>
                );
              }
              return (
                <Pressable
                  key={k}
                  onPress={() => appendDigit(k)}
                  style={({ pressed }) => [styles.keyCell, pressed && { opacity: 0.55 }]}
                >
                  <Text style={styles.keyTxt}>{k}</Text>
                </Pressable>
              );
            })}
          </View>
          {biometricsEnabled && (
            <Pressable onPress={() => setShowPinPad(false)} style={styles.switchBtn}>
              <Text style={[styles.switchTxt, { color: accent.primary }]}>Use Biometrics</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <View style={styles.bioActions}>
          <Pressable
            onPress={unlockSuccess}
            style={({ pressed }) => [
              styles.authBtn,
              { backgroundColor: accent.primary },
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons name="finger-print-outline" size={20} color="#FFFFFF" />
            <Text style={styles.authBtnTxt}>Authenticate</Text>
          </Pressable>
          {appPinEnabled && (
            <Pressable
              onPress={() => setShowPinPad(true)}
              style={({ pressed }) => [styles.switchBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={[styles.switchTxt, { color: accent.primary }]}>Use PIN</Text>
            </Pressable>
          )}
        </View>
      )}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F6F7FB',
    zIndex: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  lockBadge: {
    width: 68,
    height: 68,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 21,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  bioActions: {
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  authBtn: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  authBtnTxt: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pinWrap: {
    width: '100%',
    alignItems: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.6,
    borderColor: '#475569',
  },
  errorTxt: {
    fontSize: 13,
    color: '#DC2626',
    marginBottom: 8,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    maxWidth: 300,
  },
  keyCell: {
    width: '33.33%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyTxt: {
    fontSize: 22,
    fontWeight: '500',
    color: '#0F172A',
  },
  switchBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  switchTxt: {
    fontSize: 15,
    fontWeight: '600',
  },
});
