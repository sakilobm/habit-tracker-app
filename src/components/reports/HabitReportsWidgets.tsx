import React, { useEffect } from 'react';
import { View, StyleSheet, Pressable, Modal } from 'react-native';
import { Text } from '../common/ThemedText';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

/** Top Hub Card: Weekly Report banner with New badge + right gear button */
export const WeeklyReportBannerCard: React.FC<{
  subtitle: string;
  accentColor: AccentColorKey;
  onPressCard: () => void;
  onPressSettings: () => void;
}> = React.memo(({ subtitle, accentColor, onPressCard, onPressSettings }) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <Pressable
      onPress={onPressCard}
      style={({ pressed }) => [
        styles.cardSurface,
        pressed && { opacity: 0.9, transform: [{ scale: 0.992 }] },
      ]}
    >
      <CardPatternBackdrop />
      <View style={styles.rowInner}>
        <View style={styles.iconSquircle}>
          <Ionicons name="trending-up-outline" size={20} color="#0F172A" />
        </View>
        <View style={styles.textCol}>
          <View style={styles.titleBadgeRow}>
            <Text style={styles.cardTitle}>Weekly report</Text>
            <View style={[styles.newBadge, { backgroundColor: accent.tint }]}>
              <Text style={[styles.newBadgeTxt, { color: accent.primary }]}>New</Text>
            </View>
          </View>
          <Text style={styles.cardSub} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onPressSettings();
          }}
          hitSlop={12}
          style={({ pressed }) => [styles.gearBtn, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="settings-outline" size={21} color="#64748B" />
        </Pressable>
      </View>
    </Pressable>
  );
});

/** Overview / Custom Navigation Row Card */
export const ReportHubRowCard: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}> = React.memo(({ icon, title, subtitle, onPress }) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.cardSurface,
      pressed && { opacity: 0.9, transform: [{ scale: 0.992 }] },
    ]}
  >
    <CardPatternBackdrop />
    <View style={styles.rowInner}>
      <View style={styles.iconSquircle}>
        <Ionicons name={icon} size={20} color="#0F172A" />
      </View>
      <View style={styles.textCol}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSub} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
    </View>
  </Pressable>
));

/** Bottom Sheet Modal for picking a custom report date range */
export const CreateCustomReportModal: React.FC<{
  visible: boolean;
  accentColor: AccentColorKey;
  selectedPresetDays: number;
  startLabel: string;
  endLabel: string;
  onPickPresetDays: (days: number) => void;
  onShiftStart: (delta: number) => void;
  onShiftEnd: (delta: number) => void;
  onConfirm: () => void;
  onClose: () => void;
}> = React.memo(({
  visible,
  accentColor,
  selectedPresetDays,
  startLabel,
  endLabel,
  onPickPresetDays,
  onShiftStart,
  onShiftEnd,
  onConfirm,
  onClose,
}) => {
  const accent = ACCENT_PALETTES[accentColor];
  const sheetY = useSharedValue(60);
  const sheetOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      sheetY.value = 60;
      sheetOpacity.value = 0;
      sheetY.value = withSpring(0, { damping: 24, stiffness: 320, mass: 0.72 });
      sheetOpacity.value = withTiming(1, { duration: 150 });
    }
  }, [visible, sheetY, sheetOpacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
    transform: [{ translateY: sheetY.value }],
  }));

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.sheet, animStyle]}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <View style={styles.iconSquircle}>
              <Ionicons name="calendar-outline" size={20} color={accent.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>Create custom report</Text>
              <Text style={styles.cardSub}>Pick any range of days</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color="#64748B" />
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>QUICK RANGE</Text>
          <View style={styles.quickRow}>
            {[14, 21, 60, 90].map((d) => {
              const active = selectedPresetDays === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => onPickPresetDays(d)}
                  style={[
                    styles.quickChip,
                    active && { backgroundColor: accent.tint, borderColor: accent.primary },
                  ]}
                >
                  <Text style={[styles.quickChipTxt, active && { color: accent.primary }]}>
                    {d} days
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>START DATE</Text>
          <View style={styles.stepperRow}>
            <Pressable onPress={() => onShiftStart(-7)} style={styles.stepBtn}>
              <Text style={styles.stepBtnTxt}>-7d</Text>
            </Pressable>
            <Pressable onPress={() => onShiftStart(-1)} style={styles.stepBtn}>
              <Ionicons name="chevron-back" size={16} color="#0F172A" />
            </Pressable>
            <Text style={styles.dateVal}>{startLabel}</Text>
            <Pressable onPress={() => onShiftStart(1)} style={styles.stepBtn}>
              <Ionicons name="chevron-forward" size={16} color="#0F172A" />
            </Pressable>
            <Pressable onPress={() => onShiftStart(7)} style={styles.stepBtn}>
              <Text style={styles.stepBtnTxt}>+7d</Text>
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>END DATE</Text>
          <View style={styles.stepperRow}>
            <Pressable onPress={() => onShiftEnd(-7)} style={styles.stepBtn}>
              <Text style={styles.stepBtnTxt}>-7d</Text>
            </Pressable>
            <Pressable onPress={() => onShiftEnd(-1)} style={styles.stepBtn}>
              <Ionicons name="chevron-back" size={16} color="#0F172A" />
            </Pressable>
            <Text style={styles.dateVal}>{endLabel}</Text>
            <Pressable onPress={() => onShiftEnd(1)} style={styles.stepBtn}>
              <Ionicons name="chevron-forward" size={16} color="#0F172A" />
            </Pressable>
            <Pressable onPress={() => onShiftEnd(7)} style={styles.stepBtn}>
              <Text style={styles.stepBtnTxt}>+7d</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={onConfirm}
            style={({ pressed }) => [
              styles.ctaBtn,
              { backgroundColor: accent.primary },
              pressed && { opacity: 0.9 },
            ]}
          >
            <Text style={styles.ctaBtnTxt}>Generate report</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  cardSurface: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    paddingHorizontal: 14,
    paddingVertical: 14,
    overflow: 'hidden',
  },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  iconSquircle: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#F3F4F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCol: {
    flex: 1,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  newBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  newBadgeTxt: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  cardSub: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  gearBtn: {
    padding: 4,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  fieldLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 0.4,
    marginTop: 6,
    marginBottom: 8,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quickChip: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F3F4F8',
    borderWidth: 1,
    borderColor: '#E5E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickChipTxt: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F8',
    borderRadius: 14,
    padding: 6,
    gap: 6,
    marginBottom: 10,
  },
  stepBtn: {
    height: 34,
    minWidth: 36,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnTxt: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  dateVal: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  ctaBtn: {
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
  },
  ctaBtnTxt: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
