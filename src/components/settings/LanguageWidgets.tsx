import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text, TextInput } from '../common/ThemedText';
import { Ionicons } from '@expo/vector-icons';
import { ACCENT_PALETTES, AccentColorKey } from '../../features/settings/stores/settingsStore';
import { LanguageOption } from '../../features/settings/constants/accountFeatureOptions';
import { CardPatternBackdrop } from '../home/CardPatternBackdrop';

interface LanguageSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export const LanguageSearchBar: React.FC<LanguageSearchBarProps> = React.memo(({
  value,
  onChangeText,
}) => (
  <View style={styles.searchBox}>
    <Ionicons name="search-outline" size={19} color="#64748B" />
    <TextInput
      style={styles.searchInput}
      value={value}
      onChangeText={onChangeText}
      placeholder="Search language..."
      placeholderTextColor="#64748B"
      autoCorrect={false}
      clearButtonMode="while-editing"
    />
  </View>
));

interface LanguageListCardProps {
  items: LanguageOption[];
  selectedValue: string;
  accentColor: AccentColorKey;
  onSelect: (storedValue: string) => void;
}

export const LanguageListCard: React.FC<LanguageListCardProps> = React.memo(({
  items,
  selectedValue,
  accentColor,
  onSelect,
}) => {
  const accent = ACCENT_PALETTES[accentColor];

  return (
    <View style={styles.card}>
      <CardPatternBackdrop />
      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>No matching languages found</Text>
        </View>
      ) : (
        items.map((opt, idx) => {
          const isSelected = selectedValue === opt.storedValue;
          const isLast = idx === items.length - 1;
          return (
            <Pressable
              key={opt.code}
              onPress={() => onSelect(opt.storedValue)}
              style={({ pressed }) => [
                styles.row,
                isLast && styles.rowLast,
                pressed && { opacity: 0.72 },
              ]}
            >
              <View style={styles.leftRow}>
                <View style={[styles.codeSquircle, isSelected && { backgroundColor: accent.tint }]}>
                  <Text style={styles.codeText}>{opt.code}</Text>
                </View>
                <View>
                  <Text style={styles.langTitle}>{opt.label}</Text>
                  <Text style={styles.langSubtitle}>{opt.nativeLabel}</Text>
                </View>
              </View>

              <View
                style={[
                  styles.radioCircle,
                  isSelected && { backgroundColor: accent.primary, borderColor: accent.primary },
                ]}
              >
                {isSelected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
              </View>
            </Pressable>
          );
        })
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#E8ECF4',
    paddingHorizontal: 16,
    height: 48,
    marginHorizontal: 16,
    marginTop: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    paddingVertical: 0,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEFF6',
    borderBottomWidth: 2,
    borderBottomColor: '#E3E8F5',
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 14,
    overflow: 'hidden',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1.5,
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F5FA',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  codeSquircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F2F3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  codeText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: 0.2,
  },
  langTitle: {
    fontSize: 15.5,
    fontWeight: '600',
    color: '#0F172A',
  },
  langSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 1,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
