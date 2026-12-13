import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../common/ThemedText';
import { WIZARD_STEPS, WizardStepKey } from '../../features/habits/constants/habitCreationData';

interface HeaderProps {
  title: string;
  activeStep: WizardStepKey;
  accentColor: string;
  topInset: number;
  canSwitchTabs: boolean;
  onBack: () => void;
  onSelectStep: (step: WizardStepKey) => void;
}

/**
 * Top navigation header + 4-step underline tab bar (Basics · Measure · Schedule · Review).
 */
export const CreateHabitHeader: React.FC<HeaderProps> = React.memo(
  ({ title, activeStep, accentColor, topInset, canSwitchTabs, onBack, onSelectStep }) => (
    <View style={[styles.wrap, { paddingTop: Math.max(topInset, 12) + 4 }]}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          hitSlop={10}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.72 }]}
        >
          <Ionicons name="chevron-back" size={20} color="#0F172A" />
        </Pressable>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.rightSpacer} />
      </View>

      <View style={styles.tabsRow}>
        {WIZARD_STEPS.map((item) => {
          const isActive = item.key === activeStep;
          const locked = !canSwitchTabs && item.key !== 'basics';
          return (
            <Pressable
              key={item.key}
              disabled={locked}
              onPress={() => onSelectStep(item.key)}
              style={styles.tabItem}
            >
              <Text
                style={[
                  styles.tabText,
                  isActive && styles.tabTextActive,
                  locked && styles.tabTextLocked,
                ]}
              >
                {item.label}
              </Text>
              {isActive && (
                <View style={[styles.tabUnderline, { backgroundColor: accentColor }]} />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  )
);

interface EyebrowProps {
  num: string;
  label: string;
  rightText?: string;
  accentColor?: string;
  onPressRight?: () => void;
}

/**
 * Numbered section header (`01 TITLE & DESCRIPTION`, `02 CATEGORY`, etc.).
 */
export const SectionEyebrow: React.FC<EyebrowProps> = React.memo(
  ({ num, label, rightText, accentColor, onPressRight }) => (
    <View style={styles.eyebrowRow}>
      <View style={styles.eyebrowLeft}>
        <View style={styles.numPill}>
          <Text style={styles.numText}>{num}</Text>
        </View>
        <Text style={styles.eyebrowLabel}>{label}</Text>
      </View>
      {rightText && onPressRight && (
        <Pressable onPress={onPressRight} hitSlop={8}>
          <Text style={[styles.eyebrowAction, { color: accentColor || '#6366F1' }]}>
            {rightText}
          </Text>
        </Pressable>
      )}
    </View>
  )
);

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8ECF4',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  rightSpacer: {
    width: 38,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    position: 'relative',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  tabTextActive: {
    fontWeight: '700',
    color: '#0F172A',
  },
  tabTextLocked: {
    color: '#CBD5E1',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 2.5,
    borderRadius: 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  eyebrowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  numPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#ECEFF6',
  },
  numText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  eyebrowLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: '#475569',
  },
  eyebrowAction: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
