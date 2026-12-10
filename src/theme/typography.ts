import { StyleSheet, TextStyle } from 'react-native';

export type AppFontId =
  | 'plus_jakarta'
  | 'outfit'
  | 'jetbrains_mono'
  | 'fatrove'
  | 'quillon'
  | 'system';

export type FontWeightToken = '400' | '500' | '600' | '700' | '800';

export type TypographyVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'subtitle'
  | 'bodyLarge'
  | 'bodyMedium'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'button';

/**
 * Curated expo-font asset map containing ONLY the active weights (400..800)
 * from assets/fonts/ — unused variable/italic/thin weights trimmed for fast startup.
 */
export const FONT_ASSET_MAP = {
  'PlusJakartaSans-Regular': require('../../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Regular.ttf'),
  'PlusJakartaSans-Medium': require('../../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Medium.ttf'),
  'PlusJakartaSans-SemiBold': require('../../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-SemiBold.ttf'),
  'PlusJakartaSans-Bold': require('../../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Bold.ttf'),
  'PlusJakartaSans-ExtraBold': require('../../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-ExtraBold.ttf'),

  'Outfit-Regular': require('../../assets/fonts/Outfit/static/Outfit-Regular.ttf'),
  'Outfit-Medium': require('../../assets/fonts/Outfit/static/Outfit-Medium.ttf'),
  'Outfit-SemiBold': require('../../assets/fonts/Outfit/static/Outfit-SemiBold.ttf'),
  'Outfit-Bold': require('../../assets/fonts/Outfit/static/Outfit-Bold.ttf'),
  'Outfit-ExtraBold': require('../../assets/fonts/Outfit/static/Outfit-ExtraBold.ttf'),

  'JetBrainsMono-Regular': require('../../assets/fonts/JetBrains_Mono/static/JetBrainsMono-Regular.ttf'),
  'JetBrainsMono-Medium': require('../../assets/fonts/JetBrains_Mono/static/JetBrainsMono-Medium.ttf'),
  'JetBrainsMono-SemiBold': require('../../assets/fonts/JetBrains_Mono/static/JetBrainsMono-SemiBold.ttf'),
  'JetBrainsMono-Bold': require('../../assets/fonts/JetBrains_Mono/static/JetBrainsMono-Bold.ttf'),
  'JetBrainsMono-ExtraBold': require('../../assets/fonts/JetBrains_Mono/static/JetBrainsMono-ExtraBold.ttf'),

  'Fatrove-Regular': require('../../assets/fonts/fatrove/Fatrove.otf'),
  'Fatrove-Medium': require('../../assets/fonts/fatrove/Fatrove Medium.otf'),
  'Fatrove-Bold': require('../../assets/fonts/fatrove/Fatrove Bold.otf'),

  'Quillon-Regular': require('../../assets/fonts/quillon/Quillon-Regular.ttf'),
} as const;

export interface FontFamilyDefinition {
  id: AppFontId;
  label: string;
  tagline: string;
  badge?: string;
  sampleLine: string;
  weights: Record<FontWeightToken, string | undefined>;
}

export const FONT_FAMILIES: Record<AppFontId, FontFamilyDefinition> = {
  plus_jakarta: {
    id: 'plus_jakarta',
    label: 'Plus Jakarta Sans',
    tagline: 'Clean modern productivity sans with sharp numerals',
    badge: 'Recommended',
    sampleLine: 'Build better habits every single day.',
    weights: {
      '400': 'PlusJakartaSans-Regular',
      '500': 'PlusJakartaSans-Medium',
      '600': 'PlusJakartaSans-SemiBold',
      '700': 'PlusJakartaSans-Bold',
      '800': 'PlusJakartaSans-ExtraBold',
    },
  },
  outfit: {
    id: 'outfit',
    label: 'Outfit',
    tagline: 'Soft sleek geometric curves paired for rounded cards',
    badge: 'Modern',
    sampleLine: 'Consistency compounds one check-in at a time.',
    weights: {
      '400': 'Outfit-Regular',
      '500': 'Outfit-Medium',
      '600': 'Outfit-SemiBold',
      '700': 'Outfit-Bold',
      '800': 'Outfit-ExtraBold',
    },
  },
  jetbrains_mono: {
    id: 'jetbrains_mono',
    label: 'JetBrains Mono',
    tagline: 'Crisp fixed-width typography for data & focus',
    badge: 'Developer',
    sampleLine: 'Track streaks with precision and rhythm.',
    weights: {
      '400': 'JetBrainsMono-Regular',
      '500': 'JetBrainsMono-Medium',
      '600': 'JetBrainsMono-SemiBold',
      '700': 'JetBrainsMono-Bold',
      '800': 'JetBrainsMono-ExtraBold',
    },
  },
  fatrove: {
    id: 'fatrove',
    label: 'Fatrove',
    tagline: 'Stylish contemporary aesthetic with bold contrast',
    badge: 'Stylish',
    sampleLine: 'Small daily wins shape lasting routines.',
    weights: {
      '400': 'Fatrove-Regular',
      '500': 'Fatrove-Medium',
      '600': 'Fatrove-Medium',
      '700': 'Fatrove-Bold',
      '800': 'Fatrove-Bold',
    },
  },
  quillon: {
    id: 'quillon',
    label: 'Quillon',
    tagline: 'Minimal humanist character for calm check-ins',
    sampleLine: 'Stay focused on what matters today.',
    weights: {
      '400': 'Quillon-Regular',
      '500': 'Quillon-Regular',
      '600': 'Quillon-Regular',
      '700': 'Quillon-Regular',
      '800': 'Quillon-Regular',
    },
  },
  system: {
    id: 'system',
    label: 'System Default',
    tagline: 'Native Android / iOS platform sans-serif',
    sampleLine: 'Clean native system legibility everywhere.',
    weights: {
      '400': undefined,
      '500': undefined,
      '600': undefined,
      '700': undefined,
      '800': undefined,
    },
  },
};

export const FONT_OPTIONS_LIST: FontFamilyDefinition[] = [
  FONT_FAMILIES.plus_jakarta,
  FONT_FAMILIES.outfit,
  FONT_FAMILIES.jetbrains_mono,
  FONT_FAMILIES.fatrove,
  FONT_FAMILIES.quillon,
  FONT_FAMILIES.system,
];

export const APP_FONT_IDS = new Set<string>(Object.keys(FONT_FAMILIES));

/**
 * Centralized Semantic Typography Scale
 */
export const TYPOGRAPHY: Record<TypographyVariant, TextStyle> = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.9 },
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.6 },
  h2: { fontSize: 21, lineHeight: 27, fontWeight: '700', letterSpacing: -0.4 },
  h3: { fontSize: 17.5, lineHeight: 23, fontWeight: '600', letterSpacing: -0.25 },
  subtitle: { fontSize: 15.5, lineHeight: 22, fontWeight: '600', letterSpacing: -0.15 },
  bodyLarge: { fontSize: 16, lineHeight: 23, fontWeight: '400', letterSpacing: 0 },
  bodyMedium: { fontSize: 14.5, lineHeight: 21, fontWeight: '400', letterSpacing: 0 },
  bodySmall: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: 0.05 },
  label: { fontSize: 11.5, lineHeight: 15, fontWeight: '600', letterSpacing: 0.45 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500', letterSpacing: 0.1 },
  button: { fontSize: 15.5, lineHeight: 20, fontWeight: '600', letterSpacing: -0.1 },
};

export function normalizeWeightToken(weight?: TextStyle['fontWeight']): FontWeightToken {
  if (!weight || weight === 'normal') return '400';
  if (weight === 'bold') return '700';
  const num = typeof weight === 'number' ? weight : parseInt(String(weight), 10);
  if (Number.isNaN(num)) return '400';
  if (num <= 450) return '400';
  if (num <= 550) return '500';
  if (num <= 650) return '600';
  if (num <= 750) return '700';
  return '800';
}

export function getFontFamilyForWeight(
  fontId: AppFontId,
  weight?: TextStyle['fontWeight']
): string | undefined {
  const family = FONT_FAMILIES[fontId] ?? FONT_FAMILIES.plus_jakarta;
  const token = normalizeWeightToken(weight);
  return family.weights[token];
}

// Per-font WeakMap cache for O(1) static StyleSheet resolution
const FONT_OBJECT_CACHE: Record<AppFontId, WeakMap<object, TextStyle>> = {
  plus_jakarta: new WeakMap(),
  outfit: new WeakMap(),
  jetbrains_mono: new WeakMap(),
  fatrove: new WeakMap(),
  quillon: new WeakMap(),
  system: new WeakMap(),
};

type MutableTextStyle = {
  -readonly [K in keyof TextStyle]: TextStyle[K];
};

function mergeFlattenedStyle(
  input: TextStyle | TextStyle[] | number | false | null | undefined,
  acc: MutableTextStyle
): void {
  if (!input) return;
  if (Array.isArray(input)) {
    for (let i = 0; i < input.length; i++) {
      mergeFlattenedStyle(input[i] as any, acc);
    }
    return;
  }
  if (typeof input === 'number') {
    const resolved = StyleSheet.flatten(input as any);
    if (resolved && typeof resolved === 'object') Object.assign(acc, resolved);
    return;
  }
  if (typeof input === 'object') {
    Object.assign(acc, input);
  }
}

export function resolveFontStyle(
  fontId: AppFontId,
  rawStyle?: unknown,
  variant?: TypographyVariant,
  weightOverride?: FontWeightToken
): TextStyle {
  const variantBase = variant ? TYPOGRAPHY[variant] : undefined;

  if (
    !variantBase &&
    !weightOverride &&
    rawStyle &&
    typeof rawStyle === 'object' &&
    !Array.isArray(rawStyle)
  ) {
    const cache = FONT_OBJECT_CACHE[fontId] ?? FONT_OBJECT_CACHE.plus_jakarta;
    const cached = cache.get(rawStyle);
    if (cached) return cached;

    const st = rawStyle as TextStyle;
    if (st.fontFamily) {
      cache.set(rawStyle, st);
      return st;
    }

    const face = getFontFamilyForWeight(fontId, st.fontWeight);
    const resolved: TextStyle = face
      ? { ...st, fontFamily: face, fontWeight: undefined }
      : st;
    cache.set(rawStyle, resolved);
    return resolved;
  }

  const flat: MutableTextStyle = variantBase ? { ...variantBase } : {};
  mergeFlattenedStyle(rawStyle as any, flat);
  if (weightOverride) flat.fontWeight = weightOverride;

  if (flat.fontFamily) {
    return flat;
  }

  const face = getFontFamilyForWeight(fontId, flat.fontWeight);
  if (face) {
    flat.fontFamily = face;
    flat.fontWeight = undefined;
  }
  return flat;
}
